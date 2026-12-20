#!/usr/bin/env node
/**
 * EGYGRILLZ — Safe in-place media optimizer + WebP sibling generator.
 *
 * Keeps original filenames intact so Firestore overlays and the editor never
 * break. It creates lightweight .webp siblings for every web-served raster in
 * the image, logo, material, level, plating, diamond, and optimized asset trees.
 * Catalog images also get small WebP card thumbnails.
 *
 * Usage: node scripts/optimize-media.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const run = promisify(execFile);
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');

const MAX_DIM = 1600;
const WEBP_DIM = 1200;
const THUMB_DIM = 560;
const UI_PNG_DIM = 720;
const JPG_QUALITY = '82';
const WEBP_QUALITY = '80';
const THUMB_QUALITY = '76';
const JPG_THRESHOLD = 300 * 1024;
const PNG_THRESHOLD = 280 * 1024;
const CONCURRENCY = 4;

async function mapLimit(items, limit, fn) {
  const results = new Array(items.length);
  let i = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (i < items.length) {
      const idx = i++;
      results[idx] = await fn(items[idx], idx);
    }
  });
  await Promise.all(workers);
  return results;
}

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

async function optimizeRasterInPlace(file) {
  const ext = path.extname(file).toLowerCase();
  const before = fs.statSync(file).size;
  const tmp = file + '.tmp' + ext;
  try {
    if ((ext === '.jpg' || ext === '.jpeg') && before > JPG_THRESHOLD) {
      await run('convert', [
        file + '[0]',
        '-auto-orient',
        '-colorspace', 'sRGB',
        '-strip',
        '-resize', `${MAX_DIM}x${MAX_DIM}>`,
        '-interlace', 'Plane',
        '-sampling-factor', '4:2:0',
        '-quality', JPG_QUALITY,
        tmp,
      ]);
      const after = fs.statSync(tmp).size;
      if (after > 0 && after < before * 0.92) {
        fs.renameSync(tmp, file);
        return before - after;
      }
      fs.unlinkSync(tmp);
    } else if (ext === '.png' && before > PNG_THRESHOLD) {
      const isUiAsset = /\/(materials|levels|plating)\//.test(file.replace(/\\/g, '/'));
      const dim = isUiAsset ? 560 : MAX_DIM;
      await run('convert', [
        file + '[0]',
        '-auto-orient',
        '-strip',
        '-resize', `${dim}x${dim}>`,
        '-define', 'png:compression-level=9',
        '-define', 'png:compression-filter=5',
        '-define', 'png:compression-strategy=1',
        tmp,
      ]);
      if (fs.existsSync(tmp)) {
        const after = fs.statSync(tmp).size;
        if (after > 0 && after < before * 0.92) {
          fs.renameSync(tmp, file);
          return before - after;
        }
        fs.unlinkSync(tmp);
      }
    }
  } catch (err) {
    if (fs.existsSync(tmp)) fs.unlinkSync(tmp);
    console.warn('skip:', path.relative(ROOT, file), err.message.split('\n')[0]);
  }
  return 0;
}

async function generateWebpSibling(srcFile, { maxDim = WEBP_DIM, quality = WEBP_QUALITY, suffix = '.webp' } = {}) {
  const out = srcFile.replace(/\.[^.]+$/, '') + suffix;
  if (fs.existsSync(out) && fs.statSync(out).size > 0) return 0;
  try {
    await run('convert', [
      srcFile + '[0]',
      '-auto-orient',
      '-colorspace', 'sRGB',
      '-strip',
      '-resize', `${maxDim}x${maxDim}>`,
      '-quality', quality,
      '-define', 'webp:method=4',
      out,
    ]);
    return fs.statSync(out).size;
  } catch (err) {
    if (fs.existsSync(out)) fs.unlinkSync(out);
    console.warn('webp skip:', path.relative(ROOT, srcFile), err.message.split('\n')[0]);
    return 0;
  }
}

async function main() {
  const imgFiles = [
    ...walk(path.join(ROOT, 'assets/images')),
    ...walk(path.join(ROOT, 'materials')),
    ...walk(path.join(ROOT, 'levels')),
    ...walk(path.join(ROOT, 'plating')),
  ].filter((f) => /\.(jpe?g|png)$/i.test(f));

  console.log(`Scanning ${imgFiles.length} raster images...`);
  const savedArr = await mapLimit(imgFiles, CONCURRENCY, optimizeRasterInPlace);
  const totalSaved = savedArr.reduce((a, b) => a + b, 0);
  console.log(`Saved ${(totalSaved / 1048576).toFixed(2)} MB in-place.`);

  // Generate WebP variants for every web-served raster image. Keep the original
  // file beside it for editor workflows and older clients / network fallbacks.
  const imageRoots = [
    'assets/images', 'assets/optimized', 'materials', 'levels', 'plating', 'diamonds', 'logo',
  ].map((dir) => path.join(ROOT, dir));
  const webpSources = [...new Set(imageRoots.flatMap((dir) => walk(dir)))]
    .filter((f) => /\.(jpe?g|png)$/i.test(f))
    .filter((f) => !/\.opt\.jpg$/i.test(f) && !/_thumb\.jpg$/i.test(f));
  const webpBytes = await mapLimit(webpSources, CONCURRENCY, (f) =>
    generateWebpSibling(f, { maxDim: WEBP_DIM, quality: WEBP_QUALITY, suffix: '.webp' }),
  );
  const totalWebp = webpBytes.reduce((a, b) => a + b, 0);

  // Catalog card thumbnails have a separate 560px lightweight target.
  const catalog = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets/images/catalog.json'), 'utf8'));
  const targets = new Set();
  for (const item of catalog) {
    const cat = item.category || 'sets';
    const folder = item.folder || item.id || '';
    for (const f of item.images || []) {
      if (!/\.(jpe?g|png)$/i.test(f)) continue;
      if (/^(https?:|data:|\/)/i.test(f)) continue;
      const p =
        cat === 'grillz-gallery' && (!folder || /^0000\d{2}$/.test(folder))
          ? path.join(ROOT, 'assets/images/grillz-gallery', f)
          : path.join(ROOT, 'assets/images', cat, folder, f);
      if (fs.existsSync(p)) targets.add(p);
    }
  }
  const thumbBytes = await mapLimit([...targets], CONCURRENCY, (f) =>
    generateWebpSibling(f, { maxDim: THUMB_DIM, quality: THUMB_QUALITY, suffix: '.thumb.webp' }),
  );
  const totalThumb = thumbBytes.reduce((a, b) => a + b, 0);
  console.log(`Generated WebP variants for ${webpSources.length} web images (+${(totalWebp / 1048576).toFixed(2)} MB).`);
  console.log(`Generated catalog thumbnails for ${targets.size} photos (+${(totalThumb / 1048576).toFixed(2)} MB).`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
