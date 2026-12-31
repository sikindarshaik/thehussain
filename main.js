/* ==========================================================================
   THE HUSSAIN — Design 2 (South Indian Temple-Green Heritage Edition)
   Drawer, Carousel, Lightbox, Printable Menu, Telugu Toggle & WhatsApp
   ========================================================================== */

(() => {
  'use strict';

  const WA_SUBHANI = '919642425999';
  const WA_SHANNU = '919052597777';

  // Light-dismiss fallback for <dialog closedby="any">
  document.querySelectorAll('dialog').forEach((dialog) => {
    if ('closedBy' in HTMLDialogElement.prototype) return;
    dialog.addEventListener('click', (event) => {
      if (event.target !== dialog) return;
      const r = dialog.getBoundingClientRect();
      const inside = r.top <= event.clientY && event.clientY <= r.top + r.height && r.left <= event.clientX && event.clientX <= r.left + r.width;
      if (!inside) dialog.close();
    });
  });

  // Mobile drawer
  const drawer = document.getElementById('mobileDrawer');
  const openBtn = document.getElementById('menuToggle');
  const closeBtn = document.getElementById('drawerClose');
  openBtn?.addEventListener('click', () => drawer?.showModal());
  closeBtn?.addEventListener('click', () => drawer?.close());
  drawer?.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => drawer.close()));

  // Printable Sample Menu Modal
  const menuDialog = document.getElementById('menuDialog');
  document.getElementById('openMenuBtn')?.addEventListener('click', () => menuDialog?.showModal());
  document.getElementById('closeMenuBtn')?.addEventListener('click', () => menuDialog?.close());
  document.getElementById('printMenuBtn')?.addEventListener('click', () => window.print());
  document.getElementById('shareMenuBtn')?.addEventListener('click', () => {
    const text = [
      'Namaskaram! Sample Menu from *The Hussain — Premium Food, Catering & Event Management* (Mudinepalli, AP)',
      '',
      '*Veg Specials:* Andhra Pappu, Gutti Vankaya, Baghara Baingan, Paneer Butter Masala, Veg Dum Biryani, Pulihora, Sambar, Rasam',
      '*Non-Veg Specials:* Hyderabadi Mutton Dum Biryani, Andhra Chicken Dum Biryani, Natu Kodi Pulav, Gongura Mutton, Apollo Fish',
      '*Live & Desserts:* Dosa/Tiffin Bar, Tandoor Grill, Chaat Counter, Double Ka Meetha, Gulab Jamun, Badam Kheer',
      '',
      'Call Subhani: 96424 25999 | Shannu: 90525 97777'
    ].join('\n');
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  });

  // Gallery carousel navigation
  const carousel = document.getElementById('galleryCarousel');
  const prevBtn = document.getElementById('galleryPrev');
  const nextBtn = document.getElementById('galleryNext');
  if (carousel && prevBtn && nextBtn) {
    const step = () => Math.max(260, Math.round(carousel.clientWidth * 0.72));
    prevBtn.addEventListener('click', () => carousel.scrollBy({ left: -step(), behavior: 'smooth' }));
    nextBtn.addEventListener('click', () => carousel.scrollBy({ left: step(), behavior: 'smooth' }));
  }

  // Lightbox preview
  const lightbox = document.getElementById('galleryLightbox');
  const lbImg = document.getElementById('lightboxImg');
  const lbTitle = document.getElementById('lightboxTitle');
  document.querySelectorAll('.gallery-tile').forEach((tile) => {
    tile.addEventListener('click', () => {
      if (!lightbox || !lbImg) return;
      const img = tile.querySelector('img');
      lbImg.src = img.src;
      lbImg.alt = img.alt;
      lbTitle.textContent = tile.dataset.title || '';
      lightbox.showModal();
    });
  });
  document.getElementById('lightboxClose')?.addEventListener('click', () => lightbox?.close());

  // Package / Service quick pre-fill
  const msgField = document.getElementById('d2Message');
  const eventSelect = document.getElementById('d2Event');
  document.querySelectorAll('[data-pkg]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (msgField) msgField.value = `Interested in the ${btn.dataset.pkg}. Please share custom menu options and pricing.`;
      if (eventSelect && btn.dataset.event) eventSelect.value = btn.dataset.event;
      document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => document.getElementById('d2Name')?.focus({ preventScroll: true }), 450);
    });
  });

  // WhatsApp enquiry submission
  const form = document.getElementById('d2Form');
  const statusEl = document.getElementById('d2Status');

  const sendWhatsApp = (targetNumber, contactLabel) => {
    if (!form?.reportValidity()) return;
    const name = document.getElementById('d2Name').value.trim();
    const phone = document.getElementById('d2Phone').value.trim();
    const ev = document.getElementById('d2Event').value;
    const dt = document.getElementById('d2Date').value;
    const guests = document.getElementById('d2Guests').value.trim();
    const msg = document.getElementById('d2Message').value.trim();

    const text = [
      'Namaskaram! Enquiry for *The Hussain — Premium Food, Catering & Event Management*',
      '',
      `*Name:* ${name}`,
      `*Phone:* ${phone}`,
      `*Event Type:* ${ev}`,
      dt ? `*Event Date:* ${dt}` : null,
      guests ? `*Expected Guests:* ${guests}` : null,
      msg ? `*Details:* ${msg}` : null,
      '',
      'Please share availability and quote. Thank you!'
    ].filter((l) => l !== null).join('\n');

    window.open(`https://wa.me/${targetNumber}?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
    if (statusEl) {
      statusEl.textContent = `WhatsApp opened for ${contactLabel}. Press Send in WhatsApp to complete your enquiry.`;
      statusEl.hidden = false;
    }
  };

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const b = window.HUSSAIN_ACTIVE_CONFIG?.brand || {};
    const num = b.owner1Digits || WA_SUBHANI;
    const label = `${b.owner1Name || 'Subhani'} (${b.owner1Phone || '96424 25999'})`;
    sendWhatsApp(num, label);
  });

  document.getElementById('d2ShannuBtn')?.addEventListener('click', () => {
    const b = window.HUSSAIN_ACTIVE_CONFIG?.brand || {};
    const num = b.owner2Digits || WA_SHANNU;
    const label = `${b.owner2Name || 'Shannu'} (${b.owner2Phone || '90525 97777'})`;
    sendWhatsApp(num, label);
  });

  // English <-> Telugu Language Toggle
  const translations = {
    en: {
      nav_home: 'Home',
      nav_about: 'About Us',
      nav_services: 'Services',
      nav_packages: 'Packages',
      nav_gallery: 'Gallery',
      nav_contact: 'Contact',
      hero_eyebrow: 'Welcome To',
      hero_copy: 'Authentic Andhra & South Indian catering and complete event arrangements with warmth, taste, and tradition — proudly rooted in Mudinepalli.',
      hero_cta1: 'Book Your Event',
      hero_cta2: 'Explore Services',
      hero_foot: 'Weddings · Receptions · Family Functions · Celebrations',
      about_label: 'About Us',
      about_title: 'Your Trusted Partner for <em>Memorable Events</em>',
      about_p: 'The Hussain brings together delicious Andhra, South Indian & Hyderabadi catering, traditional hospitality, and complete event arrangements for weddings, parties, and family occasions across Andhra Pradesh.',
      val_1: 'Authentic South Indian Food',
      val_2: 'Experienced Team',
      val_3: 'Hygienic & Quality Service',
      stat_1: 'Events Completed',
      stat_2: 'Guests Served',
      stat_3: 'Customer Rating',
      stat_4: 'Years of Experience',
      svc_label: 'Our Services',
      svc_title: 'Complete Event Solutions <em>Under One Roof</em>',
      svc_sub: 'From traditional family ceremonies to grand weddings, we coordinate every detail with care.',
      svc_1_t: 'Tents & Shamianas',
      svc_2_t: 'Catering Services',
      svc_3_t: 'Wedding Events',
      svc_4_t: 'Party Events',
      svc_5_t: 'Stage & Decoration',
      menu_bar_title: 'Explore Our Sample Veg & Non-Veg Menu Card',
      menu_bar_sub: 'Open a printable Andhra, South Indian & Hyderabadi menu sheet or share it on WhatsApp with family.',
      menu_bar_btn: 'View Sample Menu Card',
      pkg_label: 'Celebration Options',
      pkg_title: 'Our Event <em>Packages</em>',
      pkg_sub: 'Flexible starting points tailored to your guest count, venue, and preferred Andhra & South Indian menu.',
      gal_label: 'Event Gallery',
      gal_title: 'Glimpses of Our <em>Celebrations</em>',
      gal_sub: 'Scroll through our setups, stages, shamianas, and signature feasts. Click any photo to enlarge.',
      prom_label: 'Our Promise',
      prom_title: 'Warm Andhra <em>Hospitality</em>',
      form_title: 'Plan Your Event',
      form_sub: 'Tell us about your celebration and we’ll respond right away on WhatsApp.',
      lbl_name: 'Your Name *',
      lbl_phone: 'Phone Number *',
      lbl_event: 'Event Type *',
      lbl_date: 'Event Date',
      lbl_guests: 'Expected Guests',
      lbl_msg: 'Event Details / Menu Ideas',
      btn_subhani: 'Send Enquiry to Subhani (96424 25999)',
      btn_shannu: 'Send Enquiry to Shannu (90525 97777)',
      map_title: 'Serving Mudinepalli & Nearby Towns',
      map_sub: 'Based in Mudinepalli, Andhra Pradesh – 521325. Our team travels across nearby Krishna & Eluru districts for weddings and events.',
      map_btn: 'Open in Google Maps',
      wa_float: 'WhatsApp Enquiry'
    },
    te: {
      nav_home: 'హోమ్',
      nav_about: 'మా గురించి',
      nav_services: 'సేవలు',
      nav_packages: 'ప్యాకేజీలు',
      nav_gallery: 'గ్యాలరీ',
      nav_contact: 'సంప్రదించండి',
      hero_eyebrow: 'స్వాగతం',
      hero_copy: 'ముదినేపల్లి మరియు ఆంధ్రప్రదేశ్ అంతటా రుచికరమైన ఆంధ్ర & సౌత్ ఇండియన్ క్యాటరింగ్ మరియు సంపూర్ణ ఈవెంట్ ఏర్పాట్లు — సంప్రదాయం మరియు ఆప్యాయతతో.',
      hero_cta1: 'ఈవెంట్ బుక్ చేయండి',
      hero_cta2: 'సేవలు చూడండి',
      hero_foot: 'వివాహాలు · రిసెప్షన్లు · శుభకార్యాలు · వేడుకలు',
      about_label: 'మా గురించి',
      about_title: 'మధురమైన వేడుకలకు <em>మీ నమ్మకమైన తోడు</em>',
      about_p: 'ది హుస్సేన్ వివాహాలు, పార్టీలు మరియు కుటుంబ శుభకార్యాల కోసం రుచికరమైన ఆంధ్ర, సౌత్ ఇండియన్ & హైదరాబాదీ వంటకాలతో పాటు సంపూర్ణ ఈవెంట్ ఏర్పాట్లను అందిస్తుంది.',
      val_1: 'అసలైన సౌత్ ఇండియన్ రుచి',
      val_2: 'అనుభవజ్ఞులైన బృందం',
      val_3: 'శుభ్రమైన & నాణ్యమైన సేవ',
      stat_1: 'పూర్తయిన ఈవెంట్లు',
      stat_2: 'సేవ చేసిన అతిథులు',
      stat_3: 'కస్టమర్ రేటింగ్',
      stat_4: 'సంవత్సరాల అనుభవం',
      svc_label: 'మా సేవలు',
      svc_title: 'అన్ని ఈవెంట్ సేవలు <em>ఒకే చోట</em>',
      svc_sub: 'చిన్న కుటుంబ శుభకార్యాల నుండి ఘనమైన వివాహాల వరకు ప్రతి వివరాన్ని శ్రద్ధగా నిర్వహిస్తాము.',
      svc_1_t: 'టెంట్లు & షామియానాలు',
      svc_2_t: 'క్యాటరింగ్ సేవలు',
      svc_3_t: 'వివాహ వేడుకలు',
      svc_4_t: 'పార్టీ ఈవెంట్లు',
      svc_5_t: 'స్టేజ్ & డెకరేషన్',
      menu_bar_title: 'మా శాంపిల్ వెజ్ & నాన్-వెజ్ మెనూ కార్డ్ చూడండి',
      menu_bar_sub: 'ఆంధ్ర, సౌత్ ఇండియన్ & హైదరాబాదీ మెనూను ప్రింట్/PDF గా సేవ్ చేసుకోండి లేదా వాట్సాప్‌లో షేర్ చేయండి.',
      menu_bar_btn: 'శాంపిల్ మెనూ చూడండి',
      pkg_label: 'ప్యాకేజీ ఎంపికలు',
      pkg_title: 'మా ఈవెంట్ <em>ప్యాకేజీలు</em>',
      pkg_sub: 'మీ అతిథుల సంఖ్య, వేదిక మరియు ఇష్టమైన మెనూ ప్రకారం పూర్తిగా అనుకూలీకరించబడే ప్యాకేజీలు.',
      gal_label: 'ఈవెంట్ గ్యాలరీ',
      gal_title: 'మా వేడుకల <em>దృశ్యాలు</em>',
      gal_sub: 'మా మండపాలు, టెంట్లు, డెకరేషన్ మరియు వంటకాలను చూడండి. పెద్దగా చూడటానికి ఫోటోపై క్లిక్ చేయండి.',
      prom_label: 'మా హామీ',
      prom_title: 'ఆంధ్ర <em>ఆతిథ్యం & నాణ్యత</em>',
      form_title: 'మీ ఈవెంట్ ప్లాన్ చేయండి',
      form_sub: 'మీ వేడుక వివరాలను పంపండి — వాట్సాప్‌లో వెంటనే సమాధానం ఇస్తాము.',
      lbl_name: 'మీ పేరు *',
      lbl_phone: 'ఫోన్ నంబర్ *',
      lbl_event: 'ఈవెంట్ రకం *',
      lbl_date: 'వేడుక తేదీ',
      lbl_guests: 'అంచనా అతిథులు',
      lbl_msg: 'వేడుక వివరాలు / మెనూ సూచనలు',
      btn_subhani: 'సుభాని గారికి వాట్సాప్ చేయండి (96424 25999)',
      btn_shannu: 'షన్ను గారికి వాట్సాప్ చేయండి (90525 97777)',
      map_title: 'ముదినేపల్లి & పరిసర ప్రాంతాలలో సేవలు',
      map_sub: 'ముదినేపల్లి, ఆంధ్రప్రదేశ్ – 521325. కృష్ణా మరియు ఏలూరు జిల్లాల పరిసర పట్టణాలకు మా బృందం సేవలు అందిస్తుంది.',
      map_btn: 'గూగుల్ మ్యాప్స్‌లో చూడండి',
      wa_float: 'వాట్సాప్ ఎంక్వైరీ'
    }
  };

  const applyLanguage = (lang) => {
    const dict = translations[lang] || translations.en;
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.dataset.i18n;
      if (dict[key]) el.innerHTML = dict[key];
    });
    document.querySelectorAll('.lang-btn').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.lang === lang));
    });
    try {
      localStorage.setItem('hussain_d2_lang', lang);
    } catch { /* ignore storage restrictions */ }
  };

  document.querySelectorAll('.lang-btn').forEach((btn) => {
    btn.addEventListener('click', () => applyLanguage(btn.dataset.lang));
  });

  try {
    const savedLang = localStorage.getItem('hussain_d2_lang');
    if (savedLang === 'te') applyLanguage('te');
  } catch { /* ignore */ }

  const dateEl = document.getElementById('d2Date');
  if (dateEl) {
    const t = new Date();
    dateEl.min = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
  }

  const yearEl = document.getElementById('d2Year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
