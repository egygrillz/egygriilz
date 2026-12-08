/* ═══════════════════════════════════════════════════════════════════════════
 *  EGYGRILLZ — SHARED COLLECTION GRID, FILTERS, SORT & CINEMATIC LIGHTBOX
 *  Used by: golds.html, silvers.html, diamonds.html, latest-designs.html,
 *           grillz-gallery.html
 * ═══════════════════════════════════════════════════════════════════════════ */
(function (global) {
  'use strict';

  function initCollectionPage(opts) {
    var page = opts.page;
    var grid = document.getElementById('catalog-grid');
    var countEl = document.getElementById('catalog-count');
    var filterWrap = document.getElementById('catalog-filters');
    var sortSel = document.getElementById('catalog-sort');
    var modalEl = document.getElementById('piece-modal');
    if (!grid) return;

    var UI = global.EGYUI;
    var Cat = global.Catalog;
    var allItems = [];
    var activeFilter = 'all';
    var activeSort = 'featured';
    var activeItem = null;
    var activeMedia = [];
    var slideIdx = 0;

    function resolveMediaList(item) {
      var out = [];
      (Array.isArray(item.images) ? item.images : []).forEach(function (f) {
        if (!f) return;
        var orig = /^(https?:|data:|blob:)/i.test(f) ? f : '/' + Cat.mediaPath(item, f).replace(/^\/+/, '');
        if (/\.(mp4|webm|mov|m4v)(\?|$)/i.test(orig)) {
          out.push({ type: 'video', src: orig, poster: '' });
        } else {
          out.push({
            type: 'image',
            src: Cat.webpUrl ? Cat.webpUrl(orig) : orig,
            thumb: Cat.thumbUrl ? Cat.thumbUrl(orig) : orig,
            orig: orig,
          });
        }
      });
      (Array.isArray(item.videos) ? item.videos : []).forEach(function (v) {
        if (!v) return;
        var src = /^(https?:|data:|blob:)/i.test(v) ? v : '/' + Cat.mediaPath(item, v).replace(/^\/+/, '');
        var firstImg = out.find(function (m) { return m.type === 'image'; });
        out.push({ type: 'video', src: src, poster: firstImg ? firstImg.thumb : '' });
      });
      return out;
    }

    function showSkeletons(n) {
      var html = '';
      for (var i = 0; i < n; i++) {
        html +=
          '<div class="product-card" aria-hidden="true">' +
            '<div class="product-media skeleton"></div>' +
            '<div class="product-info">' +
              '<div class="skeleton" style="height:18px;width:72%;margin-bottom:6px;"></div>' +
              '<div class="skeleton" style="height:12px;width:44%;"></div>' +
            '</div>' +
          '</div>';
      }
      grid.innerHTML = html;
    }

    function filteredAndSorted() {
      var list = allItems.filter(function (it) {
        var p = UI.formatCatalogPrice(it);
        var media = resolveMediaList(it);
        if (activeFilter === 'priced') return p.show;
        if (activeFilter === 'quote') return !p.show;
        if (activeFilter === 'video') return media.some(function (m) { return m.type === 'video'; });
        return true;
      });
      if (activeSort === 'name') {
        list = list.slice().sort(function (a, b) {
          return String(a.name || '').localeCompare(String(b.name || ''));
        });
      } else if (activeSort === 'priceAsc') {
        list = list.slice().sort(function (a, b) {
          var pa = UI.formatCatalogPrice(a);
          var pb = UI.formatCatalogPrice(b);
          return (pa.show ? pa.amountEgp : Infinity) - (pb.show ? pb.amountEgp : Infinity);
        });
      } else if (activeSort === 'priceDesc') {
        list = list.slice().sort(function (a, b) {
          var pa = UI.formatCatalogPrice(a);
          var pb = UI.formatCatalogPrice(b);
          return (pb.show ? pb.amountEgp : -1) - (pa.show ? pa.amountEgp : -1);
        });
      }
      return list;
    }

    function renderFilters() {
      if (!filterWrap) return;
      var hasPriced = allItems.some(function (it) { return UI.formatCatalogPrice(it).show; });
      var hasQuote = allItems.some(function (it) { return !UI.formatCatalogPrice(it).show; });
      var hasVideo = allItems.some(function (it) { return resolveMediaList(it).some(function (m) { return m.type === 'video'; }); });

      var pills = [{ id: 'all', label: UI.t('filter.all') }];
      if (hasPriced && hasQuote) {
        pills.push({ id: 'priced', label: UI.t('filter.priced') });
        pills.push({ id: 'quote', label: UI.t('filter.quote') });
      }
      if (hasVideo) pills.push({ id: 'video', label: UI.t('filter.video') });

      filterWrap.innerHTML = pills.map(function (p) {
        return '<button type="button" class="tag-chip' + (p.id === activeFilter ? ' is-active' : '') + '" data-filter="' + p.id + '">' + UI.esc(p.label) + '</button>';
      }).join('');
    }

    function renderGrid() {
      var list = filteredAndSorted();
      if (countEl) {
        countEl.textContent = list.length + ' ' + UI.t(list.length === 1 ? 'count.piece' : 'count.pieces');
      }
      if (!list.length) {
        grid.innerHTML =
          '<div style="grid-column:1/-1;text-align:center;padding:56px 16px;">' +
            '<p class="muted" style="margin-bottom:16px;">' + UI.esc(UI.t('empty.catalog')) + '</p>' +
            '<button type="button" class="btn btn--outline btn--sm" id="reset-catalog-filter">' + UI.esc(UI.t('empty.reset')) + '</button>' +
          '</div>';
        var rb = document.getElementById('reset-catalog-filter');
        if (rb) rb.addEventListener('click', function () {
          activeFilter = 'all';
          renderFilters();
          renderGrid();
        });
        return;
      }

      grid.innerHTML = list.map(function (it, idx) {
        var media = resolveMediaList(it);
        var imgs = media.filter(function (m) { return m.type === 'image'; });
        var hasVideo = media.some(function (m) { return m.type === 'video'; });
        var primary = imgs[0];
        var secondary = imgs[1];
        var vidOnly = !primary && media[0] && media[0].type === 'video' ? media[0] : null;
        var price = UI.formatCatalogPrice(it);
        var itemId = it.id || it.folder || ('item-' + idx);
        var saved = UI.isSaved(itemId);
        var slotKey = (it.catFolder || it.category || page) + '/' + (it.id || it.folder || '');
        var eager = idx < 4 ? 'eager' : 'lazy';

        return (
          '<article class="product-card" tabindex="0" role="button" data-open-piece="' + UI.esc(itemId) + '" aria-label="' + UI.esc(it.name || 'View custom grillz') + '">' +
            '<div class="product-media">' +
              (primary
                ? '<img class="img-main" src="' + UI.esc(primary.thumb) + '" data-fallback="' + UI.esc(primary.orig) + '" data-crop-slot="' + UI.esc(slotKey) + '" alt="' + UI.esc(it.name || 'Custom grillz') + ' — EGYGRILLZ" loading="' + eager + '" decoding="async">'
                : (vidOnly
                    ? '<video class="img-main" src="' + UI.esc(vidOnly.src) + '" muted loop playsinline preload="metadata"></video>'
                    : '')) +
              (secondary
                ? '<img class="img-alt" src="' + UI.esc(secondary.thumb) + '" data-fallback="' + UI.esc(secondary.orig) + '" alt="" loading="lazy" decoding="async" aria-hidden="true">'
                : '') +
              '<div class="product-badges">' +
                (hasVideo ? '<span class="product-badge">' + UI.icons.play + ' ' + UI.esc(UI.t('card.video')) + '</span>' : '') +
                (imgs.length > 1 ? '<span class="product-badge">' + imgs.length + ' ' + UI.esc(UI.t('card.photos')) + '</span>' : '') +
              '</div>' +
              '<button type="button" class="product-save-btn' + (saved ? ' is-saved' : '') + '" data-save-piece="' + UI.esc(itemId) + '" aria-label="' + UI.esc(UI.t(saved ? 'modal.saved' : 'modal.save')) + '">' +
                UI.icons.heart +
              '</button>' +
              '<div class="product-quick-bar">' + UI.esc(UI.t('card.quick')) + '</div>' +
            '</div>' +
            '<div class="product-info">' +
              '<h2 class="product-title">' + UI.esc(it.name || 'Untitled Set') + '</h2>' +
              '<div class="product-price' + (price.isQuote ? ' product-price--quote' : '') + '">' + UI.esc(price.text) + '</div>' +
            '</div>' +
          '</article>'
        );
      }).join('');

      UI.bindImgFallbacks(grid);
      if (global.EGYGZ && global.EGYGZ.crops && typeof global.EGYGZ.crops.refresh === 'function') {
        global.EGYGZ.crops.refresh();
      }
      var noteEl = document.querySelector('[data-currency-note]');
      if (noteEl) noteEl.hidden = UI.getCurrency() === 'EGP';
    }

    function ensureModal() {
      if (modalEl) return modalEl;
      modalEl = document.createElement('div');
      modalEl.id = 'piece-modal';
      modalEl.className = 'piece-modal';
      modalEl.setAttribute('role', 'dialog');
      modalEl.setAttribute('aria-modal', 'true');
      modalEl.setAttribute('aria-hidden', 'true');
      modalEl.innerHTML =
        '<div class="piece-modal-dialog">' +
          '<button type="button" class="piece-modal-close" data-modal-close aria-label="Close">' + UI.icons.close + '</button>' +
          '<div class="piece-modal-gallery" data-crop="off">' +
            '<div class="piece-stage" id="piece-stage"></div>' +
            '<button type="button" class="stage-nav stage-nav--prev" id="stage-prev" aria-label="Previous">' + UI.icons.chevronLeft + '</button>' +
            '<button type="button" class="stage-nav stage-nav--next" id="stage-next" aria-label="Next">' + UI.icons.chevronRight + '</button>' +
            '<div class="stage-thumbs" id="stage-thumbs"></div>' +
          '</div>' +
          '<div class="piece-modal-body" id="piece-modal-body"></div>' +
        '</div>';
      document.body.appendChild(modalEl);

      modalEl.addEventListener('click', function (e) {
        if (e.target === modalEl || e.target.closest('[data-modal-close]')) closeModal();
      });
      modalEl.querySelector('#stage-prev').addEventListener('click', function () { stepSlide(-1); });
      modalEl.querySelector('#stage-next').addEventListener('click', function () { stepSlide(1); });

      // Touch swipe
      var startX = 0;
      var stage = modalEl.querySelector('#piece-stage');
      stage.addEventListener('touchstart', function (e) {
        startX = e.touches[0] ? e.touches[0].clientX : 0;
      }, { passive: true });
      stage.addEventListener('touchend', function (e) {
        if (!startX || !e.changedTouches[0]) return;
        var dx = e.changedTouches[0].clientX - startX;
        if (Math.abs(dx) > 42) stepSlide(dx > 0 ? -1 : 1);
        startX = 0;
      }, { passive: true });

      document.addEventListener('keydown', function (e) {
        if (!modalEl.classList.contains('is-open')) return;
        if (e.key === 'Escape') closeModal();
        else if (e.key === 'ArrowLeft') stepSlide(-1);
        else if (e.key === 'ArrowRight') stepSlide(1);
      });
      return modalEl;
    }

    function renderStage() {
      var stage = modalEl.querySelector('#piece-stage');
      var thumbs = modalEl.querySelector('#stage-thumbs');
      var prev = modalEl.querySelector('#stage-prev');
      var next = modalEl.querySelector('#stage-next');
      var current = activeMedia[slideIdx];
      if (!current) {
        stage.innerHTML = '';
        thumbs.innerHTML = '';
        prev.hidden = next.hidden = true;
        return;
      }
      if (current.type === 'video') {
        stage.innerHTML =
          '<video src="' + UI.esc(current.src) + '" controls autoplay muted loop playsinline' +
          (current.poster ? ' poster="' + UI.esc(current.poster) + '"' : '') + '></video>';
      } else {
        stage.innerHTML =
          '<img class="modal-slide" src="' + UI.esc(current.src) + '" data-fallback="' + UI.esc(current.orig) + '" alt="' + UI.esc((activeItem && activeItem.name) || 'Custom grillz') + '">';
        UI.bindImgFallbacks(stage);
      }
      var multi = activeMedia.length > 1;
      prev.hidden = next.hidden = !multi;
      thumbs.hidden = !multi;
      if (multi) {
        thumbs.innerHTML = activeMedia.map(function (m, i) {
          return (
            '<button type="button" class="stage-thumb' + (i === slideIdx ? ' is-active' : '') + '" data-thumb-idx="' + i + '" aria-label="Slide ' + (i + 1) + '">' +
              (m.type === 'video'
                ? UI.icons.play
                : '<img src="' + UI.esc(m.thumb) + '" data-fallback="' + UI.esc(m.orig) + '" alt="">') +
            '</button>'
          );
        }).join('');
        UI.bindImgFallbacks(thumbs);
        thumbs.querySelectorAll('[data-thumb-idx]').forEach(function (b) {
          b.addEventListener('click', function () {
            slideIdx = Number(b.getAttribute('data-thumb-idx')) || 0;
            renderStage();
          });
        });
      }
    }

    function stepSlide(delta) {
      if (activeMedia.length < 2) return;
      slideIdx = (slideIdx + delta + activeMedia.length) % activeMedia.length;
      renderStage();
    }

    function renderModalBody() {
      if (!activeItem || !modalEl) return;
      var body = modalEl.querySelector('#piece-modal-body');
      var price = UI.formatCatalogPrice(activeItem);
      var itemId = activeItem.id || activeItem.folder || activeItem.name;
      var saved = UI.isSaved(itemId);
      var shareUrl = location.origin + '/' + page + '#design=' + encodeURIComponent(itemId);
      var waText = 'Hi EGYGRILLZ! I would like a quotation for "' + (activeItem.name || 'Custom Grillz') + '".\n' + shareUrl;

      body.innerHTML =
        '<div class="eyebrow">' + UI.esc(opts.eyebrow || page.replace(/-/g, ' ')) + '</div>' +
        '<h2 class="piece-modal-title">' + UI.esc(activeItem.name || 'Untitled Set') + '</h2>' +
        '<div class="piece-modal-price">' + UI.esc(price.text) + '</div>' +
        (activeItem.description ? '<p class="piece-modal-desc">' + UI.esc(activeItem.description) + '</p>' : '') +
        '<ul class="piece-specs">' +
          '<li>' + UI.icons.shield + '<span>' + UI.esc(UI.t('modal.spec.clinic')) + '</span></li>' +
          '<li>' + UI.icons.diamond + '<span>' + UI.esc(UI.t('modal.spec.metal')) + '</span></li>' +
          '<li>' + UI.icons.check + '<span>' + UI.esc(UI.t('modal.spec.fit')) + '</span></li>' +
          '<li>' + UI.icons.globe + '<span>' + UI.esc(UI.t('modal.spec.turnaround')) + '</span></li>' +
        '</ul>' +
        '<div class="piece-modal-actions">' +
          '<a class="btn btn--primary btn--block" href="/booking?design=' + encodeURIComponent(activeItem.name || '') + '">' + UI.icons.calendar + '<span>' + UI.esc(UI.t('modal.book')) + '</span></a>' +
          '<a class="btn btn--outline btn--block" href="' + UI.studio.whatsapp + '?text=' + encodeURIComponent(waText) + '" target="_blank" rel="noopener noreferrer">' + UI.icons.whatsapp + '<span>' + UI.esc(UI.t('modal.whatsapp')) + '</span></a>' +
          '<div class="piece-modal-util">' +
            '<button type="button" class="btn btn--subtle btn--sm" id="modal-save-btn">' + UI.icons.heart + '<span>' + UI.esc(UI.t(saved ? 'modal.saved' : 'modal.save')) + '</span></button>' +
            '<button type="button" class="btn btn--subtle btn--sm" id="modal-share-btn">' + UI.icons.share + '<span>' + UI.esc(UI.t('modal.share')) + '</span></button>' +
          '</div>' +
        '</div>';

      var saveBtn = body.querySelector('#modal-save-btn');
      if (saved) saveBtn.querySelector('svg').style.fill = 'currentColor';
      saveBtn.addEventListener('click', function () {
        var firstImg = activeMedia.find(function (m) { return m.type === 'image'; });
        UI.toggleSaved({
          id: itemId,
          name: activeItem.name,
          page: page,
          thumb: firstImg ? firstImg.thumb : '',
          fallback: firstImg ? firstImg.orig : '',
        });
        renderModalBody();
        renderGrid();
      });

      body.querySelector('#modal-share-btn').addEventListener('click', function () {
        if (navigator.share) {
          navigator.share({ title: activeItem.name + ' — EGYGRILLZ', url: shareUrl }).catch(function () {});
        } else if (navigator.clipboard) {
          navigator.clipboard.writeText(shareUrl).then(function () { UI.toast(UI.t('modal.copied')); }).catch(function () {});
        }
      });
    }

    function openModal(item) {
      if (!item) return;
      ensureModal();
      activeItem = item;
      activeMedia = resolveMediaList(item);
      slideIdx = 0;
      renderStage();
      renderModalBody();
      modalEl.classList.add('is-open');
      modalEl.setAttribute('aria-hidden', 'false');
      document.body.classList.add('no-scroll');
      var itemId = item.id || item.folder || item.name;
      try { history.replaceState(null, '', '#design=' + encodeURIComponent(itemId)); } catch (_) {}
    }

    function closeModal() {
      if (!modalEl) return;
      modalEl.classList.remove('is-open');
      modalEl.setAttribute('aria-hidden', 'true');
      var vid = modalEl.querySelector('video');
      if (vid) vid.pause();
      document.body.classList.remove('no-scroll');
      if (location.hash.indexOf('#design=') === 0) {
        try { history.replaceState(null, '', location.pathname + location.search); } catch (_) {}
      }
    }

    function findItemById(id) {
      var target = String(id || '').trim().toLowerCase();
      return allItems.find(function (it) {
        return String(it.id || '').toLowerCase() === target
          || String(it.folder || '').toLowerCase() === target
          || String(it.name || '').toLowerCase() === target;
      });
    }

    function openFromHash() {
      var h = location.hash || '';
      var m = h.match(/design=([^&]+)/i);
      if (!m) return;
      var id = decodeURIComponent(m[1]);
      var found = findItemById(id);
      if (found) openModal(found);
    }

    // Delegated clicks & keyboard on grid
    grid.addEventListener('click', function (e) {
      var saveBtn = e.target.closest('[data-save-piece]');
      if (saveBtn) {
        e.stopPropagation();
        var sid = saveBtn.getAttribute('data-save-piece');
        var sItem = findItemById(sid);
        if (sItem) {
          var firstImg = resolveMediaList(sItem).find(function (m) { return m.type === 'image'; });
          var nowSaved = UI.toggleSaved({
            id: sItem.id || sItem.folder || sid,
            name: sItem.name,
            page: page,
            thumb: firstImg ? firstImg.thumb : '',
            fallback: firstImg ? firstImg.orig : '',
          });
          saveBtn.classList.toggle('is-saved', nowSaved);
        }
        return;
      }
      var card = e.target.closest('[data-open-piece]');
      if (card) openModal(findItemById(card.getAttribute('data-open-piece')));
    });

    grid.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        var card = e.target.closest('[data-open-piece]');
        if (card && !e.target.closest('button')) {
          e.preventDefault();
          openModal(findItemById(card.getAttribute('data-open-piece')));
        }
      }
    });

    if (filterWrap) {
      filterWrap.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-filter]');
        if (!btn) return;
        activeFilter = btn.getAttribute('data-filter');
        renderFilters();
        renderGrid();
      });
    }

    if (sortSel) {
      sortSel.addEventListener('change', function () {
        activeSort = sortSel.value;
        renderGrid();
      });
    }

    window.addEventListener('egygz:currencychange', function () {
      renderGrid();
      if (modalEl && modalEl.classList.contains('is-open')) renderModalBody();
    });
    window.addEventListener('egygz:langchange', function () {
      renderFilters();
      renderGrid();
      if (modalEl && modalEl.classList.contains('is-open')) renderModalBody();
    });
    window.addEventListener('egygz:savedchange', renderGrid);
    window.addEventListener('hashchange', openFromHash);

    // Boot
    showSkeletons(opts.skeletons || 6);
    Cat.load(page).then(function (items) {
      allItems = Array.isArray(items) ? items : [];
      renderFilters();
      renderGrid();
      openFromHash();
    }).catch(function () {
      grid.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:48px;"><p class="muted">Unable to load collection right now. Please refresh.</p></div>';
    });
  }

  global.EGYCatalogPage = { init: initCollectionPage };
})(typeof globalThis !== 'undefined' ? globalThis : window);
