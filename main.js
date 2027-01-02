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
      nav_muhurtham: 'Muhurthams',
      nav_astrology: 'Astrology',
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
      cal_label: 'Telugu Panchangam',
      cal_strip: 'Telugu Panchangam <span>•</span> Wedding & Gruhapravesam Muhurthams <span>•</span> Auto-Updated Every Year',
      cal_title: 'Auspicious <em>Muhurtham</em> Calendar',
      cal_sub: 'Explore marriage muhurthams, gruhapravesam dates & Andhra festivals for any year — tap any date for full daily Panchangam & booking.',
      ft_quick: 'Quick Links', ft_services: 'Our Services', ft_contact: 'Contact Us',
      ft_tagline: 'South Indian & Andhra hospitality for life’s special occasions.',
      est_label: 'Quick Planning Tool',
      est_title: 'Event & Catering <em>Budget Estimator</em>',
      est_sub: 'Get an instant indicative estimate for Andhra weddings, receptions & family functions — share directly with Subhani & Shannu on WhatsApp.',
      est_guests: 'Guest Count', est_menu: 'Catering Menu',
      est_veg: 'Andhra Leaf Veg', est_nonveg: 'Veg + Non-Veg', est_grand: 'Grand Multi-Cuisine',
      est_setup: 'Tents, Stage & Event Management',
      est_cateronly: 'Catering Only', est_std: 'Tents & Shamiana', est_full: 'Full Mandap & Stage',
      est_total_lbl: 'Indicative Budget Range', est_wa: 'Send Estimate on WhatsApp',
      est_fill: 'Use in Booking Form ↓',
      est_note: '*Indicative range only — final pricing depends on exact dishes, season & venue location in Andhra Pradesh.',
      astro_label: 'Vedic Jyotishyam',
      astro_strip: 'Daily Rasi Phalalu <span>•</span> Janma Nakshatra Finder <span>•</span> 36-Guna Marriage Matching',
      astro_title: 'South Indian <em>Astrology</em> Guide',
      astro_sub: 'Daily Rasi Phalalu, Janma Nakshatra Finder, 36-Guna Marriage Matching & live planetary Hora timings for your location.',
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
    hi: {
      nav_home: 'होम', nav_about: 'हमारे बारे में', nav_services: 'सेवाएं', nav_packages: 'पैकेज', nav_muhurtham: 'मुहूर्त', nav_astrology: 'ज्योतिष', nav_gallery: 'गैलरी', nav_contact: 'संपर्क',
      cal_label: 'भारतीय पंचांग', cal_title: 'शुभ <em>मुहूर्त</em> कैलेंडर', cal_sub: 'किसी भी वर्ष के विवाह, गृहप्रवेश मुहूर्त और त्यौहार देखें — पूर्ण पंचांग के लिए तिथि पर क्लिक करें।',
      wa_float: 'व्हाट्सएप पूछताछ'
    },
    ta: {
      nav_home: 'முகப்பு', nav_about: 'எங்களைப் பற்றி', nav_services: 'சேவைகள்', nav_packages: 'தொகுப்புகள்', nav_muhurtham: 'முகூர்த்தம்', nav_astrology: 'ஜோதிடம்', nav_gallery: 'படங்கள்', nav_contact: 'தொடர்பு',
      cal_label: 'இந்திய பஞ்சாங்கம்', cal_title: 'சுப <em>முகூர்த்த</em> நாட்காட்டி', cal_sub: 'எந்த ஆண்டிற்கும் திருமணம், கிரஹப்பிரவேசம் மற்றும் பண்டிகைகளைப் பாருங்கள்.',
      wa_float: 'வாட்ஸ்அப்'
    },
    kn: {
      nav_home: 'ಮುಖಪುಟ', nav_about: 'ನಮ್ಮ ಬಗ್ಗೆ', nav_services: 'ಸೇವೆಗಳು', nav_packages: 'ಪ್ಯಾಕೇಜ್', nav_muhurtham: 'ಮುಹೂರ್ತ', nav_astrology: 'ಜ್ಯೋತಿಷ್ಯ', nav_gallery: 'ಗ್ಯಾಲರಿ', nav_contact: 'ಸಂಪರ್ಕ',
      cal_label: 'ಭಾರತೀಯ ಪಂಚಾಂಗ', cal_title: 'ಶುಭ <em>ಮುಹೂರ್ತ</em> ಕ್ಯಾಲೆಂಡರ್', cal_sub: 'ಯಾವುದೇ ವರ್ಷದ ಮದುವೆ, ಗೃಹಪ್ರವೇಶ ಮತ್ತು ಹಬ್ಬಗಳನ್ನು ನೋಡಿ.',
      wa_float: 'ವಾಟ್ಸಾಪ್'
    },
    ml: {
      nav_home: 'ഹോം', nav_about: 'ഞങ്ങളെ കുറിച്ച്', nav_services: 'സേവനങ്ങൾ', nav_packages: 'പാക്കേജുകൾ', nav_muhurtham: 'മുഹൂർത്തം', nav_astrology: 'ജ്യോതിഷം', nav_gallery: 'ഗാലറി', nav_contact: 'ബന്ധപ്പെടുക',
      cal_label: 'ഭാരതീയ പഞ്ചാംഗം', cal_title: 'ശുഭ <em>മുഹൂർത്ത</em> കലണ്ടർ', cal_sub: 'ഏത് വർഷത്തെയും വിവാഹം, ഗൃഹപ്രവേശം, ഉത്സവങ്ങൾ എന്നിവ കാണുക.',
      wa_float: 'വാട്ട്‌സ്ആപ്പ്'
    },
    te: {
      nav_home: 'హోమ్',
      nav_about: 'మా గురించి',
      nav_services: 'సేవలు',
      nav_packages: 'ప్యాకేజీలు',
      nav_muhurtham: 'ముహూర్తాలు',
      nav_astrology: 'జ్యోతిష్యం',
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
      cal_label: 'తెలుగు పంచాంగం',
      cal_strip: 'తెలుగు పంచాంగం <span>•</span> వివాహ & గృహప్రవేశ ముహూర్తాలు <span>•</span> ప్రతి ఏటా ఆటోమేటిక్ అప్‌డేట్',
      cal_title: 'శుభ <em>ముహూర్తాల</em> క్యాలెండర్',
      cal_sub: 'ఏ సంవత్సరానికైనా వివాహ ముహూర్తాలు, గృహప్రవేశ తేదీలు & ఆంధ్ర పండుగలను చూడండి — పూర్తి పంచాంగం కోసం తేదీపై క్లిక్ చేయండి.',
      ft_quick: 'ముఖ్య లింకులు', ft_services: 'మా సేవలు', ft_contact: 'సంప్రదించండి',
      ft_tagline: 'జీవితంలోని శుభ సందర్భాలకు దక్షిణ భారత & ఆంధ్ర ఆతిథ్యం.',
      est_label: 'సులభ ప్లానింగ్ సాధనం',
      est_title: 'ఈవెంట్ & క్యాటరింగ్ <em>బడ్జెట్ అంచనా</em>',
      est_sub: 'వివాహాలు, రిసెప్షన్ & కుటుంబ వేడుకలకు తక్షణ బడ్జెట్ అంచనా — నేరుగా సుభాని & షన్నుకు వాట్సాప్‌లో పంపండి.',
      est_guests: 'అతిథుల సంఖ్య', est_menu: 'క్యాటరింగ్ మెనూ',
      est_veg: 'ఆంధ్ర విస్తరి (వెజ్)', est_nonveg: 'వెజ్ + నాన్-వెజ్', est_grand: 'గ్రాండ్ మల్టీ-క్యుజిన్',
      est_setup: 'టెంట్లు, స్టేజ్ & ఈవెంట్ మేనేజ్‌మెంట్',
      est_cateronly: 'క్యాటరింగ్ మాత్రమే', est_std: 'టెంట్లు & షామియానా', est_full: 'పూర్తి మండపం & స్టేజ్',
      est_total_lbl: 'అంచనా బడ్జెట్ పరిధి', est_wa: 'వాట్సాప్‌లో అంచనా పంపండి',
      est_fill: 'బుకింగ్ ఫారమ్‌లో నింపండి ↓',
      est_note: '*ఇది సూచిక అంచనా మాత్రమే — తుది ధర వంటకాలు, సీజన్ & ప్రదేశాన్ని బట్టి మారుతుంది.',
      astro_label: 'వేద జ్యోతిష్యం',
      astro_strip: 'రోజువారీ రాశి ఫలాలు <span>•</span> జన్మ నక్షత్ర శోధన <span>•</span> 36 గుణాల వివాహ పొంతన',
      astro_title: 'దక్షిణ భారత <em>జ్యోతిష్య</em> మార్గదర్శి',
      astro_sub: 'రోజువారీ రాశి ఫలాలు, జన్మ నక్షత్రం, 36 గుణాల వివాహ పొంతన & మీ లొకేషన్ ప్రకారం ప్రత్యక్ష హోరా సమయాలు.',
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
    const langSel = document.getElementById('langSelect');
    if (langSel && langSel.value !== lang) langSel.value = lang;
    window.HUSSAIN_RENDER_CALENDAR?.();
    window.HUSSAIN_RENDER_ASTROLOGY?.();
    try {
      localStorage.setItem('hussain_d2_lang', lang);
    } catch { /* ignore storage restrictions */ }
  };

  document.querySelectorAll('.lang-btn').forEach((btn) => {
    btn.addEventListener('click', () => applyLanguage(btn.dataset.lang));
  });

  document.getElementById('langSelect')?.addEventListener('change', (e) => {
    applyLanguage(e.target.value);
  });

  try {
    const savedLang = localStorage.getItem('hussain_d2_lang');
    if (savedLang && ['en', 'te', 'hi', 'ta', 'kn', 'ml'].includes(savedLang)) {
      applyLanguage(savedLang);
    }
  } catch { /* ignore */ }

  const dateEl = document.getElementById('d2Date');
  if (dateEl) {
    const t = new Date();
    dateEl.min = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
  }

  // Auto-fill booking form when redirected from muhurthams.html ("Book This Date")
  try {
    const qs = new URLSearchParams(window.location.search);
    const preDate = qs.get('date');
    const preType = qs.get('type');
    const preNote = qs.get('note');
    if (preDate && dateEl) dateEl.value = preDate;
    if (preType && eventSelect) eventSelect.value = preType;
    if (preNote && msgField) msgField.value = preNote;
  } catch { /* ignore */ }

  // Interactive Wedding & Event Budget Estimator
  const estGuests = document.getElementById('estGuests');
  if (estGuests) {
    const estGuestOut = document.getElementById('estGuestOut');
    const estTotalRange = document.getElementById('estTotalRange');
    const estBreakdown = document.getElementById('estBreakdown');
    const estWaBtn = document.getElementById('estWaBtn');
    const estFillBtn = document.getElementById('estFillFormBtn');
    let menuKey = 'veg', rateLo = 260, rateHi = 360, menuLabel = 'Andhra Leaf Veg';
    let flatLo = 65000, flatHi = 140000, setupLabel = 'Tents & Shamiana';

    const fmtINR = (n) => {
      if (n >= 100000) return `₹${(n / 100000).toFixed(2)}L`;
      if (n >= 1000) return `₹${Math.round(n / 1000)}k`;
      return `₹${n}`;
    };
    const updateEst = () => {
      const g = Number(estGuests.value) || 500;
      const totLo = g * rateLo + flatLo;
      const totHi = g * rateHi + flatHi;
      if (estGuestOut) estGuestOut.textContent = g.toLocaleString('en-IN');
      if (estTotalRange) estTotalRange.textContent = `${fmtINR(totLo)} – ${fmtINR(totHi)}`;
      const summary = `${g.toLocaleString('en-IN')} guests · ${menuLabel} + ${setupLabel}`;
      if (estBreakdown) estBreakdown.textContent = summary;
      const brand = (window.HUSSAIN_ACTIVE_CONFIG || window.HUSSAIN_SITE_DATA || {}).brand || {};
      const digits = brand.owner1Digits || '919642425999';
      const txt = [
        'Namaskaram! Event Budget Estimate (*The Hussain*):',
        `*Guests:* ${g.toLocaleString('en-IN')}`,
        `*Menu:* ${menuLabel} (₹${rateLo}–${rateHi}/plate)`,
        `*Setup:* ${setupLabel}`,
        `*Estimated Range:* ${fmtINR(totLo)} – ${fmtINR(totHi)}`,
        '',
        'Please share final quote & date availability!'
      ].join('\n');
      if (estWaBtn) estWaBtn.href = `https://wa.me/${encodeURIComponent(digits)}?text=${encodeURIComponent(txt)}`;
    };

    estGuests.addEventListener('input', updateEst);
    document.querySelectorAll('[data-est-menu]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-est-menu]').forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        menuKey = btn.dataset.estMenu;
        rateLo = Number(btn.dataset.rateLo) || 260;
        rateHi = Number(btn.dataset.rateHi) || 360;
        menuLabel = btn.querySelector('b')?.textContent || menuKey;
        updateEst();
      });
    });
    document.querySelectorAll('[data-est-setup]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-est-setup]').forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        flatLo = Number(btn.dataset.flatLo) || 0;
        flatHi = Number(btn.dataset.flatHi) || 0;
        setupLabel = btn.querySelector('b')?.textContent || 'Setup';
        updateEst();
      });
    });
    estFillBtn?.addEventListener('click', () => {
      const g = Number(estGuests.value) || 500;
      if (msgField) {
        msgField.value = `Estimated for ${g} guests | Menu: ${menuLabel} | Setup: ${setupLabel} | Range: ${estTotalRange?.textContent || ''}`;
      }
      document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
    });
    updateEst();
  }

  const yearEl = document.getElementById('d2Year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
