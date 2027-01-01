/* ==========================================================================
   THE HUSSAIN — Live Site Config Hydrator
   Applies saved localStorage edits (or exported site-data.js) AND receives
   instant real-time preview messages from admin.html with zero page flicker.
   ========================================================================== */

(() => {
  'use strict';

  const STORAGE_KEY = 'thehussain_site_config_v1';

  const FONT_PAIRS = {
    'playfair-dm': {
      display: '"Playfair Display", "Noto Sans Telugu", Georgia, serif',
      sans: '"DM Sans", "Noto Sans Telugu", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      google: 'https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Noto+Sans+Telugu:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,600;0,700;0,800;1,600&display=swap'
    },
    'cinzel-jakarta': {
      display: '"Cinzel", "Noto Sans Telugu", Georgia, serif',
      sans: '"Plus Jakarta Sans", "Noto Sans Telugu", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      google: 'https://fonts.googleapis.com/css2?family=Cinzel:wght@500;600;700;800&family=Noto+Sans+Telugu:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap'
    },
    'cormorant-inter': {
      display: '"Cormorant Garamond", "Noto Sans Telugu", Georgia, serif',
      sans: '"Inter", "Noto Sans Telugu", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      google: 'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,600;0,700;1,600&family=Inter:wght@400;500;600;700&family=Noto+Sans+Telugu:wght@400;500;600;700&display=swap'
    },
    'lora-dm': {
      display: '"Lora", "Noto Sans Telugu", Georgia, serif',
      sans: '"DM Sans", "Noto Sans Telugu", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      google: 'https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Lora:ital,wght@0,600;0,700;1,600&family=Noto+Sans+Telugu:wght@400;500;600;700&display=swap'
    }
  };

  const esc = (str) =>
    String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  const safeHref = (url) => {
    const val = String(url ?? '').trim();
    if (!val) return '#';
    if (/^(https?:|mailto:|tel:|#|\/|images\/|data:image\/)/i.test(val)) return val;
    return '#';
  };

  const formatHighlightHeading = (full, highlight) => {
    const f = String(full ?? '');
    const h = String(highlight ?? '').trim();
    if (h && f.includes(h)) {
      const idx = f.indexOf(h);
      return `${esc(f.slice(0, idx))}<em>${esc(h)}</em>${esc(f.slice(idx + h.length))}`;
    }
    return esc(f);
  };

  const ensureFontLink = (url) => {
    let link = document.getElementById('dynamicThemeFont');
    if (!link) {
      link = document.createElement('link');
      link.id = 'dynamicThemeFont';
      link.rel = 'stylesheet';
      document.head.appendChild(link);
    }
    if (link.href !== url) link.href = url;
  };

  const ensureCustomCssTag = (cssText) => {
    let style = document.getElementById('adminCustomCss');
    if (!style) {
      style = document.createElement('style');
      style.id = 'adminCustomCss';
      document.head.appendChild(style);
    }
    style.textContent = String(cssText ?? '');
  };

  const applyTheme = (theme) => {
    if (!theme) return;
    const root = document.documentElement;
    const c = theme.colors || {};
    const map = {
      '--green-950': c.green950,
      '--green-900': c.green900,
      '--green-800': c.green800,
      '--maroon-950': c.maroon950,
      '--maroon-800': c.maroon800,
      '--maroon-700': c.maroon700,
      '--gold-300': c.gold300,
      '--gold-400': c.gold400,
      '--gold-500': c.gold500,
      '--cream-50': c.cream50,
      '--cream-100': c.cream100,
      '--cream-200': c.cream200,
      '--ink-900': c.ink900,
      '--ink-500': c.ink500,
      '--whatsapp': c.whatsapp
    };
    Object.entries(map).forEach(([varName, val]) => {
      if (val) root.style.setProperty(varName, val);
    });

    const pair = FONT_PAIRS[theme.fontPair] || FONT_PAIRS['playfair-dm'];
    root.style.setProperty('--font-display', pair.display);
    root.style.setProperty('--font-sans', pair.sans);
    ensureFontLink(pair.google);

    const rScale = Number(theme.radiusScale ?? 1);
    if (!Number.isNaN(rScale)) {
      root.style.setProperty('--radius-sm', `${Math.round(8 * rScale)}px`);
      root.style.setProperty('--radius-md', `${Math.round(14 * rScale)}px`);
      root.style.setProperty('--radius-lg', `${Math.round(20 * rScale)}px`);
    }

    const sScale = Number(theme.spacingScale ?? 1);
    if (!Number.isNaN(sScale)) {
      document.querySelectorAll('section.section').forEach((sec) => {
        if (sec.id !== 'contact') {
          sec.style.paddingBlock = `calc(clamp(3.8rem, 6.5vw, 5.5rem) * ${sScale})`;
        }
      });
    }

    ensureCustomCssTag(theme.customCss || '');
    window.HUSSAIN_RENDER_CALENDAR?.();
  };

  const applyConfig = (cfg) => {
    if (!cfg || typeof cfg !== 'object') return;
    window.HUSSAIN_ACTIVE_CONFIG = cfg;

    // If admin edited content while English is active, keep English DOM synced cleanly
    applyTheme(cfg.theme);

    // Brand & Header
    const b = cfg.brand || {};
    document.title = `${b.prefix || 'THE'} ${b.name || 'HUSSAIN'} — ${b.tagline || ''}`.trim();

    const fav = document.querySelector('link[rel="icon"]');
    if (fav && b.faviconUrl) fav.href = safeHref(b.faviconUrl);

    const topLoc = document.querySelector('.top-strip__loc');
    if (topLoc && b.locationShort) {
      topLoc.innerHTML = `<svg aria-hidden="true"><use href="#i-pin"/></svg> ${esc(b.locationShort)}`;
    }
    const topMsg = document.querySelector('.top-strip__msg');
    if (topMsg && b.announcement) {
      topMsg.innerHTML = esc(b.announcement).replace(/•/g, '<span>•</span>');
    }

    document.querySelectorAll('.brand__logo, .footer-brand img, .menu-sheet__brand img').forEach((img) => {
      const pic = img.closest('picture');
      if (pic && b.logoUrl) {
        const src = pic.querySelector('source');
        if (src) src.srcset = b.logoUrl;
      }
      if (b.logoUrl) img.src = b.logoUrl;
    });

    const bt = document.querySelector('.brand__the');
    if (bt && b.prefix !== undefined) bt.textContent = b.prefix;
    const bn = document.querySelector('.brand__name');
    if (bn && b.name) bn.textContent = b.name;
    const btag = document.querySelector('.brand__tag');
    if (btag && b.tagline) btag.textContent = b.tagline;

    const headerPhones = document.querySelector('.header-phones');
    if (headerPhones && b.owner1Digits && b.owner2Digits) {
      headerPhones.innerHTML = `
        <a href="tel:+${esc(b.owner1Digits)}"><svg aria-hidden="true"><use href="#i-phone"/></svg><span>${esc(b.owner1Phone)}<small>${esc(b.owner1Name)}</small></span></a>
        <i aria-hidden="true"></i>
        <a href="tel:+${esc(b.owner2Digits)}"><svg aria-hidden="true"><use href="#i-phone"/></svg><span>${esc(b.owner2Phone)}<small>${esc(b.owner2Name)}</small></span></a>
      `;
    }

    const waFloat = document.querySelector('.whatsapp-float');
    if (waFloat) {
      waFloat.href = `https://wa.me/${encodeURIComponent(b.owner1Digits || '919642425999')}?text=${encodeURIComponent(b.whatsappGreeting || '')}`;
      waFloat.hidden = b.showFloatingWhatsapp === false;
    }

    // Section visibility & ordering
    const main = document.querySelector('main');
    const secMap = {
      hero: document.getElementById('home'),
      ribbon: document.querySelector('.service-ribbon-wrap'),
      about: document.getElementById('about'),
      stats: document.querySelector('.stats-band'),
      services: document.getElementById('services'),
      packages: document.getElementById('packages'),
      gallery: document.getElementById('gallery'),
      contact: document.getElementById('contact'),
      map: document.querySelector('.map-section')
    };

    const vis = cfg.layout?.visible || {};
    const topStrip = document.querySelector('.top-strip');
    if (topStrip) topStrip.hidden = vis.topStrip === false;
    const footerEl = document.querySelector('.site-footer');
    if (footerEl) footerEl.hidden = vis.footer === false;

    if (main && Array.isArray(cfg.layout?.order)) {
      cfg.layout.order.forEach((key) => {
        const el = secMap[key];
        if (el) {
          el.hidden = vis[key] === false;
          main.appendChild(el);
        }
      });
    }

    // Hero
    const h = cfg.hero || {};
    const heroImg = document.querySelector('.hero__img');
    if (heroImg && h.image) {
      heroImg.src = h.image;
      heroImg.alt = h.imageAlt || '';
    }
    const setText = (sel, val) => {
      const el = document.querySelector(sel);
      if (el && val !== undefined) el.textContent = val;
    };
    setText('.hero__eyebrow', h.eyebrow);
    setText('.hero__kicker', h.kicker);
    setText('.hero h1', h.title);
    setText('.hero__sub', h.subtitle);
    setText('.hero__copy', h.copy);
    setText('.hero__foot', h.footNote);

    const heroBtns = document.querySelectorAll('.hero__actions a');
    if (heroBtns[0] && h.primaryBtnText) {
      heroBtns[0].href = safeHref(h.primaryBtnHref || '#contact');
      const sp = heroBtns[0].querySelector('span');
      if (sp) sp.textContent = h.primaryBtnText;
    }
    if (heroBtns[1] && h.secondaryBtnText) {
      heroBtns[1].href = safeHref(h.secondaryBtnHref || '#services');
      const sp = heroBtns[1].querySelector('span');
      if (sp) sp.textContent = h.secondaryBtnText;
    }

    // Services Ribbon & Catalog
    if (Array.isArray(cfg.services)) {
      const ribbon = document.querySelector('.service-ribbon');
      if (ribbon) {
        ribbon.innerHTML = cfg.services
          .map((s) => `<a href="#services" class="ribbon-item"><svg aria-hidden="true"><use href="#${esc(s.icon || 'i-sparkles')}"/></svg><span>${esc(s.title)}</span></a>`)
          .join('');
      }
      const grid = document.querySelector('.services-grid');
      if (grid) {
        const ctaLabel = cfg.servicesSection?.ctaText || 'Enquire now →';
        grid.innerHTML = cfg.services
          .map(
            (s) => `
            <article class="service-card">
              <img src="${esc(s.image)}" alt="${esc(s.title)}" class="service-card__img" width="1024" height="768" loading="lazy">
              <div class="service-card__body">
                <h3>${esc(s.title)}</h3>
                <p>${esc(s.description)}</p>
                <a href="#contact" class="service-card__link">${esc(ctaLabel)}</a>
              </div>
            </article>`
          )
          .join('');
      }
    }

    const ss = cfg.servicesSection || {};
    setText('#services .section-label', ss.label);
    const svcH2 = document.querySelector('#services .section-heading h2');
    if (svcH2 && ss.heading) svcH2.innerHTML = formatHighlightHeading(ss.heading, ss.highlight);
    setText('#services .section-heading p', ss.subtitle);
    const menuBar = document.querySelector('.menu-cta-bar');
    if (menuBar) {
      menuBar.hidden = vis.menuBar === false;
      setText('.menu-cta-bar strong', ss.menuBarTitle);
      setText('.menu-cta-bar span', ss.menuBarSub);
      const mbBtn = menuBar.querySelector('#openMenuBtn span');
      if (mbBtn && ss.menuBarBtn) mbBtn.textContent = ss.menuBarBtn;
    }

    // About Us
    const ab = cfg.about || {};
    setText('#about .section-label', ab.label);
    const abH2 = document.querySelector('#about h2');
    if (abH2 && ab.heading) abH2.innerHTML = formatHighlightHeading(ab.heading, ab.highlight);
    setText('#about .about-copy p', ab.body);
    const foodImg = document.querySelector('.about-food img');
    if (foodImg && ab.mainImage) foodImg.src = ab.mainImage;
    const foodBadge = document.querySelector('.about-food__badge');
    if (foodBadge && ab.badgeText) {
      foodBadge.innerHTML = `<svg width="15" height="15" aria-hidden="true"><use href="#i-leaf"/></svg> ${esc(ab.badgeText)}`;
    }
    const sideImgs = document.querySelectorAll('.about-side img');
    if (sideImgs[0] && ab.sideImage1) sideImgs[0].src = ab.sideImage1;
    if (sideImgs[1] && ab.sideImage2) sideImgs[1].src = ab.sideImage2;
    if (Array.isArray(ab.values)) {
      const av = document.querySelector('.about-values');
      if (av) {
        av.innerHTML = ab.values
          .map((v) => `<div><svg aria-hidden="true"><use href="#${esc(v.icon || 'i-shield')}"/></svg><span>${esc(v.text)}</span></div>`)
          .join('');
      }
    }

    // Stats Band
    if (Array.isArray(cfg.stats)) {
      const sg = document.querySelector('.stats-grid');
      if (sg) {
        sg.innerHTML = cfg.stats
          .map((st) => `<div class="stat-item"><svg aria-hidden="true"><use href="#${esc(st.icon || 'i-star')}"/></svg><div><strong>${esc(st.value)}</strong><span>${esc(st.label)}</span></div></div>`)
          .join('');
      }
    }

    // Packages
    const ps = cfg.packagesSection || {};
    setText('#packages .section-label', ps.label);
    const pkH2 = document.querySelector('#packages .section-heading h2');
    if (pkH2 && ps.heading) pkH2.innerHTML = formatHighlightHeading(ps.heading, ps.highlight);
    setText('#packages .section-heading p', ps.subtitle);
    setText('#packages .package-note', ps.note);

    if (Array.isArray(cfg.packages)) {
      const pg = document.querySelector('.packages-grid');
      if (pg) {
        pg.innerHTML = cfg.packages
          .map(
            (p) => `
            <article class="package-card${p.featured ? ' package-card--featured' : ''}">
              ${p.ribbon ? `<span class="package-ribbon">${esc(p.ribbon)}</span>` : ''}
              <span class="package-card__pill">${esc(p.name)}</span>
              <ul class="package-card__list">
                ${(p.features || []).map((f) => `<li><svg aria-hidden="true"><use href="#i-check"/></svg><span>${esc(f)}</span></li>`).join('')}
              </ul>
              <div class="package-card__price">${esc(p.priceLabel || 'Custom Quote')}</div>
              <button type="button" class="btn ${esc(p.btnStyle || (p.featured ? 'btn--gold' : 'btn--green'))} btn--full" data-pkg="${esc(p.name)}" data-event="${esc(p.eventType || 'Wedding')}">
                ${esc(p.btnText || 'Request Quote')}
              </button>
            </article>`
          )
          .join('');

        // Re-bind package quick pre-fill
        pg.querySelectorAll('[data-pkg]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const msgField = document.getElementById('d2Message');
            const eventSelect = document.getElementById('d2Event');
            if (msgField) msgField.value = `Interested in the ${btn.dataset.pkg}. Please share custom menu options and pricing.`;
            if (eventSelect && btn.dataset.event) eventSelect.value = btn.dataset.event;
            document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
            setTimeout(() => document.getElementById('d2Name')?.focus({ preventScroll: true }), 450);
          });
        });
      }
    }

    // Gallery
    const gs = cfg.gallerySection || {};
    setText('#gallery .section-label', gs.label);
    const glH2 = document.querySelector('#gallery .section-heading h2');
    if (glH2 && gs.heading) glH2.innerHTML = formatHighlightHeading(gs.heading, gs.highlight);
    setText('#gallery .section-heading p', gs.subtitle);

    if (Array.isArray(cfg.gallery)) {
      const gc = document.getElementById('galleryCarousel');
      if (gc) {
        gc.innerHTML = cfg.gallery
          .map(
            (g) => `
            <button type="button" class="gallery-tile" data-title="${esc(g.title)}">
              <img src="${esc(g.image)}" alt="${esc(g.alt || g.title)}" width="1024" height="768" loading="lazy">
              <span class="gallery-tile__label">${esc(g.label || g.title)}</span>
            </button>`
          )
          .join('');
        // Re-bind lightbox preview on dynamically rendered tiles
        const lightbox = document.getElementById('galleryLightbox');
        const lbImg = document.getElementById('lightboxImg');
        const lbTitle = document.getElementById('lightboxTitle');
        gc.querySelectorAll('.gallery-tile').forEach((tile) => {
          tile.addEventListener('click', () => {
            if (!lightbox || !lbImg) return;
            const img = tile.querySelector('img');
            lbImg.src = img.src;
            lbImg.alt = img.alt;
            lbTitle.textContent = tile.dataset.title || '';
            lightbox.showModal();
          });
        });
      }
    }

    // Sample Menu Card Modal
    const mc = cfg.menuCard || {};
    setText('#menuSheetTitle', mc.title);
    const mcSub = document.querySelector('.menu-sheet__brand span');
    if (mcSub && mc.subtitle) mcSub.textContent = mc.subtitle;
    if (Array.isArray(mc.categories)) {
      const mg = document.querySelector('.menu-sheet__grid');
      if (mg) {
        mg.innerHTML = mc.categories
          .map(
            (cat) => `
            <div class="menu-sheet__box">
              <h4>${esc(cat.title)}</h4>
              <ul>${(cat.items || []).map((item) => `<li>${esc(item)}</li>`).join('')}</ul>
            </div>`
          )
          .join('');
      }
    }
    const menuFootSpan = document.querySelector('.menu-sheet__foot > span');
    if (menuFootSpan && b.locationShort) {
      menuFootSpan.innerHTML = `${esc(b.locationShort)} · ${esc(b.owner1Name)}: <strong>${esc(b.owner1Phone)}</strong> · ${esc(b.owner2Name)}: <strong>${esc(b.owner2Phone)}</strong>`;
    }

    // Promise & Contact
    const ct = cfg.contact || {};
    setText('#contact .section-label', ct.promiseLabel);
    const ctH2 = document.querySelector('#contact h2');
    if (ctH2 && ct.promiseHeading) ctH2.innerHTML = formatHighlightHeading(ct.promiseHeading, ct.promiseHighlight);
    const prImg = document.querySelector('.promise-card__head img');
    if (prImg && ct.promiseImage) prImg.src = ct.promiseImage;
    const prNames = document.querySelector('.promise-card__head strong');
    if (prNames) prNames.textContent = `${b.owner1Name || 'Subhani'} & ${b.owner2Name || 'Shannu'}`;
    setText('.promise-card__head span', ct.promiseSub);
    setText('.promise-card__quote', ct.quote);
    if (Array.isArray(ct.promisePoints)) {
      const pl = document.querySelector('.promise-list');
      if (pl) {
        pl.innerHTML = ct.promisePoints
          .map((pt) => `<li><svg aria-hidden="true"><use href="#i-check"/></svg>${esc(pt)}</li>`)
          .join('');
      }
    }
    const ownerRow = document.querySelector('.owner-row');
    if (ownerRow && b.owner1Digits && b.owner2Digits) {
      ownerRow.innerHTML = `
        <a href="tel:+${esc(b.owner1Digits)}" class="owner-chip"><svg aria-hidden="true"><use href="#i-phone"/></svg><div><small>${esc(b.owner1Name)}</small><strong>${esc(b.owner1Phone)}</strong></div></a>
        <a href="tel:+${esc(b.owner2Digits)}" class="owner-chip"><svg aria-hidden="true"><use href="#i-phone"/></svg><div><small>${esc(b.owner2Name)}</small><strong>${esc(b.owner2Phone)}</strong></div></a>
      `;
    }
    setText('.enquiry-card h3', ct.formTitle);
    setText('.enquiry-card__sub', ct.formSubtitle);
    const btn1 = document.querySelector('#d2Form button[type="submit"] span');
    if (btn1) btn1.textContent = `Send Enquiry to ${b.owner1Name || 'Subhani'} (${b.owner1Phone || '96424 25999'})`;
    const btn2 = document.querySelector('#d2ShannuBtn span');
    if (btn2) btn2.textContent = `Send Enquiry to ${b.owner2Name || 'Shannu'} (${b.owner2Phone || '90525 97777'})`;

    // Map & Service Areas
    const mp = cfg.map || {};
    setText('.map-card__info h3', mp.title);
    setText('.map-card__info p', mp.subtitle);
    if (Array.isArray(mp.areas)) {
      const ap = document.querySelector('.area-pills');
      if (ap) ap.innerHTML = mp.areas.map((a) => `<span>${esc(a)}</span>`).join('');
    }
    if (mp.query) {
      const mapLink = document.querySelector('.map-card__info a');
      if (mapLink) {
        mapLink.href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mp.query)}`;
        const sp = mapLink.querySelector('span');
        if (sp && mp.buttonText) sp.textContent = mp.buttonText;
      }
      const iframe = document.querySelector('.map-card__frame iframe');
      const expectedSrc = `https://maps.google.com/maps?q=${encodeURIComponent(mp.query)}&t=&z=12&ie=UTF8&iwloc=&output=embed`;
      if (iframe && iframe.src !== expectedSrc) iframe.src = expectedSrc;
    }

    // Footer
    const ft = cfg.footer || {};
    const fName = document.querySelector('.footer-brand strong');
    if (fName) fName.textContent = `${b.prefix || 'THE'} ${b.name || 'HUSSAIN'}`.trim();
    const fTag = document.querySelector('.footer-brand span');
    if (fTag && b.tagline) fTag.textContent = b.tagline;
    const fAbout = document.querySelector('.footer-grid > div:first-child p');
    if (fAbout && ft.about !== undefined) fAbout.textContent = ft.about;

    const footerContactCol = document.querySelectorAll('.footer-col')[2]?.querySelector('.footer-links');
    if (footerContactCol) {
      const extras = [
        b.email ? `<li><a href="mailto:${esc(b.email)}">${esc(b.email)}</a></li>` : '',
        ft.instagram ? `<li><a href="${safeHref(ft.instagram)}" target="_blank" rel="noopener noreferrer">Instagram →</a></li>` : '',
        ft.facebook ? `<li><a href="${safeHref(ft.facebook)}" target="_blank" rel="noopener noreferrer">Facebook →</a></li>` : '',
        ft.youtube ? `<li><a href="${safeHref(ft.youtube)}" target="_blank" rel="noopener noreferrer">YouTube →</a></li>` : ''
      ].join('');
      footerContactCol.innerHTML = `
        <li><a href="tel:+${esc(b.owner1Digits)}">${esc(b.owner1Name)}: ${esc(b.owner1Phone)}</a></li>
        <li><a href="tel:+${esc(b.owner2Digits)}">${esc(b.owner2Name)}: ${esc(b.owner2Phone)}</a></li>
        <li>${esc(b.locationShort)}</li>
        <li><a href="https://wa.me/${esc(b.owner1Digits)}" target="_blank" rel="noopener noreferrer" style="color: var(--gold-300); text-decoration: underline;">Chat on WhatsApp →</a></li>
        ${extras}
      `;
    }

    const fb = document.querySelector('.footer-bottom > span');
    if (fb && ft.copyright) {
      fb.innerHTML = `© <span id="d2Year">${new Date().getFullYear()}</span> ${esc(ft.copyright)}`;
    }
  };

  // Load saved localStorage override if present, otherwise keep default static DOM / site-data.js
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      applyConfig(parsed);
    } else if (window.HUSSAIN_SITE_DATA) {
      // Apply theme/custom overrides from exported site-data.js seamlessly
      applyTheme(window.HUSSAIN_SITE_DATA.theme);
      // Only hydrate full DOM if user exported modified site-data.js
      if (window.HUSSAIN_SITE_DATA._exported) applyConfig(window.HUSSAIN_SITE_DATA);
    }
  } catch (err) {
    console.warn('Could not load saved site config:', err);
  }

  // Real-time live preview channel from admin.html iframe parent
  window.addEventListener('message', (event) => {
    if (event.data?.type === 'HUSSAIN_PREVIEW_CONFIG' && event.data.config) {
      applyConfig(event.data.config);
    }
  });
})();
