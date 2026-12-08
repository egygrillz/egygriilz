/* ═══════════════════════════════════════════════════════════════════════════
 *  EGYGRILLZ — SHARED STOREFRONT UI, I18N (EN/AR RTL), CURRENCY, SEARCH & PWA
 *  Zero external icon CDNs — crisp inline SVG luxury iconography.
 * ═══════════════════════════════════════════════════════════════════════════ */
(function (global) {
  'use strict';

  var STUDIO = {
    name: 'EGYGRILLZ',
    phone: '+201000353839',
    phoneDisplay: '+20 100 035 3839',
    whatsapp: 'https://wa.me/201000353839',
    email: 'egygrillz@gmail.com',
    instagram: 'https://instagram.com/egygrillz',
    tiktok: 'https://www.tiktok.com/@egygrillz',
    facebook: 'https://www.facebook.com/egygrillz',
    maps: 'https://maps.app.goo.gl/moxe6qaKtbhKfzFD8',
    addressEn: 'Inside Smart Smile Clinics, 38 Abou Bakr El-Sedeek, Floor 5, Apt 504, Heliopolis, Cairo',
    addressAr: 'داخل عيادات سمارت سمايل، ٣٨ أبو بكر الصديق، الدور ٥، شقة ٥٠٤، مصر الجديدة، القاهرة',
    hoursEn: 'Sat – Thu · 4:00 PM – 10:00 PM (Cairo Time)',
    hoursAr: 'السبت – الخميس · ٤:٠٠ مساءً – ١٠:٠٠ مساءً (بتوقيت القاهرة)',
    workerBase: 'https://egygillz-api.egygrillz.workers.dev',
  };

  /* ── Inline SVG Icon Set (1.4px stroke couture style) ─────────────────── */
  var ICONS = {
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><line x1="3" y1="7" x2="21" y2="7"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="17" x2="15" y2="17"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><line x1="5" y1="5" x2="19" y2="19"/><line x1="19" y1="5" x2="5" y2="19"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><line x1="16.5" y1="16.5" x2="21" y2="21"/></svg>',
    heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><path d="M12 20.4s-7.5-4.7-9.4-9.1C1.1 7.8 3.2 4.5 6.6 4.5c2 0 3.7 1.1 5.4 3.1 1.7-2 3.4-3.1 5.4-3.1 3.4 0 5.5 3.3 4 6.8-1.9 4.4-9.4 9.1-9.4 9.1z"/></svg>',
    chevronDown: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>',
    chevronLeft: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>',
    chevronRight: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>',
    arrowRight: '<svg class="icon-flip" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="12" x2="20" y2="12"/><polyline points="14 6 20 12 14 18"/></svg>',
    share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7"/><polyline points="16 6 12 2 8 6"/><line x1="12" y1="2" x2="12" y2="15"/></svg>',
    shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linejoin="round"><path d="M12 2.5 4.5 5.8v5.7c0 5 3.2 9.1 7.5 10.5 4.3-1.4 7.5-5.5 7.5-10.5V5.8L12 2.5z"/><polyline points="8.5 12.2 10.9 14.6 15.8 9.7" stroke-linecap="round"/></svg>',
    diamond: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linejoin="round"><polygon points="6 3 18 3 22 9 12 21 2 9 6 3"/><line x1="2" y1="9" x2="22" y2="9"/><polyline points="12 21 8.5 9 12 3 15.5 9 12 21"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><polyline points="4 12.5 9.5 18 20 6"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="currentColor"><polygon points="7 5 19 12 7 19 7 5"/></svg>',
    mapPin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><path d="M12 21s-6.5-5.7-6.5-11a6.5 6.5 0 1 1 13 0c0 5.3-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.2"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2C9.8 21 3 14.2 3 6a2 2 0 0 1 2-2z"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="1.5"/><polyline points="3.5 6 12 13 20.5 6"/></svg>',
    globe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.45"><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><line x1="3" y1="12" x2="21" y2="12"/></svg>',
    calendar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="1.5"/><line x1="3" y1="10" x2="21" y2="10"/><line x1="8" y1="3" x2="8" y2="7"/><line x1="16" y1="3" x2="16" y2="7"/></svg>',
    box: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linejoin="round"><path d="M12 2 3 6.8v10.4L12 22l9-4.8V6.8L12 2z"/><polyline points="3 6.8 12 11.6 21 6.8"/><line x1="12" y1="11.6" x2="12" y2="22"/></svg>',
    star: '<svg viewBox="0 0 24 24" fill="currentColor"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/></svg>',
    instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>',
    tiktok: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M16.6 5.8A4.8 4.8 0 0 1 15 2.5h-3.1v12.8a2.7 2.7 0 1 1-2.7-2.8c.3 0 .6 0 .8.1V9.4a5.8 5.8 0 1 0 5 5.8V8.8a7.8 7.8 0 0 0 4.5 1.4V7.1a4.7 4.7 0 0 1-2.9-1.3z"/></svg>',
    facebook: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13.5 21v-7.6h2.6l.4-3h-3V8.5c0-.9.3-1.5 1.5-1.5h1.6V4.3c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1v2.1H7.6v3h2.6V21h3.3z"/></svg>',
    whatsapp: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12.04 2a9.9 9.9 0 0 0-8.48 15l-1.1 4 4.1-1.08A9.9 9.9 0 1 0 12.04 2zm0 18.1a8.2 8.2 0 0 1-4.18-1.14l-.3-.18-2.44.64.65-2.37-.2-.31a8.2 8.2 0 1 1 6.47 3.36zm4.5-6.15c-.25-.12-1.46-.72-1.69-.8-.22-.09-.39-.13-.55.12-.16.25-.63.8-.78.96-.14.17-.29.19-.53.06a6.7 6.7 0 0 1-1.98-1.22 7.4 7.4 0 0 1-1.37-1.7c-.14-.25-.02-.38.1-.5.12-.11.25-.29.37-.43.13-.15.17-.25.25-.42.08-.16.04-.31-.02-.43-.06-.13-.55-1.33-.76-1.83-.2-.48-.4-.41-.55-.42h-.47c-.16 0-.43.06-.66.31-.22.25-.86.84-.86 2.05s.88 2.38 1 2.54c.13.17 1.73 2.65 4.2 3.71.59.25 1.05.4 1.4.52.59.19 1.13.16 1.55.1.48-.07 1.46-.6 1.67-1.17.2-.58.2-1.07.14-1.17-.06-.1-.22-.16-.47-.29z"/></svg>',
  };

  /* ── Multi-Currency Conversion (Display only · Billed in EGP) ─────────── */
  var CURRENCY_KEY = 'egygz_currency_v1';
  var RATES_FROM_EGP = {
    EGP: { code: 'EGP', symbol: 'EGP', rate: 1, decimals: 0 },
    USD: { code: 'USD', symbol: '$', rate: 1 / 49.5, decimals: 0 },
    AED: { code: 'AED', symbol: 'AED', rate: 3.6725 / 49.5, decimals: 0 },
    SAR: { code: 'SAR', symbol: 'SAR', rate: 3.75 / 49.5, decimals: 0 },
    EUR: { code: 'EUR', symbol: '€', rate: 0.92 / 49.5, decimals: 0 },
  };
  var TO_EGP = {
    EGP: 1,
    USD: 49.5,
    AED: 49.5 / 3.6725,
    SAR: 49.5 / 3.75,
    EUR: 49.5 / 0.92,
    GBP: 49.5 / 0.78,
  };

  function getCurrency() {
    try {
      var c = localStorage.getItem(CURRENCY_KEY);
      if (c && RATES_FROM_EGP[c]) return c;
    } catch (_) {}
    return 'EGP';
  }

  function setCurrency(code) {
    if (!RATES_FROM_EGP[code]) return;
    try { localStorage.setItem(CURRENCY_KEY, code); } catch (_) {}
    document.querySelectorAll('[data-currency-select]').forEach(function (el) {
      el.value = code;
    });
    updateInlinePrices();
    try {
      window.dispatchEvent(new CustomEvent('egygz:currencychange', { detail: { currency: code } }));
    } catch (_) {}
  }

  function formatMoney(amount, fromCurrency, targetCurrency) {
    var num = Number(amount);
    if (!isFinite(num) || num <= 0) return '';
    var src = String(fromCurrency || 'EGP').toUpperCase();
    var dst = String(targetCurrency || getCurrency()).toUpperCase();
    var cfg = RATES_FROM_EGP[dst] || RATES_FROM_EGP.EGP;
    var inEgp = num * (TO_EGP[src] || 1);
    var converted = src === dst ? num : inEgp * cfg.rate;
    var rounded = dst === 'EGP' ? Math.round(converted) : Math.max(1, Math.round(converted));
    var formatted = rounded.toLocaleString('en-US');
    var prefix = src === dst ? '' : '~';
    if (cfg.symbol === '$' || cfg.symbol === '€') return prefix + cfg.symbol + formatted;
    return prefix + formatted + ' ' + cfg.symbol;
  }

  function formatCatalogPrice(item) {
    var info = (global.Catalog && typeof global.Catalog.priceInfo === 'function')
      ? global.Catalog.priceInfo(item, { fallbackQuote: true })
      : { show: false, isQuote: true, text: '' };
    if (!info.show) {
      return { show: false, isQuote: true, text: t('price.quote') };
    }
    var raw = String(item.price || '');
    var num = parseFloat(raw.replace(/[^0-9.]/g, ''));
    var m = raw.match(/\b(EGP|USD|EUR|GBP|AED|SAR)\b/i);
    var src = m ? m[1].toUpperCase() : 'EGP';
    return {
      show: true,
      isQuote: false,
      amountEgp: num * (TO_EGP[src] || 1),
      text: formatMoney(num, src, getCurrency()),
    };
  }

  function updateInlinePrices() {
    var cur = getCurrency();
    document.querySelectorAll('[data-egp]').forEach(function (el) {
      var val = Number(el.getAttribute('data-egp'));
      if (!isFinite(val)) return;
      var suffix = el.getAttribute('data-price-suffix-' + getLang()) || el.getAttribute('data-price-suffix') || '';
      el.textContent = formatMoney(val, 'EGP', cur) + (suffix ? ' ' + suffix : '');
    });
    document.querySelectorAll('[data-currency-note]').forEach(function (el) {
      el.hidden = cur === 'EGP';
    });
  }

  /* ── Bilingual Dictionary (EN / AR-EG Luxury Copy) ────────────────────── */
  var LANG_KEY = 'egygz_lang_v1';
  var DICT = {
    en: {
      'skip': 'Skip to content',
      'nav.collections': 'Collections',
      'nav.golds': 'Golds',
      'nav.golds.sub': '18K & 21K',
      'nav.silvers': 'Silvers',
      'nav.silvers.sub': '925 Sterling',
      'nav.diamonds': 'Diamonds',
      'nav.diamonds.sub': 'VVS & Moissanite',
      'nav.latest': 'Latest Designs',
      'nav.latest.sub': 'Signature Drops',
      'nav.gallery': 'Gallery',
      'nav.gallery.sub': 'Archive',
      'nav.booking': 'Book Fitting',
      'nav.moulds': 'Mould Kits',
      'nav.about': 'Our Story',
      'nav.shipping': 'Care & Shipping',
      'nav.contact': 'Contact',
      'nav.search': 'Search pieces',
      'nav.saved': 'Saved pieces',
      'nav.atelier': 'Atelier',
      'nav.visit': 'Visit Studio',
      'nav.home': 'Home',
      'lang.toggle': 'عربي',
      'wa.concierge': 'Concierge',
      'price.quote': 'By Private Quotation',
      'currency.note': 'Approximate conversion for reference · All studio orders are billed in EGP.',
      'search.placeholder': 'Search sets, metals, artists (e.g. Pablo, Snake, 18K, Diamond)...',
      'search.hint': 'Start typing to browse handcrafted EGYGRILLZ sets.',
      'search.empty': 'No matching pieces found. Try another keyword or message us for a bespoke creation.',
      'saved.title': 'Saved Shortlist',
      'saved.empty': 'You have not saved any pieces yet. Tap the heart on any design to build your custom fitting shortlist.',
      'saved.book': 'Book With Shortlist',
      'saved.whatsapp': 'Send Shortlist on WhatsApp',
      'saved.clear': 'Clear All',
      'saved.added': 'Saved to your shortlist',
      'saved.removed': 'Removed from shortlist',
      'footer.tagline': 'Egypt’s first custom dental jewelry house operating inside a licensed dental clinic. Hallmarked 18K & 21K gold, 925 sterling silver, titanium, and VVS diamonds — handcrafted in Cairo since 2021.',
      'footer.terms': 'Terms & Conditions',
      'footer.privacy': 'Privacy Policy',
      'footer.rights': 'All rights reserved.',
      'footer.crafted': 'Handcrafted in Cairo · Licensed Dental Clinic',
      'filter.all': 'All Pieces',
      'filter.priced': 'Priced',
      'filter.quote': 'Bespoke Quote',
      'filter.video': 'With Video',
      'sort.featured': 'Sort: Featured',
      'sort.name': 'Sort: A – Z',
      'sort.priceAsc': 'Price: Low to High',
      'sort.priceDesc': 'Price: High to Low',
      'card.quick': 'Quick View',
      'card.photos': 'photos',
      'card.video': 'Film',
      'count.pieces': 'pieces',
      'count.piece': 'piece',
      'modal.book': 'Book Fitting for This Piece',
      'modal.whatsapp': 'Inquire on WhatsApp',
      'modal.save': 'Save Piece',
      'modal.saved': 'Saved',
      'modal.share': 'Share Link',
      'modal.copied': 'Direct link copied',
      'modal.spec.clinic': 'Medical-grade dental impression inside our Heliopolis clinic (or via Home Mould Kit)',
      'modal.spec.metal': 'Available in hallmarked 18K / 21K Gold, 925 Silver, Titanium & Cobalt Chrome',
      'modal.spec.fit': 'Snap-on, fully removable — zero drilling or permanent enamel changes',
      'modal.spec.turnaround': 'Handcrafted to order · 1–3 weeks turnaround · Worldwide shipping',
      'hero.eyebrow': 'Cairo · Inside a Licensed Dental Clinic · Est. 2021',
      'hero.title': 'Beyond Jewelry',
      'hero.sub': 'Egypt’s first custom grillz atelier. Clinically molded, hallmarked gold, 925 silver & VVS diamonds tailored solely to your smile.',
      'hero.cta.book': 'Book Studio Fitting',
      'hero.cta.moulds': 'Order Home Mould Kit',
      'hero.cta.explore': 'Explore Collections',
      'trust.clinic': 'Licensed Dental Clinic',
      'trust.hallmark': 'Hallmarked 18K / 21K Gold',
      'trust.enamel': '100% Enamel-Safe Fit',
      'trust.shipping': 'Worldwide Shipping',
      'trust.rating': '5.0★ Rated on Google',
      'home.collections.eyebrow': 'The Houses',
      'home.collections.title': 'Curated Collections',
      'home.latest.eyebrow': 'Seen On Culture',
      'home.latest.title': 'Latest Signature Drops',
      'home.latest.cta': 'View All Latest',
      'home.golds.title': 'Gold Collection',
      'home.silvers.title': 'Silver Collection',
      'home.diamonds.title': 'Diamond Collection',
      'home.viewAll': 'Explore All',
      'home.process.eyebrow': 'The Craft',
      'home.process.title': 'Four Steps to Your Custom Set',
      'home.story.eyebrow': 'The Atelier',
      'home.story.title': 'Medical Precision. Fine Jewelry Soul.',
      'home.mould.eyebrow': 'Anywhere in Egypt & Worldwide',
      'home.mould.title': 'Can’t Visit Cairo? We Ship the Clinic to Your Door.',
      'home.faq.eyebrow': 'Questions',
      'home.faq.title': 'Everything You Should Know',
      'home.ig.eyebrow': '@egygrillz',
      'home.ig.title': 'From the Studio Archive',
      'home.cta.eyebrow': 'Private Appointments',
      'home.cta.title': 'Ready to Craft Your Signature Smile?',
      'empty.catalog': 'No pieces match the selected filter.',
      'empty.reset': 'Reset Filters',
    },
    ar: {
      'skip': 'تخطي إلى المحتوى',
      'nav.collections': 'المجموعات',
      'nav.golds': 'الذهب',
      'nav.golds.sub': 'عيار ١٨ و٢١',
      'nav.silvers': 'الفضة',
      'nav.silvers.sub': 'فضة إسترليني ٩٢٥',
      'nav.diamonds': 'الألماس',
      'nav.diamonds.sub': 'VVS ومويسانايت',
      'nav.latest': 'أحدث التصاميم',
      'nav.latest.sub': 'إصدارات خاصة',
      'nav.gallery': 'المعرض',
      'nav.gallery.sub': 'الأرشيف',
      'nav.booking': 'احجز موعدك',
      'nav.moulds': 'قوالب المقاس',
      'nav.about': 'قصتنا',
      'nav.shipping': 'الشحن والعناية',
      'nav.contact': 'تواصل معنا',
      'nav.search': 'بحث في القطع',
      'nav.saved': 'المفضلة',
      'nav.atelier': 'الأتيليه',
      'nav.visit': 'زيارة العيادة',
      'nav.home': 'الرئيسية',
      'lang.toggle': 'EN',
      'wa.concierge': 'واتساب',
      'price.quote': 'السعر عند الطلب',
      'currency.note': 'أسعار تحويل تقريبية للمرجعية فقط · يتم السداد بالجنيه المصري.',
      'search.placeholder': 'ابحث باسم التصميم أو المعدن أو الفنان (مثلاً: Pablo، ذهب، ألماس)...',
      'search.hint': 'اكتب للبحث الفوري في جميع قطع EGYGRILLZ المصنوعة يدوياً.',
      'search.empty': 'لا توجد قطع مطابقة. جرّب كلمة أخرى أو تواصل معنا لتصميم مخصص.',
      'saved.title': 'القطع المحفوظة',
      'saved.empty': 'لم تحفظ أي قطعة بعد. اضغط على القلب في أي تصميم لبناء قائمتك الخاصة.',
      'saved.book': 'احجز موعداً بهذه القائمة',
      'saved.whatsapp': 'أرسل القائمة عبر واتساب',
      'saved.clear': 'مسح الكل',
      'saved.added': 'تمت الإضافة إلى المفضلة',
      'saved.removed': 'تمت الإزالة من المفضلة',
      'footer.tagline': 'أول دار مجوهرات أسنان مخصصة في مصر تعمل داخل عيادة أسنان مرخصة. ذهب مدموغ عيار ١٨ و٢١، فضة ٩٢٥، تيتانيوم وألماس VVS — صناعة يدوية في القاهرة منذ ٢٠٢١.',
      'footer.terms': 'الشروط والأحكام',
      'footer.privacy': 'سياسة الخصوصية',
      'footer.rights': 'جميع الحقوق محفوظة.',
      'footer.crafted': 'صناعة يدوية في القاهرة · داخل عيادة أسنان مرخصة',
      'filter.all': 'الكل',
      'filter.priced': 'بأسعار محددة',
      'filter.quote': 'عند الطلب',
      'filter.video': 'بفيديو',
      'sort.featured': 'الترتيب: المميزة',
      'sort.name': 'الترتيب: أبجدي',
      'sort.priceAsc': 'السعر: من الأقل للأعلى',
      'sort.priceDesc': 'السعر: من الأعلى للأقل',
      'card.quick': 'عرض سريع',
      'card.photos': 'صور',
      'card.video': 'فيديو',
      'count.pieces': 'قطعة',
      'count.piece': 'قطعة',
      'modal.book': 'احجز مقاس لهذا التصميم',
      'modal.whatsapp': 'استفسر عبر واتساب',
      'modal.save': 'حفظ التصميم',
      'modal.saved': 'محفوظ',
      'modal.share': 'مشاركة الرابط',
      'modal.copied': 'تم نسخ الرابط',
      'modal.spec.clinic': 'مقاس طبي دقيق داخل عيادتنا بمصر الجديدة أو عبر طقم المقاس المنزلي',
      'modal.spec.metal': 'متاح بذهب مدموغ ١٨ / ٢١ قيراط، فضة ٩٢٥، تيتانيوم وكروم كوبالت',
      'modal.spec.fit': 'قابل للفك والتركيب بسهولة — بدون برد أو أي تعديل دائم بالأسنان',
      'modal.spec.turnaround': 'يُصنع حسب الطلب خلال ١–٣ أسابيع · شحن لجميع أنحاء العالم',
      'hero.eyebrow': 'القاهرة · داخل عيادة أسنان مرخصة · تأسس ٢٠٢١',
      'hero.title': 'أبعد من المجوهرات',
      'hero.sub': 'أول أتيليه جريلز مخصص في مصر. مقاسات طبية دقيقة، ذهب مدموغ، فضة ٩٢٥ وألماس VVS مُصممة خصيصاً لابتسامتك.',
      'hero.cta.book': 'احجز جلسة مقاس',
      'hero.cta.moulds': 'اطلب طقم المقاس المنزلي',
      'hero.cta.explore': 'استكشف المجموعات',
      'trust.clinic': 'عيادة أسنان مرخصة',
      'trust.hallmark': 'ذهب مدموغ ١٨ و٢١ قيراط',
      'trust.enamel': 'آمن ١٠٠٪ على مينا الأسنان',
      'trust.shipping': 'شحن محلي وعالمي',
      'trust.rating': 'تقييم ٥.٠★ على جوجل',
      'home.collections.eyebrow': 'المجموعات',
      'home.collections.title': 'مجموعاتنا المختارة',
      'home.latest.eyebrow': 'أحدث الإبداعات',
      'home.latest.title': 'إصداراتنا الحصرية',
      'home.latest.cta': 'عرض جميع الإصدارات',
      'home.golds.title': 'مجموعة الذهب',
      'home.silvers.title': 'مجموعة الفضة',
      'home.diamonds.title': 'مجموعة الألماس',
      'home.viewAll': 'عرض الكل',
      'home.process.eyebrow': 'الحرفية',
      'home.process.title': 'أربع خطوات لقطعتك الخاصة',
      'home.story.eyebrow': 'الأتيليه',
      'home.story.title': 'دقة طبية. روح المجوهرات الراقية.',
      'home.mould.eyebrow': 'في أي مكان بمصر والعالم',
      'home.mould.title': 'خارج القاهرة؟ نرسل لك طقم المقاس لباب منزلك.',
      'home.faq.eyebrow': 'الأسئلة الشائعة',
      'home.faq.title': 'كل ما تحتاج معرفته',
      'home.ig.eyebrow': '@egygrillz',
      'home.ig.title': 'من أرشيف الأتيليه',
      'home.cta.eyebrow': 'مواعيد خاصة',
      'home.cta.title': 'جاهز لتصميم ابتسامتك الخاصة؟',
      'empty.catalog': 'لا توجد قطع مطابقة لهذا الفلتر.',
      'empty.reset': 'إعادة ضبط الفلتر',
    },
  };

  function getLang() {
    try {
      var l = localStorage.getItem(LANG_KEY);
      if (l === 'ar' || l === 'en') return l;
    } catch (_) {}
    return 'en';
  }

  function t(key, fallback) {
    var lang = getLang();
    return (DICT[lang] && DICT[lang][key]) || (DICT.en && DICT.en[key]) || fallback || key;
  }

  function ensureArabicFont() {
    if (document.getElementById('egygz-ar-font')) return;
    var link = document.createElement('link');
    link.id = 'egygz-ar-font';
    link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=Cairo:wght@300;400;500;600;700&display=swap';
    document.head.appendChild(link);
  }

  function applyLang(lang) {
    var isAr = lang === 'ar';
    if (isAr) ensureArabicFont();
    document.documentElement.lang = isAr ? 'ar-EG' : 'en';
    document.documentElement.dir = isAr ? 'rtl' : 'ltr';
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var k = el.getAttribute('data-i18n');
      if (!el.hasAttribute('data-i18n-en')) el.setAttribute('data-i18n-en', el.textContent);
      var translated = (DICT[lang] && DICT[lang][k]);
      el.textContent = translated || el.getAttribute('data-i18n-en') || '';
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(function (el) {
      var k = el.getAttribute('data-i18n-placeholder');
      el.setAttribute('placeholder', t(k, el.getAttribute('placeholder') || ''));
    });
    document.querySelectorAll('[data-i18n-aria]').forEach(function (el) {
      var k = el.getAttribute('data-i18n-aria');
      el.setAttribute('aria-label', t(k, el.getAttribute('aria-label') || ''));
    });
    document.querySelectorAll('[data-en][data-ar]').forEach(function (el) {
      el.textContent = isAr ? el.getAttribute('data-ar') : el.getAttribute('data-en');
    });
    updateInlinePrices();
  }

  function setLang(lang) {
    if (lang !== 'en' && lang !== 'ar') return;
    try { localStorage.setItem(LANG_KEY, lang); } catch (_) {}
    applyLang(lang);
    try {
      window.dispatchEvent(new CustomEvent('egygz:langchange', { detail: { lang: lang } }));
    } catch (_) {}
  }

  /* ── Wishlist / Saved Shortlist ───────────────────────────────────────── */
  var SAVED_KEY = 'egygz_saved_v1';

  function getSaved() {
    try {
      var arr = JSON.parse(localStorage.getItem(SAVED_KEY) || '[]');
      return Array.isArray(arr) ? arr : [];
    } catch (_) { return []; }
  }

  function setSaved(list) {
    try { localStorage.setItem(SAVED_KEY, JSON.stringify(list)); } catch (_) {}
    updateSavedBadges();
    renderSavedDrawer();
  }

  function isSaved(id) {
    return getSaved().some(function (x) { return x.id === id; });
  }

  function toggleSaved(entry) {
    if (!entry || !entry.id) return false;
    var list = getSaved();
    var idx = list.findIndex(function (x) { return x.id === entry.id; });
    if (idx >= 0) {
      list.splice(idx, 1);
      setSaved(list);
      toast(t('saved.removed'));
      return false;
    }
    list.unshift({
      id: entry.id,
      name: entry.name || 'Custom Piece',
      page: entry.page || 'grillz-gallery',
      thumb: entry.thumb || '',
      fallback: entry.fallback || '',
    });
    if (list.length > 24) list.length = 24;
    setSaved(list);
    toast(t('saved.added'));
    return true;
  }

  function updateSavedBadges() {
    var count = getSaved().length;
    document.querySelectorAll('[data-saved-badge]').forEach(function (el) {
      el.textContent = String(count);
      el.hidden = count === 0;
    });
  }

  /* ── HTML Escaping & Toast ────────────────────────────────────────────── */
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function toast(msg) {
    var stack = document.getElementById('egygz-toast-stack');
    if (!stack) {
      stack = document.createElement('div');
      stack.id = 'egygz-toast-stack';
      stack.className = 'toast-stack';
      stack.setAttribute('aria-live', 'polite');
      document.body.appendChild(stack);
    }
    var el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    stack.appendChild(el);
    requestAnimationFrame(function () { el.classList.add('is-visible'); });
    setTimeout(function () {
      el.classList.remove('is-visible');
      setTimeout(function () { el.remove(); }, 280);
    }, 2600);
  }

  /* ── Shared Edge-Cached Bootstrap Warmup (1 call instead of 4 Firestore) ─ */
  function warmupBootstrap() {
    var BOOT_AT = 'egygz_boot_at_v1';
    try {
      var prev = Number(localStorage.getItem(BOOT_AT) || 0);
      if (Date.now() - prev < 5 * 60 * 1000) return;
      localStorage.setItem(BOOT_AT, String(Date.now()));
    } catch (_) { return; }

    var ctrl = typeof AbortController === 'function' ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 3500) : null;
    fetch(STUDIO.workerBase + '/api/public/bootstrap', ctrl ? { signal: ctrl.signal } : undefined)
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        if (!data || !data.ok || !data.settings) return;
        var now = Date.now();
        var s = data.settings;
        try {
          if (s.catalog) {
            localStorage.setItem('egygz_catalog_overlay_v1', JSON.stringify({ data: s.catalog, at: now }));
          }
          if (s.crops && Array.isArray(s.crops.items)) {
            localStorage.setItem('egygz_crops_v1', JSON.stringify({ items: s.crops.items, at: now }));
          }
          if (s.banners) {
            localStorage.setItem('egygz_home_banners_v1', JSON.stringify({ data: s.banners, at: now }));
          }
          if (s.visibility) {
            localStorage.setItem('egygz_set_visibility_v1', JSON.stringify({ data: s.visibility, at: now }));
          }
        } catch (_) {}
      })
      .catch(function () {})
      .finally(function () { if (timer) clearTimeout(timer); });
  }

  /* ── Header, Drawer, Search, Saved Drawer & Footer Rendering ──────────── */
  function currentSlug() {
    var p = (location.pathname || '/').replace(/\/+$/, '').replace(/\.html$/i, '');
    return p || '/';
  }

  function isActivePath(slug) {
    return currentSlug() === slug;
  }

  function mountShell() {
    var isHero = document.body.hasAttribute('data-hero-header');
    var headerEl = document.getElementById('site-header');
    var footerEl = document.getElementById('site-footer');
    var cur = getCurrency();

    if (!document.querySelector('.skip-link')) {
      var skip = document.createElement('a');
      skip.href = '#main-content';
      skip.className = 'skip-link';
      skip.setAttribute('data-i18n', 'skip');
      skip.textContent = t('skip');
      document.body.prepend(skip);
    }

    if (headerEl) {
      headerEl.className = 'site-header' + (isHero ? ' header--hero' : '');
      headerEl.innerHTML =
        '<div class="header-inner">' +
          '<div class="header-left">' +
            '<button type="button" class="header-icon-btn header-menu-btn" data-open-drawer aria-label="Open menu">' + ICONS.menu + '</button>' +
            '<nav class="nav-desktop" aria-label="Primary">' +
              '<div class="nav-dropdown">' +
                '<button type="button" class="nav-link nav-dropdown-btn" aria-haspopup="true" aria-expanded="false">' +
                  '<span data-i18n="nav.collections">Collections</span>' + ICONS.chevronDown +
                '</button>' +
                '<div class="nav-dropdown-menu" role="menu">' +
                  '<a role="menuitem" class="nav-dropdown-item" href="/golds"><span data-i18n="nav.golds">Golds</span><span class="nav-dropdown-sub" data-i18n="nav.golds.sub">18K &amp; 21K</span></a>' +
                  '<a role="menuitem" class="nav-dropdown-item" href="/silvers"><span data-i18n="nav.silvers">Silvers</span><span class="nav-dropdown-sub" data-i18n="nav.silvers.sub">925 Sterling</span></a>' +
                  '<a role="menuitem" class="nav-dropdown-item" href="/diamonds"><span data-i18n="nav.diamonds">Diamonds</span><span class="nav-dropdown-sub" data-i18n="nav.diamonds.sub">VVS &amp; Moissanite</span></a>' +
                  '<a role="menuitem" class="nav-dropdown-item" href="/latest-designs"><span data-i18n="nav.latest">Latest Designs</span><span class="nav-dropdown-sub" data-i18n="nav.latest.sub">Signature Drops</span></a>' +
                  '<a role="menuitem" class="nav-dropdown-item" href="/grillz-gallery"><span data-i18n="nav.gallery">Gallery</span><span class="nav-dropdown-sub" data-i18n="nav.gallery.sub">Archive</span></a>' +
                '</div>' +
              '</div>' +
              '<a class="nav-link' + (isActivePath('/latest-designs') ? ' is-active' : '') + '" href="/latest-designs" data-i18n="nav.latest">Latest Designs</a>' +
              '<a class="nav-link' + (isActivePath('/about') ? ' is-active' : '') + '" href="/about" data-i18n="nav.about">Our Story</a>' +
            '</nav>' +
          '</div>' +
          '<a class="header-brand" href="/" aria-label="EGYGRILLZ Home">' +
            '<img class="logo-dark" src="/assets/optimized/logo_black-600.png" alt="EGYGRILLZ" width="46" height="28">' +
            '<img class="logo-light" src="/assets/optimized/logo_white-600.png" alt="EGYGRILLZ" width="46" height="28">' +
            '<span class="brand-wordmark">EGYGRILLZ</span>' +
          '</a>' +
          '<div class="header-right">' +
            '<nav class="nav-desktop" aria-label="Appointments">' +
              '<a class="nav-link' + (isActivePath('/booking') ? ' is-active' : '') + '" href="/booking" data-i18n="nav.booking">Book Fitting</a>' +
              '<a class="nav-link' + (isActivePath('/moulds') ? ' is-active' : '') + '" href="/moulds" data-i18n="nav.moulds">Mould Kits</a>' +
            '</nav>' +
            '<button type="button" class="header-icon-btn" data-open-search data-i18n-aria="nav.search" aria-label="Search pieces">' + ICONS.search + '</button>' +
            '<button type="button" class="header-icon-btn" data-open-saved data-i18n-aria="nav.saved" aria-label="Saved pieces">' +
              ICONS.heart + '<span class="badge-count" data-saved-badge hidden>0</span>' +
            '</button>' +
            '<select class="header-pill-select header-desktop-only" data-currency-select aria-label="Display currency">' +
              ['EGP', 'USD', 'AED', 'SAR', 'EUR'].map(function (c) {
                return '<option value="' + c + '"' + (c === cur ? ' selected' : '') + '>' + c + '</option>';
              }).join('') +
            '</select>' +
            '<button type="button" class="header-lang-btn header-desktop-only" data-toggle-lang data-i18n="lang.toggle">عربي</button>' +
          '</div>' +
        '</div>';

      if (isHero) {
        var onScroll = function () {
          headerEl.classList.toggle('is-scrolled', window.scrollY > 44);
        };
        window.addEventListener('scroll', onScroll, { passive: true });
        onScroll();
      }

      var dd = headerEl.querySelector('.nav-dropdown');
      var ddBtn = headerEl.querySelector('.nav-dropdown-btn');
      if (dd && ddBtn) {
        ddBtn.addEventListener('click', function () {
          var open = dd.classList.toggle('is-open');
          ddBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
        });
        document.addEventListener('click', function (e) {
          if (!dd.contains(e.target)) {
            dd.classList.remove('is-open');
            ddBtn.setAttribute('aria-expanded', 'false');
          }
        });
      }
    }

    if (footerEl) {
      footerEl.className = 'site-footer';
      footerEl.innerHTML =
        '<div class="container">' +
          '<div class="footer-grid">' +
            '<div>' +
              '<a href="/" class="footer-brand-row" aria-label="EGYGRILLZ Home">' +
                '<img src="/assets/optimized/logo_white-600.png" alt="EGYGRILLZ" width="49" height="30" loading="lazy">' +
                '<span class="brand-wordmark">EGYGRILLZ</span>' +
              '</a>' +
              '<p class="footer-tagline" data-i18n="footer.tagline"></p>' +
              '<div class="footer-socials">' +
                '<a class="social-btn" href="' + STUDIO.instagram + '" target="_blank" rel="noopener noreferrer" aria-label="Instagram">' + ICONS.instagram + '</a>' +
                '<a class="social-btn" href="' + STUDIO.tiktok + '" target="_blank" rel="noopener noreferrer" aria-label="TikTok">' + ICONS.tiktok + '</a>' +
                '<a class="social-btn" href="' + STUDIO.facebook + '" target="_blank" rel="noopener noreferrer" aria-label="Facebook">' + ICONS.facebook + '</a>' +
                '<a class="social-btn" href="' + STUDIO.whatsapp + '" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp">' + ICONS.whatsapp + '</a>' +
              '</div>' +
            '</div>' +
            '<div>' +
              '<h2 class="footer-heading" data-i18n="nav.collections">Collections</h2>' +
              '<ul class="footer-list">' +
                '<li><a href="/golds" data-i18n="nav.golds">Golds</a></li>' +
                '<li><a href="/silvers" data-i18n="nav.silvers">Silvers</a></li>' +
                '<li><a href="/diamonds" data-i18n="nav.diamonds">Diamonds</a></li>' +
                '<li><a href="/latest-designs" data-i18n="nav.latest">Latest Designs</a></li>' +
                '<li><a href="/grillz-gallery" data-i18n="nav.gallery">Gallery</a></li>' +
              '</ul>' +
            '</div>' +
            '<div>' +
              '<h2 class="footer-heading" data-i18n="nav.atelier">Atelier</h2>' +
              '<ul class="footer-list">' +
                '<li><a href="/booking" data-i18n="nav.booking">Book Fitting</a></li>' +
                '<li><a href="/moulds" data-i18n="nav.moulds">Mould Kits</a></li>' +
                '<li><a href="/about" data-i18n="nav.about">Our Story</a></li>' +
                '<li><a href="/shipping" data-i18n="nav.shipping">Care &amp; Shipping</a></li>' +
                '<li><a href="/contact" data-i18n="nav.contact">Contact</a></li>' +
              '</ul>' +
            '</div>' +
            '<div>' +
              '<h2 class="footer-heading" data-i18n="nav.visit">Visit Studio</h2>' +
              '<ul class="footer-list">' +
                '<li><a href="' + STUDIO.maps + '" target="_blank" rel="noopener noreferrer" class="footer-meta-line">' + ICONS.mapPin + '<span data-en="' + esc(STUDIO.addressEn) + '" data-ar="' + esc(STUDIO.addressAr) + '">' + esc(STUDIO.addressEn) + '</span></a></li>' +
                '<li><span class="footer-meta-line">' + ICONS.clock + '<span data-en="' + esc(STUDIO.hoursEn) + '" data-ar="' + esc(STUDIO.hoursAr) + '">' + esc(STUDIO.hoursEn) + '</span></span></li>' +
                '<li><a href="tel:' + STUDIO.phone + '" class="footer-meta-line">' + ICONS.phone + '<span dir="ltr">' + STUDIO.phoneDisplay + '</span></a></li>' +
                '<li><a href="mailto:' + STUDIO.email + '" class="footer-meta-line">' + ICONS.mail + '<span>' + STUDIO.email + '</span></a></li>' +
              '</ul>' +
            '</div>' +
          '</div>' +
          '<div class="footer-bottom">' +
            '<span>&copy; 2026 EGYGRILLZ. <span data-i18n="footer.rights">All rights reserved.</span></span>' +
            '<div class="footer-legal">' +
              '<a href="/terms" data-i18n="footer.terms">Terms &amp; Conditions</a>' +
              '<a href="/privacy" data-i18n="footer.privacy">Privacy Policy</a>' +
              '<span data-i18n="footer.crafted">Handcrafted in Cairo · Licensed Dental Clinic</span>' +
            '</div>' +
          '</div>' +
        '</div>';
    }

    // Backdrop + Mobile Drawer + Saved Drawer + Search Overlay + Floating WhatsApp
    var overlays = document.createElement('div');
    overlays.innerHTML =
      '<div class="drawer-backdrop" id="egygz-backdrop"></div>' +
      '<aside class="mobile-drawer" id="egygz-nav-drawer" aria-label="Navigation menu" aria-hidden="true">' +
        '<div class="drawer-head">' +
          '<span class="brand-wordmark" style="font-size:1.05rem;">EGYGRILLZ</span>' +
          '<button type="button" class="header-icon-btn" data-close-overlays aria-label="Close menu">' + ICONS.close + '</button>' +
        '</div>' +
        '<div class="drawer-body">' +
          '<div>' +
            '<div class="drawer-group-title" data-i18n="nav.collections">Collections</div>' +
            '<div class="drawer-links">' +
              '<a class="drawer-link" href="/golds"><span data-i18n="nav.golds">Golds</span>' + ICONS.arrowRight + '</a>' +
              '<a class="drawer-link" href="/silvers"><span data-i18n="nav.silvers">Silvers</span>' + ICONS.arrowRight + '</a>' +
              '<a class="drawer-link" href="/diamonds"><span data-i18n="nav.diamonds">Diamonds</span>' + ICONS.arrowRight + '</a>' +
              '<a class="drawer-link" href="/latest-designs"><span data-i18n="nav.latest">Latest Designs</span>' + ICONS.arrowRight + '</a>' +
              '<a class="drawer-link" href="/grillz-gallery"><span data-i18n="nav.gallery">Gallery</span>' + ICONS.arrowRight + '</a>' +
            '</div>' +
          '</div>' +
          '<div>' +
            '<div class="drawer-group-title" data-i18n="nav.atelier">Atelier</div>' +
            '<div class="drawer-links">' +
              '<a class="drawer-link" href="/booking"><span data-i18n="nav.booking">Book Fitting</span>' + ICONS.arrowRight + '</a>' +
              '<a class="drawer-link" href="/moulds"><span data-i18n="nav.moulds">Mould Kits</span>' + ICONS.arrowRight + '</a>' +
              '<a class="drawer-link" href="/about"><span data-i18n="nav.about">Our Story</span>' + ICONS.arrowRight + '</a>' +
              '<a class="drawer-link" href="/shipping"><span data-i18n="nav.shipping">Care &amp; Shipping</span>' + ICONS.arrowRight + '</a>' +
              '<a class="drawer-link" href="/contact"><span data-i18n="nav.contact">Contact</span>' + ICONS.arrowRight + '</a>' +
            '</div>' +
          '</div>' +
          '<div class="drawer-controls">' +
            '<select class="select" style="padding:10px 12px;font-size:12px;" data-currency-select aria-label="Currency">' +
              ['EGP', 'USD', 'AED', 'SAR', 'EUR'].map(function (c) {
                return '<option value="' + c + '"' + (c === cur ? ' selected' : '') + '>' + c + '</option>';
              }).join('') +
            '</select>' +
            '<button type="button" class="btn btn--outline btn--sm" data-toggle-lang data-i18n="lang.toggle">عربي</button>' +
          '</div>' +
        '</div>' +
        '<div class="drawer-foot">' +
          '<a class="btn btn--primary btn--block btn--sm" href="/booking" data-i18n="nav.booking">Book Fitting</a>' +
        '</div>' +
      '</aside>' +
      '<aside class="mobile-drawer saved-drawer" id="egygz-saved-drawer" aria-label="Saved pieces" aria-hidden="true">' +
        '<div class="drawer-head">' +
          '<span class="eyebrow" style="color:var(--ink);" data-i18n="saved.title">Saved Shortlist</span>' +
          '<button type="button" class="header-icon-btn" data-close-overlays aria-label="Close shortlist">' + ICONS.close + '</button>' +
        '</div>' +
        '<div class="drawer-body" id="egygz-saved-list"></div>' +
        '<div class="drawer-foot" id="egygz-saved-foot" style="flex-direction:column;align-items:stretch;" hidden>' +
          '<a class="btn btn--primary btn--sm btn--block" id="egygz-saved-book" href="/booking" data-i18n="saved.book">Book With Shortlist</a>' +
          '<a class="btn btn--outline btn--sm btn--block" id="egygz-saved-wa" href="' + STUDIO.whatsapp + '" target="_blank" rel="noopener noreferrer" data-i18n="saved.whatsapp">Send Shortlist on WhatsApp</a>' +
          '<button type="button" class="muted" id="egygz-saved-clear" style="font-size:11px;padding-top:4px;text-decoration:underline;" data-i18n="saved.clear">Clear All</button>' +
        '</div>' +
      '</aside>' +
      '<div class="search-overlay" id="egygz-search-overlay" role="dialog" aria-modal="true" aria-label="Search pieces" aria-hidden="true">' +
        '<div class="search-panel">' +
          '<div class="search-bar">' +
            ICONS.search +
            '<input type="search" id="egygz-search-input" class="search-input" autocomplete="off" data-i18n-placeholder="search.placeholder" placeholder="Search sets, metals, artists...">' +
            '<button type="button" class="header-icon-btn" data-close-overlays aria-label="Close search">' + ICONS.close + '</button>' +
          '</div>' +
          '<div class="search-results" id="egygz-search-results"></div>' +
        '</div>' +
      '</div>' +
      '<a class="wa-concierge" href="' + STUDIO.whatsapp + '?text=' + encodeURIComponent('Hi EGYGRILLZ! I would like to inquire about custom grillz.') + '" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp Concierge">' +
        ICONS.whatsapp + '<span data-i18n="wa.concierge">Concierge</span>' +
      '</a>';
    document.body.appendChild(overlays);

    // Wire events
    var backdrop = document.getElementById('egygz-backdrop');
    var navDrawer = document.getElementById('egygz-nav-drawer');
    var savedDrawer = document.getElementById('egygz-saved-drawer');
    var searchOverlay = document.getElementById('egygz-search-overlay');
    var searchInput = document.getElementById('egygz-search-input');

    function closeAll() {
      [navDrawer, savedDrawer, searchOverlay].forEach(function (el) {
        if (!el) return;
        el.classList.remove('is-open');
        el.setAttribute('aria-hidden', 'true');
      });
      if (backdrop) backdrop.classList.remove('is-open');
      document.body.classList.remove('no-scroll');
    }

    function openDrawer(el) {
      closeAll();
      if (!el) return;
      el.classList.add('is-open');
      el.setAttribute('aria-hidden', 'false');
      if (backdrop) backdrop.classList.add('is-open');
      document.body.classList.add('no-scroll');
    }

    function openSearch() {
      closeAll();
      searchOverlay.classList.add('is-open');
      searchOverlay.setAttribute('aria-hidden', 'false');
      document.body.classList.add('no-scroll');
      renderSearch('');
      setTimeout(function () { if (searchInput) searchInput.focus(); }, 60);
    }

    document.addEventListener('click', function (e) {
      var target = e.target.closest('[data-open-drawer],[data-open-saved],[data-open-search],[data-close-overlays],[data-toggle-lang]');
      if (!target) return;
      if (target.hasAttribute('data-open-drawer')) openDrawer(navDrawer);
      else if (target.hasAttribute('data-open-saved')) { renderSavedDrawer(); openDrawer(savedDrawer); }
      else if (target.hasAttribute('data-open-search')) openSearch();
      else if (target.hasAttribute('data-close-overlays')) closeAll();
      else if (target.hasAttribute('data-toggle-lang')) setLang(getLang() === 'ar' ? 'en' : 'ar');
    });

    if (backdrop) backdrop.addEventListener('click', closeAll);
    if (searchOverlay) {
      searchOverlay.addEventListener('click', function (e) {
        if (e.target === searchOverlay) closeAll();
      });
    }

    document.querySelectorAll('[data-currency-select]').forEach(function (sel) {
      sel.addEventListener('change', function () { setCurrency(sel.value); });
    });

    var clearBtn = document.getElementById('egygz-saved-clear');
    if (clearBtn) {
      clearBtn.addEventListener('click', function () { setSaved([]); });
    }

    if (searchInput) {
      searchInput.addEventListener('input', function () { renderSearch(searchInput.value); });
    }

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeAll();
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        openSearch();
      }
    });

    updateSavedBadges();
    applyLang(getLang());
  }

  var searchCatalogCache = null;
  function loadSearchCatalog() {
    if (searchCatalogCache) return Promise.resolve(searchCatalogCache);
    var p = (global.Catalog && typeof global.Catalog.load === 'function')
      ? global.Catalog.load()
      : fetch('/assets/images/catalog.json').then(function (r) { return r.ok ? r.json() : []; });
    return p.then(function (items) {
      searchCatalogCache = (items || []).filter(function (it) {
        if (!it || it.hidden) return false;
        var pages = (global.Catalog && global.Catalog.pagesOf) ? global.Catalog.pagesOf(it) : (it.page ? [it.page] : []);
        return pages.length > 0;
      });
      return searchCatalogCache;
    }).catch(function () { return []; });
  }

  function itemImagePair(item) {
    var imgs = Array.isArray(item.images) ? item.images : [];
    var first = imgs[0] || '';
    if (!first) return { thumb: '', full: '', orig: '' };
    var orig = (global.Catalog && global.Catalog.mediaPath)
      ? '/' + global.Catalog.mediaPath(item, first).replace(/^\/+/, '')
      : '/' + first.replace(/^\/+/, '');
    if (/^(https?:|data:)/i.test(first)) orig = first;
    var full = (global.Catalog && global.Catalog.webpUrl) ? global.Catalog.webpUrl(orig) : orig;
    var thumb = (global.Catalog && global.Catalog.thumbUrl) ? global.Catalog.thumbUrl(orig) : full;
    return { thumb: thumb, full: full, orig: orig };
  }

  function primaryPageOf(item) {
    if (global.Catalog && global.Catalog.pagesOf) {
      var ps = global.Catalog.pagesOf(item);
      if (ps.length) return ps[0];
    }
    return item.page || item.category || 'grillz-gallery';
  }

  function renderSearch(query) {
    var box = document.getElementById('egygz-search-results');
    if (!box) return;
    var q = String(query || '').trim().toLowerCase();
    loadSearchCatalog().then(function (items) {
      var list = q
        ? items.filter(function (it) {
            var hay = [it.name, it.category, it.page, it.description, it.material, it.price, (it.tags || []).join(' ')].join(' ').toLowerCase();
            return hay.indexOf(q) !== -1;
          })
        : items.slice(0, 8);

      if (!list.length) {
        box.innerHTML = '<div class="search-empty">' + esc(t('search.empty')) + '</div>';
        return;
      }
      box.innerHTML = list.slice(0, 16).map(function (it) {
        var pair = itemImagePair(it);
        var pg = primaryPageOf(it);
        var href = '/' + encodeURIComponent(pg) + '#design=' + encodeURIComponent(it.id || it.folder || it.name || '');
        var pInfo = formatCatalogPrice(it);
        return (
          '<a class="search-card" href="' + href + '">' +
            '<div class="search-card-media">' +
              (pair.thumb
                ? '<img src="' + esc(pair.thumb) + '" data-fallback="' + esc(pair.orig) + '" alt="' + esc(it.name || 'Custom grillz') + '" loading="lazy">'
                : '') +
            '</div>' +
            '<div class="search-card-meta">' +
              '<div class="search-card-cat">' + esc(pg.replace(/-/g, ' ')) + '</div>' +
              '<div class="search-card-name">' + esc(it.name || 'Untitled') + '</div>' +
              '<div class="search-card-cat" style="margin-top:3px;">' + esc(pInfo.text) + '</div>' +
            '</div>' +
          '</a>'
        );
      }).join('');
      bindImgFallbacks(box);
    });
  }

  function renderSavedDrawer() {
    var listEl = document.getElementById('egygz-saved-list');
    var footEl = document.getElementById('egygz-saved-foot');
    if (!listEl) return;
    var list = getSaved();
    if (!list.length) {
      listEl.innerHTML = '<p class="muted" style="font-size:0.9rem;line-height:1.7;">' + esc(t('saved.empty')) + '</p>';
      if (footEl) footEl.hidden = true;
      return;
    }
    listEl.innerHTML = '<div>' + list.map(function (it) {
      var href = '/' + encodeURIComponent(it.page || 'grillz-gallery') + '#design=' + encodeURIComponent(it.id);
      return (
        '<div class="saved-item">' +
          '<a href="' + href + '">' +
            (it.thumb ? '<img src="' + esc(it.thumb) + '" data-fallback="' + esc(it.fallback || '') + '" alt="' + esc(it.name) + '">' : '') +
          '</a>' +
          '<div>' +
            '<a href="' + href + '" class="serif" style="font-size:1.1rem;display:block;line-height:1.2;">' + esc(it.name) + '</a>' +
            '<span class="muted" style="font-size:10px;letter-spacing:0.14em;text-transform:uppercase;">' + esc((it.page || '').replace(/-/g, ' ')) + '</span>' +
          '</div>' +
          '<button type="button" class="header-icon-btn" data-remove-saved="' + esc(it.id) + '" aria-label="Remove">' + ICONS.trash + '</button>' +
        '</div>'
      );
    }).join('') + '</div>';
    bindImgFallbacks(listEl);

    listEl.querySelectorAll('[data-remove-saved]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var rid = btn.getAttribute('data-remove-saved');
        setSaved(getSaved().filter(function (x) { return x.id !== rid; }));
        window.dispatchEvent(new CustomEvent('egygz:savedchange'));
      });
    });

    var names = list.map(function (x) { return x.name; }).join(', ');
    var bookLink = document.getElementById('egygz-saved-book');
    var waLink = document.getElementById('egygz-saved-wa');
    if (bookLink) bookLink.href = '/booking?design=' + encodeURIComponent(names);
    if (waLink) {
      waLink.href = STUDIO.whatsapp + '?text=' + encodeURIComponent(
        'Hi EGYGRILLZ! Here is my saved custom grillz shortlist:\n- ' +
        list.map(function (x) { return x.name; }).join('\n- ')
      );
    }
    if (footEl) footEl.hidden = false;
  }

  function bindImgFallbacks(root) {
    (root || document).querySelectorAll('img[data-fallback]').forEach(function (img) {
      if (img.dataset.fbBound) return;
      img.dataset.fbBound = '1';
      img.addEventListener('error', function () {
        var fb = img.getAttribute('data-fallback');
        if (fb && img.src !== fb && !img.dataset.fbTried) {
          img.dataset.fbTried = '1';
          img.src = fb;
        }
      });
    });
  }

  /* ── Scroll Reveal Observer ───────────────────────────────────────────── */
  function initReveals() {
    var nodes = document.querySelectorAll('.reveal');
    if (!nodes.length) return;
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      nodes.forEach(function (n) { n.classList.add('is-in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (ent) {
        if (ent.isIntersecting) {
          ent.target.classList.add('is-in');
          io.unobserve(ent.target);
        }
      });
    }, { rootMargin: '0px 0px -40px 0px', threshold: 0.06 });
    nodes.forEach(function (n) { io.observe(n); });
  }

  /* ── Register PWA Service Worker ──────────────────────────────────────── */
  function registerSW() {
    if (!('serviceWorker' in navigator)) return;
    var host = location.hostname;
    if (location.protocol !== 'https:' && host !== 'localhost' && host !== '127.0.0.1') return;
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('/sw.js').catch(function () {});
    });
  }

  function init() {
    mountShell();
    initReveals();
    bindImgFallbacks(document);
    warmupBootstrap();
    registerSW();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  global.EGYUI = {
    studio: STUDIO,
    icons: ICONS,
    t: t,
    esc: esc,
    toast: toast,
    getLang: getLang,
    setLang: setLang,
    getCurrency: getCurrency,
    setCurrency: setCurrency,
    formatMoney: formatMoney,
    formatCatalogPrice: formatCatalogPrice,
    itemImagePair: itemImagePair,
    bindImgFallbacks: bindImgFallbacks,
    getSaved: getSaved,
    isSaved: isSaved,
    toggleSaved: toggleSaved,
    initReveals: initReveals,
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
