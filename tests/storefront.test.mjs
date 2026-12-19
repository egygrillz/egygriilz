import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');

const PUBLIC_PAGES = [
  'index.html',
  'golds.html',
  'silvers.html',
  'diamonds.html',
  'latest-designs.html',
  'grillz-gallery.html',
  'booking.html',
  'moulds.html',
  'about.html',
  'contact.html',
  'care.html',
  'shipping.html',
  'terms.html',
  'privacy.html',
  '404.html',
];

function loadCatalogApi() {
  const src = fs.readFileSync(path.join(ROOT, 'assets/catalog.js'), 'utf8');
  const sandbox = { globalThis: {} };
  sandbox.window = sandbox.globalThis;
  vm.runInNewContext(src, sandbox);
  return sandbox.globalThis.Catalog;
}

test('Catalog.mediaPath resolves 100% of catalog.json images + WebP siblings (zero 404s)', () => {
  const Catalog = loadCatalogApi();
  const items = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets/images/catalog.json'), 'utf8'));
  assert.ok(items.length > 0, 'catalog.json should not be empty');

  const missing = [];
  const missingWebp = [];
  let checked = 0;

  for (const item of items) {
    for (const file of item.images || []) {
      if (/^(https?:|data:|blob:)/i.test(file)) continue;
      const rel = Catalog.mediaPath(item, file);
      const abs = path.join(ROOT, rel);
      checked++;
      if (!fs.existsSync(abs)) missing.push(`${item.id}: ${rel}`);
      if (/\.(jpe?g|png)$/i.test(rel)) {
        const w = Catalog.webpUrl(rel);
        const tw = Catalog.thumbUrl(rel);
        if (!fs.existsSync(path.join(ROOT, w))) missingWebp.push(w);
        if (!fs.existsSync(path.join(ROOT, tw))) missingWebp.push(tw);
      }
    }
    for (const vid of item.videos || []) {
      if (/^(https?:|data:|blob:)/i.test(vid)) continue;
      const rel = Catalog.mediaPath(item, vid);
      if (!fs.existsSync(path.join(ROOT, rel))) missing.push(`${item.id} video: ${rel}`);
    }
  }

  assert.ok(checked >= 100, `expected >= 100 catalog images, got ${checked}`);
  assert.deepEqual(missing, [], `Broken catalog media paths: ${missing.join(', ')}`);
  assert.deepEqual(missingWebp, [], `Missing WebP/thumb siblings: ${missingWebp.slice(0, 10).join(', ')}`);
});

test('All 15 public HTML pages include the shared obsidian footer, /care & /shipping links, and zero phone numbers', () => {
  assert.ok(fs.existsSync(path.join(ROOT, 'assets/site-footer.css')), 'assets/site-footer.css must exist');

  const PHONE_PATTERNS = [/201000353839/, /100\s*035\s*3839/, /67044228/, /href="tel:\+20/i, /wa\.me\/20/i];

  for (const file of PUBLIC_PAGES) {
    const html = fs.readFileSync(path.join(ROOT, file), 'utf8');
    assert.match(html, /href="\/assets\/site-footer\.css"/i, `${file}: missing site-footer.css link`);
    assert.equal((html.match(/static\.cloudflareinsights\.com\/beacon\.min\.js/g) || []).length, 1, `${file}: Cloudflare Web Analytics must load exactly once`);
    const footers = html.match(/<footer\s+class="egygz-footer"/gi) || [];
    assert.equal(footers.length, 1, `${file}: expected exactly 1 .egygz-footer, found ${footers.length}`);
    assert.match(html, /Smart Smile Clinics, 38 Abou Bakr El-Sedeek/i, `${file}: footer missing clinic address`);
    assert.match(html, /href="\/moulds"/i, `${file}: footer missing /moulds link`);
    assert.match(html, /href="\/care"/i, `${file}: footer missing /care link`);
    assert.match(html, /href="\/shipping"/i, `${file}: footer missing /shipping link`);
    assert.match(html, /href="\/privacy"/i, `${file}: footer missing /privacy link`);
    assert.match(html, /href="\/terms"/i, `${file}: footer missing /terms link`);
    for (const re of PHONE_PATTERNS) {
      assert.doesNotMatch(html, re, `${file}: leaked studio phone number matching ${re}`);
    }
  }

  for (const file of ['structured-data.json', 'index.md', 'cloudflare-worker.js', 'worker.js', 'llms.txt']) {
    const text = fs.readFileSync(path.join(ROOT, file), 'utf8');
    for (const re of PHONE_PATTERNS) {
      assert.doesNotMatch(text, re, `${file}: leaked studio phone number matching ${re}`);
    }
  }
});

test('Separated Care (15) & Shipping (15) plus Terms (33) & Privacy (30) preserve every rule verbatim', () => {
  const care = fs.readFileSync(path.join(ROOT, 'care.html'), 'utf8');
  const ship = fs.readFileSync(path.join(ROOT, 'shipping.html'), 'utf8');
  const terms = fs.readFileSync(path.join(ROOT, 'terms.html'), 'utf8');
  const privacy = fs.readFileSync(path.join(ROOT, 'privacy.html'), 'utf8');

  assert.equal((care.match(/class="rule-num"/g) || []).length, 15, 'care.html must keep all 15 care rules');
  assert.equal((ship.match(/class="rule-num"/g) || []).length, 15, 'shipping.html must keep all 15 shipping rules');
  assert.match(care, /Rinse After Every Wear/);
  assert.match(care, /No Harsh Heat Exposure/);
  assert.match(ship, /Official Carrier: FedEx/);
  assert.match(ship, /Lost Package Investigation/);
  assert.equal((terms.match(/class="term-num"/g) || []).length, 33, 'terms.html must keep all 33 terms');
  assert.equal((privacy.match(/class="point"/g) || []).length, 30, 'privacy.html must keep all 30 privacy clauses');
});

test('Homepage includes accessible FAQ accordion & valid FAQPage JSON-LD; editx.html loads Efferd glass UI cleanly', () => {
  const indexHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  assert.match(indexHtml, /id="faq"/, 'index.html missing #faq section');
  assert.equal((indexHtml.match(/class="lv-faq-item"/g) || []).length, 8, 'index.html should render 8 FAQ items');
  const ldMatch = indexHtml.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  assert.ok(ldMatch, 'index.html missing JSON-LD');
  const ld = JSON.parse(ldMatch[1]);
  const faqNode = (ld['@graph'] || []).find((n) => n['@type'] === 'FAQPage');
  assert.ok(faqNode && faqNode.mainEntity.length === 8, 'FAQPage JSON-LD must contain 8 questions');

  const sd = JSON.parse(fs.readFileSync(path.join(ROOT, 'structured-data.json'), 'utf8'));
  assert.ok(!JSON.stringify(sd).includes('telephone'), 'structured-data.json must not include telephone');

  assert.ok(fs.existsSync(path.join(ROOT, 'assets/editx-glass.css')), 'assets/editx-glass.css must exist');
  const editx = fs.readFileSync(path.join(ROOT, 'editx.html'), 'utf8');
  assert.match(editx, /href="\/assets\/editx-glass\.css"/, 'editx.html must link editx-glass.css');
  for (const id of ['st-today', 'st-week', 'st-month', 'st-total', 'st-showed', 'st-noshow', 'st-unread', 'st-clients', 'sidebar', 'topbar-title', 'panel-overview', 'mould-pending-badge', 'unread-badge', 'pw-input', 'login-btn', 'upcoming-tbody', 'cal-grid', 'gx-cmd-overlay']) {
    assert.match(editx, new RegExp(`id="${id}"`), `editx.html missing #${id}`);
  }
  assert.match(editx, /selectPage\('care','care\.html'/, 'editx.html Pages Editor missing care.html card');
  assert.match(editx, /class="gx-shell"/, 'editx.html missing gx-shell wrapper');
  assert.match(editx, /<!-- \/gx-shell -->/, 'editx.html missing closing /gx-shell wrapper');
});

test('Config integrity: no dead /atelier, synced staff-panel, synced worker.js, valid PWA manifest', () => {
  for (const cfg of ['sitemap.xml', '_headers', 'llms.txt']) {
    const text = fs.readFileSync(path.join(ROOT, cfg), 'utf8');
    assert.doesNotMatch(text, /\/atelier\b/, `${cfg}: still references dead /atelier route`);
    assert.match(text, /\/care\b/, `${cfg}: missing /care route`);
    assert.match(text, /\/shipping\b/, `${cfg}: missing /shipping route`);
  }

  const redirects = fs.readFileSync(path.join(ROOT, '_redirects'), 'utf8');
  assert.match(redirects, /^\/atelier\s+\/booking\s+301/m, '_redirects should 301 legacy /atelier to /booking');
  assert.match(redirects, /^\/care\.html\s+\/care\s+301/m, '_redirects should 301 /care.html to /care');

  const spA = fs.readFileSync(path.join(ROOT, 'staff-panel-x7k2.html'), 'utf8');
  const spB = fs.readFileSync(path.join(ROOT, 'staff-panel-x7k2/index.html'), 'utf8');
  assert.equal(spA, spB, 'staff-panel-x7k2/index.html drifted from staff-panel-x7k2.html');

  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'site.webmanifest'), 'utf8'));
  const wideShot = manifest.screenshots.find((s) => s.form_factor === 'wide');
  assert.ok(wideShot && wideShot.sizes === '1280x720', 'manifest wide screenshot must be landscape 1280x720');
  assert.ok(fs.existsSync(path.join(ROOT, wideShot.src.replace(/^\//, ''))), 'manifest wide screenshot file must exist');
  assert.ok(fs.existsSync(path.join(ROOT, 'sw.js')), 'sw.js must exist');

  // Verify worker.js matches scripts/build-worker.mjs output
  const built = execFileSync(process.execPath, [path.join(ROOT, 'scripts/build-worker.mjs')], { encoding: 'utf8' });
  const disk = fs.readFileSync(path.join(ROOT, 'worker.js'), 'utf8');
  assert.equal(disk, built, 'worker.js is out of sync with cloudflare-worker.js — run: node scripts/build-worker.mjs > worker.js');
});

test('booking.html exposes every DOM ID required by assets/booking-secure.js & uses Africa/Cairo TZ', () => {
  const html = fs.readFileSync(path.join(ROOT, 'booking.html'), 'utf8');
  for (const id of ['f-name', 'f-phone', 'f-email', 'f-notes', 'review-card', 'termsBox', 'confirm-btn', 'step2-next', 'step3-next', 'step5', 'booking-alert-result']) {
    assert.match(html, new RegExp(`id="${id}"`), `booking.html missing #${id}`);
  }
  assert.match(html, /timeZone:\s*'Africa\/Cairo'/, 'booking.html must evaluate dates/slots in Africa/Cairo timezone');
});

test('booking restores non-sensitive choices for 24 hours and clears the draft after a confirmed booking', () => {
  const html = fs.readFileSync(path.join(ROOT, 'booking.html'), 'utf8');
  const secure = fs.readFileSync(path.join(ROOT, 'assets/booking-secure.js'), 'utf8');
  assert.match(html, /BOOKING_DRAFT_TTL_MS\s*=\s*24\s*\*\s*60\s*\*\s*60\s*\*\s*1000/);
  assert.match(html, /services:\s*selectedServices\.slice\(0,\s*4\),\s*date:\s*selectedDate,\s*time:\s*selectedTime/);
  assert.match(html, /validateRestoredTime\(\)/);
  assert.match(html, /names, phone numbers, email addresses and notes are never stored/i);
  assert.match(secure, /if \(typeof window\.clearBookingDraft === 'function'\) window\.clearBookingDraft\(\)/);
});

test('Worker security hardening: strict CORS, no ?key= auth, 405 on GET /api/pdf, guarded check, Turnstile, bootstrap', async () => {
  const { default: worker } = await import('../cloudflare-worker.js');

  const spoof1 = await worker.fetch(new Request('https://egygillz-api.egygrillz.workers.dev/api/moulds/orders', {
    method: 'GET',
    headers: { Origin: 'https://egygrillz.com.evil.com', 'X-Moulds-Key': 'secret' },
  }), { MOULDS_KEY: 'secret' });
  assert.equal(spoof1.status, 403);
  assert.equal(spoof1.headers.get('Access-Control-Allow-Origin'), 'https://egygrillz.com');

  const spoof2 = await worker.fetch(new Request('https://egygillz-api.egygrillz.workers.dev/api/moulds/orders', {
    method: 'GET',
    headers: { Origin: 'https://attacker.pages.dev', 'X-Moulds-Key': 'secret' },
  }), { MOULDS_KEY: 'secret' });
  assert.equal(spoof2.status, 403);

  const qsAuth = await worker.fetch(new Request('https://egygillz-api.egygrillz.workers.dev/api/moulds/orders?key=secret', {
    method: 'GET',
    headers: { Origin: 'https://egygrillz.com' },
  }), { MOULDS_KEY: 'secret' });
  assert.equal(qsAuth.status, 401);

  const pdfGet = await worker.fetch(new Request('https://egygillz-api.egygrillz.workers.dev/api/pdf', {
    method: 'GET',
  }), {});
  assert.equal(pdfGet.status, 405);

  const chkDenied = await worker.fetch(new Request('https://egygillz-api.egygrillz.workers.dev/api/telegram/check', {
    method: 'GET',
  }), { CRON_SECRET: 'top-secret' });
  assert.equal(chkDenied.status, 401);

  const mouldNoTs = await worker.fetch(new Request('https://egygillz-api.egygrillz.workers.dev/api/moulds/order', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: 'https://egygrillz.com' },
    body: JSON.stringify({ data: { name: 'Ali', phone: '+201000000000', email: 'a@b.co', arches: 'upper' } }),
  }), { TURNSTILE_SECRET: 'ts-secret' });
  assert.equal(mouldNoTs.status, 403);

  const bootRes = await worker.fetch(new Request('https://egygillz-api.egygrillz.workers.dev/api/public/bootstrap', {
    method: 'GET',
    headers: { Origin: 'https://egygrillz.com' },
  }), {
    FIREBASE_API_KEY: 'test-key',
    fetchImpl: async () => new Response(JSON.stringify({ fields: { mouldPerArch: { integerValue: '450' } } }), { status: 200 }),
  });
  assert.equal(bootRes.status, 200);
  assert.match(bootRes.headers.get('Cache-Control') || '', /max-age=300/);
  const bootJson = await bootRes.json();
  assert.equal(bootJson.ok, true);
  assert.equal(bootJson.settings.site.mouldPerArch, 450);
});
