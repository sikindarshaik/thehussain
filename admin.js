/* ==========================================================================
   THE HUSSAIN — Visual Admin Studio Logic
   Live editor for every section, color, font, image, menu, package & layout.
   ========================================================================== */

(() => {
  'use strict';

  const STORAGE_KEY = 'thehussain_site_config_v1';

  const PRESETS = [
    {
      id: 'temple-green',
      name: 'Temple Green Heritage',
      colors: {
        green950: '#042516', green900: '#073822', green800: '#0d4f30',
        maroon950: '#3d060e', maroon800: '#720f1e', maroon700: '#8c1727',
        gold300: '#f2d57b', gold400: '#dfb348', gold500: '#c5932b',
        cream50: '#fffdf7', cream100: '#fbf5e7', cream200: '#f2e5c9',
        ink900: '#2b1d14', ink500: '#6f5c4a', whatsapp: '#188649'
      }
    },
    {
      id: 'maroon-velvet',
      name: 'Velvet Maroon & Gold',
      colors: {
        green950: '#1f0308', green900: '#360710', green800: '#520c1a',
        maroon950: '#26040a', maroon800: '#681222', maroon700: '#841b2e',
        gold300: '#f4de9a', gold400: '#e2be67', gold500: '#c89736',
        cream50: '#fdfbf7', cream100: '#f7f1e5', cream200: '#eee4d2',
        ink900: '#211210', ink500: '#6b534d', whatsapp: '#1e7f44'
      }
    },
    {
      id: 'ivory-emerald',
      name: 'Ivory & Emerald',
      colors: {
        green950: '#072a24', green900: '#0d4339', green800: '#145c4f',
        maroon950: '#2d1c10', maroon800: '#4a2f1b', maroon700: '#613f26',
        gold300: '#f0d899', gold400: '#d4af55', gold500: '#b38b2f',
        cream50: '#ffffff', cream100: '#f6f7f4', cream200: '#e8ece6',
        ink900: '#1b2421', ink500: '#55635e', whatsapp: '#16834a'
      }
    },
    {
      id: 'midnight-gold',
      name: 'Midnight Navy & Gold',
      colors: {
        green950: '#0b1426', green900: '#12213d', green800: '#1b3159',
        maroon950: '#230b14', maroon800: '#701a32', maroon700: '#8c2240',
        gold300: '#f5dc96', gold400: '#e0bc5c', gold500: '#c49a2f',
        cream50: '#ffffff', cream100: '#f4f6fa', cream200: '#e4e9f2',
        ink900: '#18202c', ink500: '#546072', whatsapp: '#178349'
      }
    },
    {
      id: 'saffron-burgundy',
      name: 'Saffron & Burgundy',
      colors: {
        green950: '#2e0b0e', green900: '#4f1218', green800: '#6b1a22',
        maroon950: '#451806', maroon800: '#9c3a0b', maroon700: '#bd4c12',
        gold300: '#fae09b', gold400: '#eab441', gold500: '#cc8f1d',
        cream50: '#fffdf8', cream100: '#fbf3e2', cream200: '#f3e1bd',
        ink900: '#2a1810', ink500: '#6b4e3e', whatsapp: '#178349'
      }
    }
  ];

  const ICON_OPTIONS = [
    ['i-tent', 'Tent / Shamiana'],
    ['i-cloche', 'Catering Cloche'],
    ['i-rings', 'Wedding Rings'],
    ['i-sparkles', 'Party Sparkles'],
    ['i-stage', 'Stage / Decor'],
    ['i-cal', 'Calendar'],
    ['i-users', 'Guests / Team'],
    ['i-star', 'Star Rating'],
    ['i-award', 'Experience Award'],
    ['i-pin', 'Location Pin'],
    ['i-shield', 'Hygiene Shield'],
    ['i-leaf', 'Tradition Leaf']
  ];

  const SECTION_LABELS = {
    hero: 'Hero Banner',
    ribbon: '5-Service Pill Ribbon',
    about: 'About Us',
    stats: 'Stats Band',
    services: 'Services Catalog',
    packages: 'Event Packages',
    muhurtham: 'Muhurtham Calendar',
    gallery: 'Event Gallery',
    contact: 'Promise & Contact Form',
    map: 'Service Areas & Map'
  };

  const BUILTIN_IMAGES = [
    'images/south-indian-mandap.webp',
    'images/banana-leaf-feast.webp',
    'images/shamiana-tent.webp',
    'images/catering-banquet.webp',
    'images/wedding-stage.webp',
    'images/party-gala.webp',
    'images/hospitality-line.webp',
    'images/signature-biryani.webp',
    'images/festive-desserts.webp'
  ];

  const clone = (obj) => JSON.parse(JSON.stringify(obj));
  const esc = (s) =>
    String(s ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  const loadInitialConfig = () => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch { /* fallback to default */ }
    return clone(window.HUSSAIN_SITE_DATA);
  };

  let config = loadInitialConfig();
  let activePane = 'brand';
  let isDirty = false;
  let lastBackupBeforeReset = null;

  const inspector = document.getElementById('inspector');
  const previewFrame = document.getElementById('previewFrame');
  const previewWrap = document.getElementById('previewWrap');
  const statusPill = document.getElementById('statusPill');
  const toastEl = document.getElementById('toast');
  let toastTimer;

  const toast = (msg) => {
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toastEl.hidden = true; }, 2900);
  };

  const setDirty = (dirty) => {
    isDirty = dirty;
    statusPill.textContent = dirty ? 'Unsaved changes' : 'Saved locally';
    statusPill.classList.toggle('is-dirty', dirty);
  };

  const pushPreview = () => {
    setDirty(true);
    try {
      previewFrame.contentWindow?.postMessage({ type: 'HUSSAIN_PREVIEW_CONFIG', config }, '*');
    } catch { /* ignore */ }
  };

  previewFrame.addEventListener('load', () => {
    try {
      previewFrame.contentWindow?.postMessage({ type: 'HUSSAIN_PREVIEW_CONFIG', config }, '*');
    } catch { /* ignore */ }
  });

  const saveLocal = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
      setDirty(false);
      toast('Saved! Your website preview and local site are updated.');
    } catch (err) {
      toast('Storage limit hit — use smaller images or Export site-data.js.');
      console.error(err);
    }
  };

  const compressImageFile = (file, maxW = 1024, quality = 0.78) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = reject;
      reader.onload = () => {
        const img = new Image();
        img.onerror = reject;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let w = img.width;
          let h = img.height;
          if (w > maxW) {
            h = Math.round(h * (maxW / w));
            w = maxW;
          }
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, w, h);
          const isPng = file.type === 'image/png';
          resolve(canvas.toDataURL(isPng ? 'image/webp' : 'image/jpeg', quality));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });

  const downloadFile = (filename, content, mime) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const exportSiteDataJs = () => {
    const payload = clone(config);
    payload._exported = true;
    const output = `/* Exported from The Hussain Admin Studio — Replace site-data.js in your website folder */\nwindow.HUSSAIN_SITE_DATA = ${JSON.stringify(payload, null, 2)};\n`;
    downloadFile('site-data.js', output, 'application/javascript');
    toast('Downloaded site-data.js! Replace it in your folder to publish globally.');
  };

  // Helper get/set by dot path
  const getPath = (obj, path) => path.split('.').reduce((a, k) => (a ? a[k] : undefined), obj);
  const setPath = (obj, path, val) => {
    const keys = path.split('.');
    const last = keys.pop();
    let cur = obj;
    for (const k of keys) {
      if (cur[k] === undefined) cur[k] = {};
      cur = cur[k];
    }
    cur[last] = val;
  };

  const fieldText = (label, path, type = 'text') => `
    <div class="field">
      <label>${esc(label)}</label>
      <input type="${type}" data-bind="${esc(path)}" value="${esc(getPath(config, path) ?? '')}">
    </div>`;

  const fieldArea = (label, path) => `
    <div class="field">
      <label>${esc(label)}</label>
      <textarea data-bind="${esc(path)}">${esc(getPath(config, path) ?? '')}</textarea>
    </div>`;

  const fieldImage = (label, path) => {
    const val = getPath(config, path) || '';
    return `
      <div class="field">
        <label>${esc(label)}</label>
        <div class="img-control">
          <img src="${esc(val)}" alt="" data-img-preview="${esc(path)}">
          <div>
            <input type="text" data-bind="${esc(path)}" value="${esc(val)}" placeholder="Image path or URL">
            <div class="img-control__btns">
              <label class="file-label">Upload Photo<input type="file" accept="image/*" data-upload-path="${esc(path)}"></label>
              <select data-pick-path="${esc(path)}" style="padding:0.2rem 0.4rem;font-size:0.72rem;border-radius:6px;border:1px solid #cbd4ce;">
                <option value="">Library…</option>
                ${BUILTIN_IMAGES.map((img) => `<option value="${img}">${img.replace('images/', '')}</option>`).join('')}
              </select>
            </div>
          </div>
        </div>
      </div>`;
  };

  const moveItem = (arr, index, dir) => {
    const target = index + dir;
    if (target < 0 || target >= arr.length) return;
    [arr[index], arr[target]] = [arr[target], arr[index]];
  };

  /* ------------------------------------------------------------------------
     Pane Renderers
     ------------------------------------------------------------------------ */
  const panes = {
    brand: () => `
      <div class="inspector-head"><h2>Brand &amp; Header</h2><p>Edit business name, tagline, logo, announcement bar, and proprietor contact details.</p></div>
      <div class="card">
        <div class="card__head"><h3 class="card__title">Identity</h3></div>
        <div class="field-row">
          ${fieldText('Prefix', 'brand.prefix')}
          ${fieldText('Brand Name', 'brand.name')}
        </div>
        ${fieldText('Tagline', 'brand.tagline')}
        ${fieldImage('Header & Footer Logo', 'brand.logoUrl')}
        ${fieldImage('Favicon Icon', 'brand.faviconUrl')}
      </div>
      <div class="card">
        <div class="card__head"><h3 class="card__title">Top Bar &amp; Location</h3></div>
        ${fieldText('Location Text', 'brand.locationShort')}
        ${fieldText('Announcement Message', 'brand.announcement')}
      </div>
      <div class="card">
        <div class="card__head"><h3 class="card__title">Proprietors &amp; WhatsApp</h3></div>
        <div class="field-row">
          ${fieldText('Partner 1 Name', 'brand.owner1Name')}
          ${fieldText('Display Phone 1', 'brand.owner1Phone', 'tel')}
        </div>
        ${fieldText('WhatsApp Digits 1 (with 91)', 'brand.owner1Digits')}
        <div class="field-row">
          ${fieldText('Partner 2 Name', 'brand.owner2Name')}
          ${fieldText('Display Phone 2', 'brand.owner2Phone', 'tel')}
        </div>
        ${fieldText('WhatsApp Digits 2 (with 91)', 'brand.owner2Digits')}
        ${fieldText('Business Email (optional)', 'brand.email', 'email')}
        ${fieldArea('Default WhatsApp Greeting', 'brand.whatsappGreeting')}
        <label class="toggle-row" style="margin-top:0.6rem;">
          <strong>Show Floating WhatsApp Button</strong>
          <input type="checkbox" class="switch" data-bind-bool="brand.showFloatingWhatsapp" ${config.brand.showFloatingWhatsapp !== false ? 'checked' : ''}>
        </label>
      </div>`,

    theme: () => `
      <div class="inspector-head"><h2>Theme &amp; Design System</h2><p>Switch color palettes, tweak every individual color, change fonts, corner roundness, spacing, or add custom CSS.</p></div>
      <div class="card">
        <div class="card__head"><h3 class="card__title">1-Click Theme Presets</h3></div>
        <div class="preset-grid">
          ${PRESETS.map((p) => `
            <button type="button" class="preset-btn ${config.theme.preset === p.id ? 'is-active' : ''}" data-preset="${p.id}">
              <span>${esc(p.name)}</span>
              <span class="swatches">
                <i style="background:${p.colors.green900}"></i>
                <i style="background:${p.colors.maroon800}"></i>
                <i style="background:${p.colors.gold400}"></i>
                <i style="background:${p.colors.cream100}"></i>
              </span>
            </button>`).join('')}
        </div>
      </div>
      <div class="card">
        <div class="card__head"><h3 class="card__title">Custom Colors</h3></div>
        <div class="color-grid">
          ${[
            ['green900', 'Primary Green / Dark'],
            ['green950', 'Deepest Green'],
            ['maroon800', 'Primary Maroon'],
            ['maroon950', 'Deepest Maroon'],
            ['gold400', 'Gold Border / Accent'],
            ['gold300', 'Light Gold Text'],
            ['cream100', 'Page Background'],
            ['cream50', 'Card Background'],
            ['ink900', 'Heading Ink'],
            ['ink500', 'Body Muted Ink'],
            ['whatsapp', 'WhatsApp Button']
          ].map(([key, label]) => `
            <label class="color-field">
              <input type="color" data-bind="theme.colors.${key}" value="${esc(config.theme.colors[key] || '#073822')}">
              <span>${esc(label)}</span>
            </label>`).join('')}
        </div>
      </div>
      <div class="card">
        <div class="card__head"><h3 class="card__title">Typography &amp; Feel</h3></div>
        <div class="field">
          <label>Font Pairing</label>
          <select data-bind="theme.fontPair">
            <option value="playfair-dm" ${config.theme.fontPair === 'playfair-dm' ? 'selected' : ''}>Playfair Display + DM Sans (Classic)</option>
            <option value="cinzel-jakarta" ${config.theme.fontPair === 'cinzel-jakarta' ? 'selected' : ''}>Cinzel + Plus Jakarta Sans (Regal)</option>
            <option value="cormorant-inter" ${config.theme.fontPair === 'cormorant-inter' ? 'selected' : ''}>Cormorant Garamond + Inter (Editorial)</option>
            <option value="lora-dm" ${config.theme.fontPair === 'lora-dm' ? 'selected' : ''}>Lora + DM Sans (Warm Heritage)</option>
          </select>
        </div>
        <div class="field">
          <label>Corner Roundness (${config.theme.radiusScale ?? 1}×)</label>
          <input type="range" min="0" max="1.8" step="0.1" data-bind="theme.radiusScale" value="${config.theme.radiusScale ?? 1}">
        </div>
        <div class="field">
          <label>Section Vertical Spacing (${config.theme.spacingScale ?? 1}×)</label>
          <input type="range" min="0.65" max="1.45" step="0.05" data-bind="theme.spacingScale" value="${config.theme.spacingScale ?? 1}">
        </div>
      </div>
      <div class="card">
        <div class="card__head"><h3 class="card__title">Advanced Custom CSS</h3></div>
        ${fieldArea('Optional CSS overrides', 'theme.customCss')}
      </div>`,

    layout: () => `
      <div class="inspector-head"><h2>Layout &amp; Section Order</h2><p>Show, hide, or rearrange sections on your homepage in real time.</p></div>
      <div class="card">
        <div class="card__head"><h3 class="card__title">Global Chrome</h3></div>
        <label class="toggle-row"><strong>Top Announcement Strip</strong><input type="checkbox" class="switch" data-bind-bool="layout.visible.topStrip" ${config.layout.visible.topStrip !== false ? 'checked' : ''}></label>
        <label class="toggle-row"><strong>Sample Menu CTA Bar</strong><input type="checkbox" class="switch" data-bind-bool="layout.visible.menuBar" ${config.layout.visible.menuBar !== false ? 'checked' : ''}></label>
        <label class="toggle-row"><strong>Footer</strong><input type="checkbox" class="switch" data-bind-bool="layout.visible.footer" ${config.layout.visible.footer !== false ? 'checked' : ''}></label>
      </div>
      <div class="card">
        <div class="card__head"><h3 class="card__title">Page Sections Order</h3></div>
        ${config.layout.order.map((key, i) => `
          <div class="toggle-row">
            <strong>${esc(SECTION_LABELS[key] || key)}</strong>
            <div class="card__tools">
              <input type="checkbox" class="switch" title="Show/Hide" data-bind-bool="layout.visible.${key}" ${config.layout.visible[key] !== false ? 'checked' : ''}>
              <button type="button" class="icon-btn" data-move-section="${i}" data-dir="-1" title="Move Up">↑</button>
              <button type="button" class="icon-btn" data-move-section="${i}" data-dir="1" title="Move Down">↓</button>
            </div>
          </div>`).join('')}
      </div>`,

    hero: () => `
      <div class="inspector-head"><h2>Hero Banner</h2><p>Customize the main headline, buttons, tagline, and full-width background photo.</p></div>
      <div class="card">
        ${fieldImage('Background Photo', 'hero.image')}
        ${fieldText('Top Eyebrow', 'hero.eyebrow')}
        <div class="field-row">
          ${fieldText('Kicker', 'hero.kicker')}
          ${fieldText('Main Headline', 'hero.title')}
        </div>
        ${fieldText('Subtitle Strip', 'hero.subtitle')}
        ${fieldArea('Lead Description', 'hero.copy')}
        <div class="field-row">
          ${fieldText('Primary Button', 'hero.primaryBtnText')}
          ${fieldText('Primary Link', 'hero.primaryBtnHref')}
        </div>
        <div class="field-row">
          ${fieldText('Secondary Button', 'hero.secondaryBtnText')}
          ${fieldText('Secondary Link', 'hero.secondaryBtnHref')}
        </div>
        ${fieldText('Occasions Foot Line', 'hero.footNote')}
      </div>`,

    services: () => `
      <div class="inspector-head"><h2>Services &amp; Ribbon</h2><p>Manage the 5-service green ribbon and detailed service cards below.</p></div>
      <div class="card">
        <div class="card__head"><h3 class="card__title">Section Header</h3></div>
        ${fieldText('Label', 'servicesSection.label')}
        <div class="field-row">
          ${fieldText('Heading', 'servicesSection.heading')}
          ${fieldText('Italic Highlight Word', 'servicesSection.highlight')}
        </div>
        ${fieldArea('Subtitle', 'servicesSection.subtitle')}
        ${fieldText('Card Link Label', 'servicesSection.ctaText')}
      </div>
      <div class="card">
        <div class="card__head"><h3 class="card__title">Sample Menu CTA Strip</h3></div>
        ${fieldText('Title', 'servicesSection.menuBarTitle')}
        ${fieldArea('Subtitle', 'servicesSection.menuBarSub')}
        ${fieldText('Button Label', 'servicesSection.menuBarBtn')}
      </div>
      ${config.services.map((s, i) => `
        <div class="card">
          <div class="card__head">
            <h3 class="card__title">Service ${i + 1}</h3>
            <div class="card__tools">
              <button type="button" class="icon-btn" data-arr="services" data-idx="${i}" data-dir="-1">↑</button>
              <button type="button" class="icon-btn" data-arr="services" data-idx="${i}" data-dir="1">↓</button>
              <button type="button" class="icon-btn icon-btn--del" data-del="services" data-idx="${i}">×</button>
            </div>
          </div>
          ${fieldText('Title', `services.${i}.title`)}
          ${fieldArea('Description', `services.${i}.description`)}
          <div class="field">
            <label>Ribbon Icon</label>
            <select data-bind="services.${i}.icon">
              ${ICON_OPTIONS.map(([val, lbl]) => `<option value="${val}" ${s.icon === val ? 'selected' : ''}>${lbl}</option>`).join('')}
            </select>
          </div>
          ${fieldImage('Card Photo', `services.${i}.image`)}
        </div>`).join('')}
      <button type="button" class="btn btn--green" style="width:100%" data-add="services">+ Add Service Card</button>`,

    about: () => `
      <div class="inspector-head"><h2>About Us</h2><p>Edit your brand story, featured banana-leaf photo, side images, and 3 highlight pillars.</p></div>
      <div class="card">
        ${fieldText('Label', 'about.label')}
        <div class="field-row">
          ${fieldText('Heading', 'about.heading')}
          ${fieldText('Italic Highlight', 'about.highlight')}
        </div>
        ${fieldArea('Story Paragraph', 'about.body')}
        ${fieldText('Photo Badge', 'about.badgeText')}
        ${fieldImage('Main Feature Photo', 'about.mainImage')}
        ${fieldImage('Side Photo Top', 'about.sideImage1')}
        ${fieldImage('Side Photo Bottom', 'about.sideImage2')}
      </div>
      <div class="card">
        <div class="card__head"><h3 class="card__title">Value Pillars</h3></div>
        ${config.about.values.map((v, i) => `
          <div class="field-row" style="margin-bottom:0.5rem;">
            <select data-bind="about.values.${i}.icon">
              ${ICON_OPTIONS.map(([val, lbl]) => `<option value="${val}" ${v.icon === val ? 'selected' : ''}>${lbl}</option>`).join('')}
            </select>
            <input type="text" data-bind="about.values.${i}.text" value="${esc(v.text)}">
          </div>`).join('')}
      </div>`,

    stats: () => `
      <div class="inspector-head"><h2>Stats Band</h2><p>Update milestone numbers, ratings, or location text in the maroon highlight strip.</p></div>
      ${config.stats.map((st, i) => `
        <div class="card">
          <div class="card__head">
            <h3 class="card__title">Stat ${i + 1}</h3>
            <div class="card__tools">
              <button type="button" class="icon-btn" data-arr="stats" data-idx="${i}" data-dir="-1">↑</button>
              <button type="button" class="icon-btn" data-arr="stats" data-idx="${i}" data-dir="1">↓</button>
              <button type="button" class="icon-btn icon-btn--del" data-del="stats" data-idx="${i}">×</button>
            </div>
          </div>
          <div class="field-row">
            ${fieldText('Value (e.g. 500+)', `stats.${i}.value`)}
            ${fieldText('Label', `stats.${i}.label`)}
          </div>
          <div class="field">
            <label>Icon</label>
            <select data-bind="stats.${i}.icon">
              ${ICON_OPTIONS.map(([val, lbl]) => `<option value="${val}" ${st.icon === val ? 'selected' : ''}>${lbl}</option>`).join('')}
            </select>
          </div>
        </div>`).join('')}
      <button type="button" class="btn btn--green" style="width:100%" data-add="stats">+ Add Stat Item</button>`,

    packages: () => `
      <div class="inspector-head"><h2>Event Packages</h2><p>Customize package names, ribbons, featured highlight, pricing labels, and feature bullets (one per line).</p></div>
      <div class="card">
        ${fieldText('Section Label', 'packagesSection.label')}
        <div class="field-row">
          ${fieldText('Heading', 'packagesSection.heading')}
          ${fieldText('Italic Highlight', 'packagesSection.highlight')}
        </div>
        ${fieldArea('Subtitle', 'packagesSection.subtitle')}
        ${fieldText('Bottom Note', 'packagesSection.note')}
      </div>
      ${config.packages.map((p, i) => `
        <div class="card">
          <div class="card__head">
            <h3 class="card__title">${esc(p.name)}</h3>
            <div class="card__tools">
              <button type="button" class="icon-btn" data-arr="packages" data-idx="${i}" data-dir="-1">↑</button>
              <button type="button" class="icon-btn" data-arr="packages" data-idx="${i}" data-dir="1">↓</button>
              <button type="button" class="icon-btn icon-btn--del" data-del="packages" data-idx="${i}">×</button>
            </div>
          </div>
          <div class="field-row">
            ${fieldText('Package Name', `packages.${i}.name`)}
            ${fieldText('Price / Quote Label', `packages.${i}.priceLabel`)}
          </div>
          <div class="field-row">
            ${fieldText('Button Text', `packages.${i}.btnText`)}
            <div class="field">
              <label>Button Style</label>
              <select data-bind="packages.${i}.btnStyle">
                <option value="btn--green" ${p.btnStyle === 'btn--green' ? 'selected' : ''}>Green</option>
                <option value="btn--gold" ${p.btnStyle === 'btn--gold' ? 'selected' : ''}>Gold</option>
                <option value="btn--maroon" ${p.btnStyle === 'btn--maroon' ? 'selected' : ''}>Maroon</option>
              </select>
            </div>
          </div>
          <div class="field-row">
            ${fieldText('Ribbon Badge (optional)', `packages.${i}.ribbon`)}
            ${fieldText('Pre-select Event Type', `packages.${i}.eventType`)}
          </div>
          <label class="toggle-row" style="margin-bottom:0.7rem;">
            <strong>Featured Maroon Card</strong>
            <input type="checkbox" class="switch" data-bind-bool="packages.${i}.featured" ${p.featured ? 'checked' : ''}>
          </label>
          <div class="field">
            <label>Features (one item per line)</label>
            <textarea data-bind-lines="packages.${i}.features">${esc((p.features || []).join('\n'))}</textarea>
          </div>
        </div>`).join('')}
      <button type="button" class="btn btn--green" style="width:100%" data-add="packages">+ Add Package</button>`,

    muhurtham: () => {
      if (!config.muhurtham) config.muhurtham = { bookedDates: [], customDates: [] };
      const booked = (config.muhurtham.bookedDates || []).join('\n');
      const custom = config.muhurtham.customDates || [];
      return `
        <div class="inspector-head"><h2>Muhurtham Calendar</h2><p>Mark booked dates so customers see availability live, or add custom muhurthams, timings &amp; local festivals.</p></div>
        <div class="card">
          <div class="card__head"><h3 class="card__title">Booked Dates (YYYY-MM-DD)</h3></div>
          <div class="field">
            <label>One date per line (e.g., 2027-05-15)</label>
            <textarea data-bind-lines="muhurtham.bookedDates" placeholder="2027-05-15&#10;2027-06-14">${esc(booked)}</textarea>
          </div>
          <div class="field-row" style="margin-top:0.5rem;">
            <input type="date" id="quickBookDate" min="1950-01-01" max="2100-12-31">
            <button type="button" class="btn btn--outline btn--sm" id="addBookedDateBtn">+ Mark Booked</button>
          </div>
        </div>
        ${custom.map((c, i) => `
          <div class="card">
            <div class="card__head">
              <h3 class="card__title">Custom Date ${i + 1}</h3>
              <button type="button" class="icon-btn icon-btn--del" data-del="customDates" data-idx="${i}">×</button>
            </div>
            <div class="field-row">
              <div class="field"><label>Date</label><input type="date" data-bind="muhurtham.customDates.${i}.date" value="${esc(c.date || '2027-05-01')}"></div>
              <div class="field"><label>Category</label>
                <select data-bind="muhurtham.customDates.${i}.type">
                  <option value="marriage" ${c.type === 'marriage' ? 'selected' : ''}>Marriage</option>
                  <option value="housewarming" ${c.type === 'housewarming' ? 'selected' : ''}>Gruhapravesam</option>
                  <option value="festival" ${c.type === 'festival' ? 'selected' : ''}>Festival</option>
                </select>
              </div>
            </div>
            <div class="field-row">
              <div class="field"><label>Title (EN)</label><input type="text" data-bind="muhurtham.customDates.${i}.title" value="${esc(c.title || '')}"></div>
              <div class="field"><label>Title (తెలుగు)</label><input type="text" data-bind="muhurtham.customDates.${i}.titleTe" value="${esc(c.titleTe || '')}"></div>
            </div>
            <div class="field"><label>Timing Note (optional)</label><input type="text" data-bind="muhurtham.customDates.${i}.time" value="${esc(c.time || '')}" placeholder="e.g., 08:30 AM – 10:15 AM"></div>
          </div>`).join('')}
        <button type="button" class="btn btn--green" style="width:100%" data-add="customDates">+ Add Custom Muhurtham / Festival</button>`;
    },

    menu: () => `
      <div class="inspector-head"><h2>Sample Menu Card</h2><p>Edit the printable/shareable Veg &amp; Non-Veg menu modal. Put one dish per line inside each category.</p></div>
      <div class="card">
        ${fieldText('Menu Sheet Title', 'menuCard.title')}
        ${fieldText('Menu Sheet Subtitle', 'menuCard.subtitle')}
      </div>
      ${config.menuCard.categories.map((cat, i) => `
        <div class="card">
          <div class="card__head">
            <h3 class="card__title">Category ${i + 1}</h3>
            <button type="button" class="icon-btn icon-btn--del" data-del="menuCats" data-idx="${i}">×</button>
          </div>
          ${fieldText('Category Title', `menuCard.categories.${i}.title`)}
          <div class="field">
            <label>Dishes (one per line)</label>
            <textarea data-bind-lines="menuCard.categories.${i}.items">${esc((cat.items || []).join('\n'))}</textarea>
          </div>
        </div>`).join('')}
      <button type="button" class="btn btn--green" style="width:100%" data-add="menuCats">+ Add Menu Category</button>`,

    gallery: () => `
      <div class="inspector-head"><h2>Event Gallery</h2><p>Upload real event photos from your computer or phone, reorder slides, or edit captions.</p></div>
      <div class="card">
        ${fieldText('Section Label', 'gallerySection.label')}
        <div class="field-row">
          ${fieldText('Heading', 'gallerySection.heading')}
          ${fieldText('Italic Highlight', 'gallerySection.highlight')}
        </div>
        ${fieldArea('Subtitle', 'gallerySection.subtitle')}
      </div>
      ${config.gallery.map((g, i) => `
        <div class="card">
          <div class="card__head">
            <h3 class="card__title">Photo ${i + 1}</h3>
            <div class="card__tools">
              <button type="button" class="icon-btn" data-arr="gallery" data-idx="${i}" data-dir="-1">↑</button>
              <button type="button" class="icon-btn" data-arr="gallery" data-idx="${i}" data-dir="1">↓</button>
              <button type="button" class="icon-btn icon-btn--del" data-del="gallery" data-idx="${i}">×</button>
            </div>
          </div>
          ${fieldImage('Image', `gallery.${i}.image`)}
          <div class="field-row">
            ${fieldText('Overlay Label', `gallery.${i}.label`)}
            ${fieldText('Lightbox Title', `gallery.${i}.title`)}
          </div>
        </div>`).join('')}
      <button type="button" class="btn btn--green" style="width:100%" data-add="gallery">+ Add Gallery Photo</button>`,

    contact: () => `
      <div class="inspector-head"><h2>Contact, Map &amp; Footer</h2><p>Edit promise text, enquiry form headings, Google Map pin, nearby towns, footer text, and social links.</p></div>
      <div class="card">
        <div class="card__head"><h3 class="card__title">Promise Card</h3></div>
        ${fieldText('Label', 'contact.promiseLabel')}
        <div class="field-row">
          ${fieldText('Heading', 'contact.promiseHeading')}
          ${fieldText('Italic Highlight', 'contact.promiseHighlight')}
        </div>
        ${fieldImage('Photo', 'contact.promiseImage')}
        ${fieldText('Subtitle under Names', 'contact.promiseSub')}
        ${fieldArea('Quote', 'contact.quote')}
        <div class="field">
          <label>Checklist Points (one per line)</label>
          <textarea data-bind-lines="contact.promisePoints">${esc((config.contact.promisePoints || []).join('\n'))}</textarea>
        </div>
      </div>
      <div class="card">
        <div class="card__head"><h3 class="card__title">Enquiry Form</h3></div>
        ${fieldText('Form Title', 'contact.formTitle')}
        ${fieldArea('Form Subtitle', 'contact.formSubtitle')}
      </div>
      <div class="card">
        <div class="card__head"><h3 class="card__title">Service Areas &amp; Map</h3></div>
        ${fieldText('Title', 'map.title')}
        ${fieldArea('Subtitle', 'map.subtitle')}
        ${fieldText('Google Maps Location Query', 'map.query')}
        ${fieldText('Map Button Text', 'map.buttonText')}
        <div class="field">
          <label>Towns / Areas (one per line)</label>
          <textarea data-bind-lines="map.areas">${esc((config.map.areas || []).join('\n'))}</textarea>
        </div>
      </div>
      <div class="card">
        <div class="card__head"><h3 class="card__title">Footer &amp; Social Links</h3></div>
        ${fieldArea('Footer About Text', 'footer.about')}
        ${fieldText('Copyright Line', 'footer.copyright')}
        ${fieldText('Instagram URL', 'footer.instagram', 'url')}
        ${fieldText('Facebook URL', 'footer.facebook', 'url')}
        ${fieldText('YouTube URL', 'footer.youtube', 'url')}
      </div>`,

    publish: () => `
      <div class="inspector-head"><h2>Publish, Backup &amp; Reset</h2><p>Understand how changes go live for every customer and back up your entire site configuration.</p></div>
      <div class="notice-box">
        <strong>Important:</strong> Clicking <strong>Save Changes</strong> saves edits inside <em>this browser</em> right away. To make changes live for <strong>every visitor on every phone</strong>, follow the 3 steps below:
        <ol class="steps-list">
          <li>Click <strong>Export site-data.js</strong> below.</li>
          <li>Replace <code>site-data.js</code> in your website folder.</li>
          <li>Re-upload the folder to Netlify / Cloudflare / Firebase.</li>
        </ol>
      </div>
      <div class="card">
        <div class="card__head"><h3 class="card__title">Publish &amp; Backups</h3></div>
        <div style="display:grid;gap:0.55rem;">
          <button type="button" class="btn btn--green" id="paneExportJs">Download site-data.js (Publish to Live Site)</button>
          <button type="button" class="btn btn--outline" id="paneExportJson">Download JSON Backup</button>
          <label class="btn btn--outline" style="position:relative;overflow:hidden;cursor:pointer;">
            Restore from JSON Backup
            <input type="file" id="paneImportJson" accept="application/json" style="position:absolute;inset:0;opacity:0;cursor:pointer;">
          </label>
        </div>
      </div>
      <div class="card">
        <div class="card__head"><h3 class="card__title">Danger Zone</h3></div>
        <p style="font-size:0.8rem;color:#5d6a62;margin:0 0 0.7rem;">Clears all saved browser edits and restores the original default website design.</p>
        <div style="display:flex;gap:0.5rem;">
          <button type="button" class="btn btn--danger" id="paneResetBtn" style="flex:1">Reset to Default</button>
          ${lastBackupBeforeReset ? `<button type="button" class="btn btn--outline" id="paneUndoResetBtn">Undo</button>` : ''}
        </div>
      </div>
      <div class="notice-box" style="background:#eef5f1;border-color:#b6d9c4;color:#0d4f30;">
        <strong>Want Live Cloud Admin Login?</strong> Right now this site is 100% free &amp; static with no database. If you later want username/password login so you can edit the site remotely from any phone without re-uploading, connect <strong>Firebase Auth + Firestore</strong>.
      </div>`
  };

  const renderPane = () => {
    const fn = panes[activePane] || panes.brand;
    inspector.innerHTML = fn();

    // Bind standard text/select/color/range/textarea
    inspector.querySelectorAll('[data-bind]').forEach((el) => {
      el.addEventListener('input', () => {
        const path = el.dataset.bind;
        setPath(config, path, el.type === 'range' ? Number(el.value) : el.value);
        if (el.dataset.bind.endsWith('.image') || el.dataset.bind.includes('Image') || el.dataset.bind.includes('logoUrl') || el.dataset.bind.includes('faviconUrl')) {
          const prev = inspector.querySelector(`[data-img-preview="${CSS.escape(path)}"]`);
          if (prev) prev.src = el.value;
        }
        pushPreview();
      });
    });

    // Bind booleans
    inspector.querySelectorAll('[data-bind-bool]').forEach((el) => {
      el.addEventListener('change', () => {
        setPath(config, el.dataset.bindBool, el.checked);
        pushPreview();
      });
    });

    // Bind line-separated arrays
    inspector.querySelectorAll('[data-bind-lines]').forEach((el) => {
      el.addEventListener('input', () => {
        const list = el.value.split('\n').map((l) => l.trim()).filter(Boolean);
        setPath(config, el.dataset.bindLines, list);
        pushPreview();
      });
    });

    // Image file upload with compression
    inspector.querySelectorAll('[data-upload-path]').forEach((el) => {
      el.addEventListener('change', async () => {
        const file = el.files?.[0];
        if (!file) return;
        try {
          const dataUrl = await compressImageFile(file, 960, 0.78);
          setPath(config, el.dataset.uploadPath, dataUrl);
          renderPane();
          pushPreview();
          toast('Image uploaded & optimized! Click Save Changes to keep it.');
        } catch {
          toast('Could not read that image file.');
        }
      });
    });

    // Built-in image library dropdown
    inspector.querySelectorAll('[data-pick-path]').forEach((el) => {
      el.addEventListener('change', () => {
        if (!el.value) return;
        setPath(config, el.dataset.pickPath, el.value);
        renderPane();
        pushPreview();
      });
    });

    // Theme presets
    inspector.querySelectorAll('[data-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const found = PRESETS.find((p) => p.id === btn.dataset.preset);
        if (!found) return;
        config.theme.preset = found.id;
        config.theme.colors = clone(found.colors);
        renderPane();
        pushPreview();
        toast(`Applied "${found.name}" theme palette!`);
      });
    });

    // Move layout sections
    inspector.querySelectorAll('[data-move-section]').forEach((btn) => {
      btn.addEventListener('click', () => {
        moveItem(config.layout.order, Number(btn.dataset.moveSection), Number(btn.dataset.dir));
        renderPane();
        pushPreview();
      });
    });

    // Move array items
    inspector.querySelectorAll('[data-arr]').forEach((btn) => {
      btn.addEventListener('click', () => {
        moveItem(config[btn.dataset.arr], Number(btn.dataset.idx), Number(btn.dataset.dir));
        renderPane();
        pushPreview();
      });
    });

    // Delete array items
    inspector.querySelectorAll('[data-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.del;
        const idx = Number(btn.dataset.idx);
        if (key === 'menuCats') config.menuCard.categories.splice(idx, 1);
        else if (key === 'customDates') config.muhurtham.customDates.splice(idx, 1);
        else config[key].splice(idx, 1);
        renderPane();
        pushPreview();
      });
    });

    // Add array items
    inspector.querySelectorAll('[data-add]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.add;
        if (key === 'services') config.services.push({ icon: 'i-sparkles', title: 'New Service', description: 'Describe this service clearly.', image: 'images/wedding-stage.webp' });
        else if (key === 'stats') config.stats.push({ icon: 'i-star', value: '100%', label: 'Satisfaction' });
        else if (key === 'packages') config.packages.push({ name: 'Custom Package', priceLabel: 'Custom Quote', btnText: 'Request Quote', btnStyle: 'btn--green', eventType: 'Wedding', featured: false, ribbon: '', features: ['Feature 1', 'Feature 2'] });
        else if (key === 'menuCats') config.menuCard.categories.push({ title: 'New Category', items: ['Dish 1', 'Dish 2'] });
        else if (key === 'gallery') config.gallery.push({ title: 'New Event Photo', label: 'New Event', image: 'images/party-gala.webp', alt: 'Event showcase photo' });
        else if (key === 'customDates') {
          if (!config.muhurtham) config.muhurtham = { bookedDates: [], customDates: [] };
          config.muhurtham.customDates.push({ date: '2027-05-10', type: 'marriage', title: 'Special Muhurtham', titleTe: 'ప్రత్యేక ముహూర్తం', time: '' });
        }
        renderPane();
        pushPreview();
      });
    });

    // Quick-mark booked date button
    document.getElementById('addBookedDateBtn')?.addEventListener('click', () => {
      const val = document.getElementById('quickBookDate')?.value;
      if (!val) return;
      if (!config.muhurtham) config.muhurtham = { bookedDates: [], customDates: [] };
      if (!config.muhurtham.bookedDates.includes(val)) {
        config.muhurtham.bookedDates.push(val);
        config.muhurtham.bookedDates.sort();
      }
      renderPane();
      pushPreview();
      toast(`Marked ${val} as Booked on the calendar!`);
    });

    // Publish / Backup / Restore / Reset actions
    document.getElementById('paneExportJs')?.addEventListener('click', exportSiteDataJs);
    document.getElementById('paneExportJson')?.addEventListener('click', () => {
      downloadFile('the-hussain-backup.json', JSON.stringify(config, null, 2), 'application/json');
      toast('Backup JSON downloaded.');
    });
    document.getElementById('paneImportJson')?.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(reader.result);
          if (!parsed.brand || !parsed.theme) throw new Error('Invalid');
          config = parsed;
          renderPane();
          pushPreview();
          saveLocal();
          toast('Backup restored successfully!');
        } catch {
          toast('Invalid JSON backup file.');
        }
      };
      reader.readAsText(file);
    });
    document.getElementById('paneResetBtn')?.addEventListener('click', () => {
      if (!confirm('Reset the website back to its original default content and theme?')) return;
      lastBackupBeforeReset = clone(config);
      localStorage.removeItem(STORAGE_KEY);
      config = clone(window.HUSSAIN_SITE_DATA);
      delete config._exported;
      renderPane();
      pushPreview();
      setDirty(false);
      toast('Reset to default. You can click Undo if needed.');
    });
    document.getElementById('paneUndoResetBtn')?.addEventListener('click', () => {
      if (!lastBackupBeforeReset) return;
      config = lastBackupBeforeReset;
      lastBackupBeforeReset = null;
      renderPane();
      pushPreview();
      saveLocal();
    });
  };

  // Rail Navigation
  document.querySelectorAll('.rail-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      activePane = btn.dataset.pane;
      document.querySelectorAll('.rail-btn').forEach((b) => b.setAttribute('aria-selected', String(b === btn)));
      renderPane();
    });
  });

  // Viewport Preview Switcher
  document.querySelectorAll('.vp-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const vp = btn.dataset.vp;
      document.querySelectorAll('.vp-btn').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      previewWrap.classList.toggle('is-tablet', vp === 'tablet');
      previewWrap.classList.toggle('is-mobile', vp === 'mobile');
    });
  });

  // Top bar buttons
  document.getElementById('saveBtn')?.addEventListener('click', saveLocal);
  document.getElementById('exportJsBtn')?.addEventListener('click', exportSiteDataJs);

  renderPane();
})();
