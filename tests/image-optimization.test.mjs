import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const WEB_IMAGE_ROOTS = [
  'assets/images', 'assets/optimized', 'materials', 'levels', 'plating', 'diamonds', 'logo',
];

function loadServiceWorker(fetchImpl) {
  const listeners = {};
  const self = {
    location: new URL('https://egygrillz.com/'),
    clients: { claim: async () => {} },
    skipWaiting: async () => {},
    addEventListener: (name, handler) => { listeners[name] = handler; },
  };
  const caches = {
    match: async () => undefined,
    open: async () => ({
      put: async () => {},
      keys: async () => [],
      delete: async () => true,
    }),
    keys: async () => [],
    delete: async () => true,
  };
  const source = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  vm.runInNewContext(source, { self, caches, fetch: fetchImpl, URL, Request, Response, Headers });
  return listeners.fetch;
}

async function requestThroughServiceWorker(fetchImpl, url) {
  const fetchHandler = loadServiceWorker(fetchImpl);
  let responsePromise;
  fetchHandler({
    request: new Request(url),
    respondWith: (promise) => { responsePromise = promise; },
  });
  assert.ok(responsePromise, 'image request should be handled by the worker');
  return responsePromise;
}

test('all web-served JPEG and PNG files have WebP siblings; platform and Rainmeter icons stay native', () => {
  const missing = [];
  let count = 0;
  for (const root of WEB_IMAGE_ROOTS) {
    const dir = path.join(ROOT, root);
    if (!fs.existsSync(dir)) continue;
    const pending = [dir];
    while (pending.length) {
      const current = pending.pop();
      for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
        const file = path.join(current, entry.name);
        if (entry.isDirectory()) { pending.push(file); continue; }
        if (!/\.(?:jpe?g|png)$/i.test(file) || /\.opt\.jpg$|_thumb\.jpg$/i.test(file)) continue;
        count++;
        const webp = file.replace(/\.(?:jpe?g|png)$/i, '.webp');
        if (!fs.existsSync(webp)) missing.push(path.relative(ROOT, webp));
      }
    }
  }
  assert.ok(count > 150, `expected many web source images, found ${count}`);
  assert.deepEqual(missing, [], `WebP variants missing: ${missing.slice(0, 12).join(', ')}`);
  for (const required of [
    'apple-touch-icon.png', 'favicon.ico', 'web-app-manifest-192x192.png',
    'desktop-widget/Rainmeter/EGYGRILLZ/WorkLinks/Icons/github.png',
  ]) assert.ok(fs.existsSync(path.join(ROOT, required)), `required platform image missing: ${required}`);
});

test('service worker serves the WebP sibling for a JPEG URL and retains the old URL as its fallback', async () => {
  const seen = [];
  const response = await requestThroughServiceWorker(async (input) => {
    const url = input instanceof Request ? input.url : String(input);
    seen.push(url);
    if (url.endsWith('/assets/images/hero.webp')) {
      return new Response('webp-bits', { status: 200, headers: { 'Content-Type': 'image/webp' } });
    }
    throw new Error(`unexpected request: ${url}`);
  }, 'https://egygrillz.com/assets/images/hero.jpg');

  assert.equal(response.headers.get('content-type'), 'image/webp');
  assert.equal(await response.text(), 'webp-bits');
  assert.deepEqual(seen, ['https://egygrillz.com/assets/images/hero.webp']);

  const fallbackSeen = [];
  const fallback = await requestThroughServiceWorker(async (input) => {
    const url = input instanceof Request ? input.url : String(input);
    fallbackSeen.push(url);
    if (url.endsWith('/materials/gold.webp')) {
      return new Response('missing', { status: 404, headers: { 'Content-Type': 'text/plain' } });
    }
    if (url.endsWith('/materials/gold.png')) {
      return new Response('png-bits', { status: 200, headers: { 'Content-Type': 'image/png' } });
    }
    throw new Error(`unexpected request: ${url}`);
  }, 'https://egygrillz.com/materials/gold.png');
  assert.equal(fallback.headers.get('content-type'), 'image/png');
  assert.equal(await fallback.text(), 'png-bits');
  assert.deepEqual(fallbackSeen, [
    'https://egygrillz.com/materials/gold.webp',
    'https://egygrillz.com/materials/gold.png',
  ]);
});

test('legacy generated JPG derivatives and duplicate WorkLinks icon resources are gone', () => {
  const legacy = [];
  const pending = [path.join(ROOT, 'assets/images')];
  while (pending.length) {
    const current = pending.pop();
    for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
      const file = path.join(current, entry.name);
      if (entry.isDirectory()) pending.push(file);
      else if (/\.opt\.jpg$|_thumb\.jpg$/i.test(file)) legacy.push(path.relative(ROOT, file));
    }
  }
  assert.deepEqual(legacy, []);
  assert.equal(fs.existsSync(path.join(ROOT, 'desktop-widget/Rainmeter/EGYGRILLZ/WorkLinks/@Resources/Icons')), false);
  assert.match(fs.readFileSync(path.join(ROOT, 'scripts/optimize-media.mjs'), 'utf8'), /assets\/optimized.*materials.*levels.*plating.*diamonds.*logo/);
});
