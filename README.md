# EGYGRILLZ repository

This is a static website and its supporting studio tools. It is intentionally dependency-light: the public pages are plain HTML/CSS/JS and are deployed from the repository root.

## Layout

- **Root `*.html` pages** — public site pages. Keep these at the root because `_redirects`, the sitemap, and hosted URLs depend on their paths.
- **`assets/`** — shared browser code/styles and the public product catalogue. `assets/images/catalog.json` is the seed catalogue; image folder names and filenames are referenced by the catalogue and by Firestore overlays, so do not rename or move them casually.
- **`assets/images/<category>/<folder>/`** — editor/source product photos, catalogue records, and generated `.webp` siblings. Keep originals so EditX uploads, existing data, and network fallbacks continue to work.
- **`assets/optimized/`, `logo/`, `materials/`, `levels/`, `plating/`, `diamonds/`, `settings/`** — page branding and calculator imagery. WebP siblings are generated for browser delivery; platform-specific favicon and install icons remain PNG/ICO where required.
- **`desktop-widget/`** — separate Rainmeter monitor, Work Links launcher, PowerShell installers, and the distributable `desktop-widget-package.zip`. It is independent of website authentication except for the Studio Monitor setup.
- **`cloudflare-worker.js`** — editable Worker source. `worker.js` is the generated single-file dashboard/deployment bundle; regenerate it with `node scripts/build-worker.mjs > worker.js` rather than editing it directly.
- **`tests/`** — Node unit, browser-journey, Firestore-rule, and storefront tests. The local test dependencies live under `tests/node_modules/` and are ignored by Git.
- **`scripts/`** — maintenance/build tools. `node scripts/optimize-media.mjs` optimizes oversized raster sources and generates missing WebP variants and catalogue thumbnails.

## Image delivery and cleanup policy

The service worker prefers a same-path `.webp` sibling for local site images and transparently falls back to the original when the sibling is missing. Originals stay in Git because the editor and existing catalogue/Firestore records use their filenames. WebP siblings are generated, not hand-edited. Favicon, Apple touch, PWA install, and Rainmeter icons retain their required PNG/ICO formats. Unreferenced legacy `.opt.jpg` and `_thumb.jpg` derivatives were removed; the current `.webp` and `.thumb.webp` files replace them.

## Validation

Run the application checks from the test directory:

```sh
npm --prefix tests run unit
```

Before deploying Worker changes, verify the generated `worker.js` bundle is synchronized. Before changing or deleting media, check `assets/images/catalog.json`, the editor upload paths, Firestore-backed overlays, and the storefront regression tests.
