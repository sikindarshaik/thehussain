/* ==========================================================================
   THE HUSSAIN — South Indian Vedic Astrology (Jyotishyam) Module
   4 Interactive Tabs powered live by HUSSAIN_PANCHANGAM_ENGINE + User Location:
     1. Daily Rasi Phalalu (Chandrabala / Gochara Moon transit across 12 Rashis)
     2. Janma Nakshatra & Rasi Finder (Exact sidereal birth chart essentials)
     3. Marriage Matching (Traditional Ashtakoota 36-Guna Milan)
     4. Today's Planetary Hora & Shubha Timings (Live Sunrise/Sunset calculation)
   ========================================================================== */

(() => {
  'use strict';

  const LOC_STORAGE_KEY = 'thehussain_panch_loc_v1';
  const getEngine = () => window.HUSSAIN_PANCHANGAM_ENGINE;
  const getVedic = () => window.HUSSAIN_VEDIC_ENGINE;
  const fmtDateShort = (d) => d instanceof Date && !Number.isNaN(d.getTime())
    ? `${d.getDate()} ${(getLang() === 'te'
      ? ['జన','ఫిబ్ర','మార్చి','ఏప్రి','మే','జూన్','జూలై','ఆగ','సెప్టె','అక్టో','నవం','డిసె']
      : ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'])[d.getMonth()]} ${d.getFullYear()}`
    : '';
  const getLang = () => document.documentElement.lang || localStorage.getItem('hussain_d2_lang') || 'en';

  const UI = {
    en: {
      tabRasi: 'Daily Rasi Phalalu',
      tabFinder: 'Nakshatra Finder',
      tabMatch: 'Marriage Matching (36)',
      tabHora: "Today's Hora & Timings",
      todayTransit: "Today's Sky Transit",
      moonIn: 'Moon in',
      sunIn: 'Sun in',
      tithi: 'Tithi',
      selectRasi: 'Tap any Rashi card for full daily guidance',
      favorable: 'Favorable',
      balanced: 'Balanced',
      caution: 'Take Care',
      luckyColor: 'Lucky Color',
      luckyNum: 'Lucky No.',
      rulingLord: 'Ruling Lord',
      element: 'Element',
      focus: 'Focus',
      transitHouse: 'Moon Transit',
      dobLabel: 'Date of Birth',
      tobLabel: 'Time of Birth',
      birthLocLabel: 'Place of Birth',
      tzLabel: 'Timezone',
      searchTownPlaceholder: 'Type town/city & press Search (e.g. Tenali)',
      searchTownBtn: 'Search',
      searching: 'Searching…',
      noResults: 'No matching place found. Try a nearby city or select from list.',
      calcBtn: 'Find My Rasi & Nakshatra',
      birthPlaceNote: 'Calculated for Place of Birth:',
      janmaRasi: 'Janma Rashi (Moon Sign)',
      janmaNak: 'Janma Nakshatram & Pada',
      suryaRasi: 'Surya Rashi (Sun Sign)',
      paksham: 'Paksham',
      yogam: 'Yogam',
      karanam: 'Karanam',
      masam: 'Telugu Masam',
      samv: 'Telugu Samvatsaram',
      gana: 'Gana',
      yoni: 'Yoni',
      nadi: 'Nadi',
      varna: 'Varna',
      checkMuhBtn: 'Check Muhurtham Calendar',
      bride: 'Bride (వధువు)',
      groom: 'Groom (వరుడు)',
      rashi: 'Rashi (Moon Sign)',
      nakshatra: 'Janma Nakshatra',
      matchBtn: 'Calculate Gun Milan',
      autoFillDob: 'Auto-fill from Date of Birth',
      scoreLabel: 'Ashtakoota Score',
      koota: 'Koota',
      brideVal: 'Bride',
      groomVal: 'Groom',
      points: 'Points',
      meaning: 'Area',
      verdictGreat: 'Excellent Match — Highly Auspicious',
      verdictGood: 'Very Good Match — Recommended',
      verdictMid: 'Moderate Match — Consult Purohit',
      verdictLow: 'Low Score — Consult Family Purohit',
      vhReject: 'NOT RECOMMENDED — Match Rejected',
      vhHigh: 'HIGH PRIORITY MATCH — Strongly Approved ★',
      vhOk: 'COMPATIBLE MATCH — Approved for Marriage ✓',
      nadiWarn: 'Nadi Dosha detected (same Nadi). Traditional texts advise consulting a qualified purohit regarding cancellation/remedies.',
      bhakootWarn: 'Bhakoot Dosha (2-12 / 6-8 / 5-9 relationship). Please review full Kundali with a purohit.',
      ganaWarn: 'Gana mismatch noted. Consider full horoscope balance with a family pandit.',
      waMatchBtn: 'Enquire for Wedding Catering',
      dayHora: 'Day Horas (Sunrise → Sunset)',
      nightHora: 'Night Horas (Sunset → Next Sunrise)',
      nowBadge: 'NOW',
      good: 'Auspicious',
      mixed: 'Neutral',
      avoid: 'Caution',
      sunrise: 'Sunrise',
      sunset: 'Sunset',
      rahu: 'Rahu Kalam',
      yama: 'Yamagandam',
      gulika: 'Gulika Kalam',
      durm: 'Durmuhurtham',
      disclaimer: 'Indicative Jyotishyam guidance calculated astronomically for {loc}. Confirm exact Kundali, Kuja Dosha, Lagnam & wedding dates with your family purohit.',
      locTitle: 'Choose Location',
      locSub: 'Astronomy, Rasi transit, birth chart & Hora timings adjust automatically to your chosen city.',
      locGps: 'Use My Live GPS Location',
      locSearch: 'Search city / preset locations'
    },
    te: {
      tabRasi: 'రాశి ఫలాలు',
      tabFinder: 'నక్షత్ర శోధన',
      tabMatch: 'వధూవరుల పొంతన (36)',
      tabHora: 'హోరా & శుభ సమయాలు',
      todayTransit: 'నేటి గ్రహ సంచారం',
      moonIn: 'చంద్రుడు',
      sunIn: 'సూర్యుడు',
      tithi: 'తిథి',
      selectRasi: 'పూర్తి ఫలితాల కోసం మీ రాశిని ఎంచుకోండి',
      favorable: 'శుభప్రదం',
      balanced: 'సాధారణం',
      caution: 'జాగ్రత్త',
      luckyColor: 'శుభ రంగు',
      luckyNum: 'శుభ సంఖ్య',
      rulingLord: 'రాశ్యాధిపతి',
      element: 'తత్వం',
      focus: 'ప్రధాన అంశం',
      transitHouse: 'చంద్ర సంచారం',
      dobLabel: 'పుట్టిన తేదీ',
      tobLabel: 'పుట్టిన సమయం',
      birthLocLabel: 'జన్మ స్థలం',
      tzLabel: 'టైమ్‌జోన్',
      searchTownPlaceholder: 'ఊరు/నగరం పేరు రాసి వెతకండి (ఉదా: తెనాలి)',
      searchTownBtn: 'వెతకండి',
      searching: 'వెతుకుతోంది…',
      noResults: 'స్థలం దొరకలేదు. సమీప నగరాన్ని జాబితా నుండి ఎంచుకోండి.',
      calcBtn: 'నా రాశి & నక్షత్రం తెలుసుకోండి',
      birthPlaceNote: 'జన్మ స్థలం ఆధారంగా లెక్కించబడింది:',
      janmaRasi: 'జన్మ రాశి',
      janmaNak: 'జన్మ నక్షత్రం & పాదం',
      suryaRasi: 'సూర్య రాశి',
      paksham: 'పక్షం',
      yogam: 'యోగం',
      karanam: 'కరణం',
      masam: 'తెలుగు మాసం',
      samv: 'సంవత్సరం',
      gana: 'గణం',
      yoni: 'యోని',
      nadi: 'నాడి',
      varna: 'వర్ణం',
      checkMuhBtn: 'ముహూర్తాల క్యాలెండర్ చూడండి',
      bride: 'వధువు',
      groom: 'వరుడు',
      rashi: 'రాశి',
      nakshatra: 'జన్మ నక్షత్రం',
      matchBtn: 'పొంతన లెక్కించండి',
      autoFillDob: 'పుట్టిన తేదీతో నింపండి',
      scoreLabel: 'అష్టకూట స్కోర్',
      koota: 'కూటం',
      brideVal: 'వధువు',
      groomVal: 'వరుడు',
      points: 'గుణాలు',
      meaning: 'విభాగం',
      verdictGreat: 'అత్యుత్తమ పొంతన — చాలా శుభప్రదం',
      verdictGood: 'మంచి పొంతన — అనుకూలం',
      verdictMid: 'మధ్యమ పొంతన — పురోహితులను సంప్రదించండి',
      verdictLow: 'తక్కువ స్కోర్ — పండితులను సంప్రదించండి',
      vhReject: 'వివాహానికి అనుకూలం కాదు — తిరస్కరించబడింది ✕',
      vhHigh: 'అత్యుత్తమ శుభ పొంతన — అత్యధిక ప్రాధాన్యత ★',
      vhOk: 'వివాహానికి అనుకూలం — శుభ పొంతన ✓',
      nadiWarn: 'నాడి దోషం గుర్తించబడింది (ఒకే నాడి). దయచేసి కుటుంబ పురోహితులను సంప్రదించి పూర్తి జాతకం పరిశీలించండి.',
      bhakootWarn: 'భకూట దోషం సూచన ఉంది. పూర్తి కుండలి పరిశీలన కోసం పండితులను కలవండి.',
      ganaWarn: 'గణ వ్యత్యాసం ఉంది. పూర్తి జాతక బలాన్ని పరిశీలించండి.',
      waMatchBtn: 'వివాహ క్యాటరింగ్ ఎంక్వైరీ',
      dayHora: 'పగటి హోరలు (సూర్యోదయం → సూర్యాస్తమయం)',
      nightHora: 'రాత్రి హోరలు (సూర్యాస్తమయం → తదుపరి సూర్యోదయం)',
      nowBadge: 'ప్రస్తుతం',
      good: 'శుభం',
      mixed: 'సాధారణం',
      avoid: 'జాగ్రత్త',
      sunrise: 'సూర్యోదయం',
      sunset: 'సూర్యాస్తమయం',
      rahu: 'రాహుకాలం',
      yama: 'యమగండం',
      gulika: 'గుళిక కాలం',
      durm: 'దుర్ముహూర్తం',
      disclaimer: '{loc} ఆధారంగా ఖగోళ గణనతో అందించిన సూచిక సమాచారం. ఖచ్చితమైన జాతకం, కుజ దోషం, లగ్నం కోసం మీ కుటుంబ పురోహితులను సంప్రదించండి.',
      locTitle: 'లొకేషన్ ఎంచుకోండి',
      locSub: 'గ్రహ సంచారం, జన్మ నక్షత్రం మరియు హోరా సమయాలు మీ ఎంచుకున్న నగరాన్ని బట్టి లెక్కించబడతాయి.',
      locGps: 'ప్రత్యక్ష స్థానం (జీపీఎస్) ఉపయోగించండి',
      locSearch: 'నగరం / ప్రాంతాన్ని ఎంచుకోండి'
    },
    hi: {
      tabRasi: 'दैनिक राशिफल',
      tabFinder: 'नक्षत्र खोज',
      tabMatch: 'कुंडली मिलान (36)',
      tabHora: 'होरा और शुभ समय',
      todayTransit: 'आज का ग्रह गोचर',
      moonIn: 'चंद्र',
      sunIn: 'सूर्य',
      tithi: 'तिथि',
      selectRasi: 'पूरे राशिफल के लिए अपनी राशि चुनें',
      favorable: 'शुभ',
      balanced: 'सामान्य',
      caution: 'सावधानी',
      luckyColor: 'शुभ रंग',
      luckyNum: 'शुभ अंक',
      rulingLord: 'स्वामी ग्रह',
      element: 'तत्व',
      focus: 'मुख्य विषय',
      transitHouse: 'चंद्र गोचर',
      dobLabel: 'जन्म तिथि',
      tobLabel: 'जन्म समय',
      birthLocLabel: 'जन्म स्थान',
      tzLabel: 'समय क्षेत्र',
      searchTownPlaceholder: 'शहर/कस्बा लिखकर खोजें',
      searchTownBtn: 'खोजें',
      searching: 'खोज रहे हैं…',
      noResults: 'स्थान नहीं मिला। निकटतम शहर चुनें।',
      calcBtn: 'मेरी राशि और नक्षत्र जानें',
      birthPlaceNote: 'जन्म स्थान के आधार पर गणना:',
      janmaRasi: 'जन्म राशि',
      janmaNak: 'जन्म नक्षत्र और पाद',
      suryaRasi: 'सूर्य राशि',
      paksham: 'पक्ष',
      yogam: 'योग',
      karanam: 'करण',
      masam: 'मास',
      samv: 'संवत्सर',
      gana: 'गण',
      yoni: 'योनि',
      nadi: 'नाड़ी',
      varna: 'वर्ण',
      checkMuhBtn: 'मुहूर्त कैलेंडर देखें',
      bride: 'वधू',
      groom: 'वर',
      rashi: 'राशि',
      nakshatra: 'जन्म नक्षत्र',
      matchBtn: 'गुण मिलान करें',
      autoFillDob: 'जन्म तिथि से भरें',
      scoreLabel: 'अष्टकूट स्कोर',
      koota: 'कूट',
      brideVal: 'वधू',
      groomVal: 'वर',
      points: 'गुण',
      meaning: 'क्षेत्र',
      verdictGreat: 'उत्तम मिलान — अत्यंत शुभ',
      verdictGood: 'अच्छा मिलान — अनुकूल',
      verdictMid: 'मध्यम मिलान — पंडित जी से मिलें',
      verdictLow: 'कम स्कोर — पुरोहित से परामर्श करें',
      vhReject: 'विवाह के लिए अनुपयुक्त — अस्वीकृत ✕',
      vhHigh: 'उच्च प्राथमिकता मिलान — अत्यधिक शुभ ★',
      vhOk: 'अनुकूल मिलान — विवाह के लिए उपयुक्त ✓',
      nadiWarn: 'नाड़ी दोष का संकेत है। कृपया योग्य पुरोहित से पूर्ण कुंडली की जांच कराएं।',
      bhakootWarn: 'भकूट दोष का संकेत है। पूर्ण कुंडली मिलान के लिए पंडित जी से परामर्श करें।',
      ganaWarn: 'गण अंतर है। पारिवारिक पंडित से समग्र संतुलन देखें।',
      waMatchBtn: 'विवाह कैटरिंग पूछताछ',
      dayHora: 'दिन के होरा (सूर्योदय → सूर्यास्त)',
      nightHora: 'रात्रि के होरा (सूर्यास्त → अगला सूर्योदय)',
      nowBadge: 'अभी',
      good: 'शुभ',
      mixed: 'सामान्य',
      avoid: 'सावधानी',
      sunrise: 'सूर्योदय',
      sunset: 'सूर्यास्त',
      rahu: 'राहु काल',
      yama: 'यमगंड',
      gulika: 'गुलिक काल',
      durm: 'दुर्मुहूर्त',
      disclaimer: '{loc} के लिए खगोलीय गणना पर आधारित सूचना। सटीक लग्न, कुज दोष व विवाह मुहूर्त के लिए पारिवारिक पुरोहित से पुष्टि करें।',
      locTitle: 'स्थान चुनें',
      locSub: 'ग्रह गोचर, राशिफल और होरा समय आपके चुने शहर के अनुसार बदलते हैं।',
      locGps: 'मेरा लाइव जीपीएस स्थान उपयोग करें',
      locSearch: 'शहर खोजें / चुनें'
    },
    ta: {
      tabRasi: 'தினசரி ராசி பலன்',
      tabFinder: 'நட்சத்திர தேடல்',
      tabMatch: 'திருமணப் பொருத்தம் (36)',
      tabHora: 'ஓரை & சுப நேரங்கள்',
      todayTransit: 'இன்றைய கிரகப் பெயர்ச்சி',
      moonIn: 'சந்திரன்',
      sunIn: 'சூரியன்',
      tithi: 'திதி',
      selectRasi: 'முழுப் பலன்களுக்கு உங்கள் ராசியை தேர்வு செய்யவும்',
      favorable: 'சுபம்',
      balanced: 'சமம்',
      caution: 'கவனம்',
      luckyColor: 'அதிர்ஷ்ட நிறம்',
      luckyNum: 'அதிர்ஷ்ட எண்',
      rulingLord: 'ராசி அதிபதி',
      element: 'தத்துவம்',
      focus: 'முக்கிய அம்சம்',
      transitHouse: 'சந்திர சஞ்சாரம்',
      dobLabel: 'பிறந்த தேதி',
      tobLabel: 'பிறந்த நேரம்',
      birthLocLabel: 'பிறந்த இடம்',
      tzLabel: 'நேர மண்டலம்',
      searchTownPlaceholder: 'ஊர் / நகரம் தேடுங்கள்',
      searchTownBtn: 'தேடு',
      searching: 'தேடுகிறது…',
      noResults: 'இடம் கிடைக்கவில்லை. அருகிலுள்ள நகரத்தைத் தேர்ந்தெடுக்கவும்.',
      calcBtn: 'என் ராசி & நட்சத்திரம் காண்க',
      birthPlaceNote: 'பிறந்த இட அடிப்படையில் கணிக்கப்பட்டது:',
      janmaRasi: 'ஜென்ம ராசி',
      janmaNak: 'ஜென்ம நட்சத்திரம் & பாதம்',
      suryaRasi: 'சூரிய ராசி',
      paksham: 'பக்ஷம்',
      yogam: 'யோகம்',
      karanam: 'கரணம்',
      masam: 'மாதம்',
      samv: 'வருடம்',
      gana: 'கணம்',
      yoni: 'யோனி',
      nadi: 'நாடி',
      varna: 'வர்ணம்',
      checkMuhBtn: 'முகூர்த்த நாட்காட்டி பார்க்க',
      bride: 'மணமகள்',
      groom: 'மணமகன்',
      rashi: 'ராசி',
      nakshatra: 'ஜென்ம நட்சத்திரம்',
      matchBtn: 'பொருத்தம் பார்க்க',
      autoFillDob: 'பிறந்த தேதியிலிருந்து நிரப்பு',
      scoreLabel: 'அஷ்டகூட மதிப்பெண்',
      koota: 'கூடம்',
      brideVal: 'மணமகள்',
      groomVal: 'மணமகன்',
      points: 'புள்ளிகள்',
      meaning: 'பிரிவு',
      verdictGreat: 'மிகச் சிறந்த பொருத்தம் — சுபம்',
      verdictGood: 'நல்ல பொருத்தம் — ஏற்றது',
      verdictMid: 'நடுத்தர பொருத்தம் — ஜோதிடரை அணுகவும்',
      verdictLow: 'குறைந்த மதிப்பெண் — குலப் புரோகிதரை அணுகவும்',
      vhReject: 'திருமணத்திற்கு பொருத்தம் இல்லை — நிராகரிக்கப்பட்டது ✕',
      vhHigh: 'அதிமுக்கிய சுப பொருத்தம் — மிகச் சிறந்தது ★',
      vhOk: 'திருமணத்திற்கு ஏற்ற பொருத்தம் — அங்கீகரிக்கப்பட்டது ✓',
      nadiWarn: 'நாடி தோஷம் உள்ளது. முழு ஜாதக ஆய்விற்கு தகுந்த ஜோதிடரை அணுகவும்.',
      bhakootWarn: 'பகூட தோஷம் குறிப்பு உள்ளது. குடும்ப ஜோதிடரிடம் கலந்தாலோசிக்கவும்.',
      ganaWarn: 'கண வேறுபாடு உள்ளது. முழு ஜாதகத்தை சரிபார்க்கவும்.',
      waMatchBtn: 'திருமண கேட்டரிங் விசாரணை',
      dayHora: 'பகல் ஓரைகள் (சூரிய உதயம் → அஸ்தமனம்)',
      nightHora: 'இரவு ஓரைகள் (அஸ்தமனம் → மறு உதயம்)',
      nowBadge: 'இப்போது',
      good: 'சுபம்',
      mixed: 'சமம்',
      avoid: 'கவனம்',
      sunrise: 'சூரிய உதயம்',
      sunset: 'சூரிய அஸ்தமனம்',
      rahu: 'ராகு காலம்',
      yama: 'எமகண்டம்',
      gulika: 'குளிகை',
      durm: 'துர்முகூர்த்தம்',
      disclaimer: '{loc} அடிப்படையில் கணிக்கப்பட்ட வழிகாட்டுதல். துல்லிய லக்னம் மற்றும் முகூர்த்தத்திற்கு குடும்ப புரோகிதரை உறுதிசெய்யவும்.',
      locTitle: 'இடத்தைத் தேர்ந்தெடுக்கவும்',
      locSub: 'ராசிப் பெயர்ச்சி, ஜாதகம் & ஓரை நேரங்கள் உங்கள் நகரத்திற்கு ஏற்ப மாறும்.',
      locGps: 'நேரடி ஜிபிஎஸ் இடத்தைப் பயன்படுத்தவும்',
      locSearch: 'நகரத்தைத் தேடு / தேர்ந்தெடு'
    },
    kn: {
      tabRasi: 'ದಿನ ಭವಿಷ್ಯ',
      tabFinder: 'ನಕ್ಷತ್ರ ಹುಡುಕಾಟ',
      tabMatch: 'ವಿವಾಹ ಹೊಂದಾಣಿಕೆ (36)',
      tabHora: 'ಹೋರಾ & ಶುಭ ಸಮಯ',
      todayTransit: 'ಇಂದಿನ ಗ್ರಹ ಸಂಚಾರ',
      moonIn: 'ಚಂದ್ರ',
      sunIn: 'ಸೂರ್ಯ',
      tithi: 'ತಿಥಿ',
      selectRasi: 'ಪೂರ್ಣ ಫಲಗಳಿಗಾಗಿ ನಿಮ್ಮ ರಾಶಿ ಆಯ್ಕೆಮಾಡಿ',
      favorable: 'ಶುಭ',
      balanced: 'ಸಾಮಾನ್ಯ',
      caution: 'ಎಚ್ಚರಿಕೆ',
      luckyColor: 'ಶುಭ ಬಣ್ಣ',
      luckyNum: 'ಶುಭ ಸಂಖ್ಯೆ',
      rulingLord: 'ರಾಶ್ಯಾಧಿಪತಿ',
      element: 'ತತ್ವ',
      focus: 'ಮುಖ್ಯ ಅಂಶ',
      transitHouse: 'ಚಂದ್ರ ಸಂಚಾರ',
      dobLabel: 'ಜನ್ಮ ದಿನಾಂಕ',
      tobLabel: 'ಜನ್ಮ ಸಮಯ',
      birthLocLabel: 'ಜನ್ಮ ಸ್ಥಳ',
      tzLabel: 'ಸಮಯ ವಲಯ',
      searchTownPlaceholder: 'ಊರು/ನಗರ ಹುಡುಕಿ',
      searchTownBtn: 'ಹುಡುಕಿ',
      searching: 'ಹುಡುಕುತ್ತಿದೆ…',
      noResults: 'ಸ್ಥಳ ಸಿಗಲಿಲ್ಲ. ಹತ್ತಿರದ ನಗರ ಆಯ್ಕೆಮಾಡಿ.',
      calcBtn: 'ನನ್ನ ರಾಶಿ & ನಕ್ಷತ್ರ ತಿಳಿಯಿರಿ',
      birthPlaceNote: 'ಜನ್ಮ ಸ್ಥಳದ ಆಧಾರದ ಮೇಲೆ ಗಣಿಸಲಾಗಿದೆ:',
      janmaRasi: 'ಜನ್ಮ ರಾಶಿ',
      janmaNak: 'ಜನ್ಮ ನಕ್ಷತ್ರ & ಪಾದ',
      suryaRasi: 'ಸೂರ್ಯ ರಾಶಿ',
      paksham: 'ಪಕ್ಷ',
      yogam: 'ಯೋಗ',
      karanam: 'ಕರಣ',
      masam: 'ಮಾಸ',
      samv: 'ಸಂವತ್ಸರ',
      gana: 'ಗಣ',
      yoni: 'ಯೋನಿ',
      nadi: 'ನಾಡಿ',
      varna: 'ವರ್ಣ',
      checkMuhBtn: 'ಮುಹೂರ್ತ ಕ್ಯಾಲೆಂಡರ್ ನೋಡಿ',
      bride: 'ವಧು',
      groom: 'ವರ',
      rashi: 'ರಾಶಿ',
      nakshatra: 'ಜನ್ಮ ನಕ್ಷತ್ರ',
      matchBtn: 'ಹೊಂದಾಣಿಕೆ ಲೆಕ್ಕಿಸಿ',
      autoFillDob: 'ಜನ್ಮ ದಿನಾಂಕದಿಂದ ಭರ್ತಿ ಮಾಡಿ',
      scoreLabel: 'ಅಷ್ಟಕೂಟ ಅಂಕಗಳು',
      koota: 'ಕೂಟ',
      brideVal: 'ವಧು',
      groomVal: 'ವರ',
      points: 'ಗುಣಗಳು',
      meaning: 'ವಿಭಾಗ',
      verdictGreat: 'ಅತ್ಯುತ್ತಮ ಹೊಂದಾಣಿಕೆ — ಶುಭಪ್ರದ',
      verdictGood: 'ಉತ್ತಮ ಹೊಂದಾಣಿಕೆ — ಸೂಕ್ತ',
      verdictMid: 'ಮಧ್ಯಮ ಹೊಂದಾಣಿಕೆ — ಪುರೋಹಿತರನ್ನು ಸಂಪರ್ಕಿಸಿ',
      verdictLow: 'ಕಡಿಮೆ ಅಂಕ — ಪಂಡಿತರನ್ನು ಸಂಪರ್ಕಿಸಿ',
      vhReject: 'ವಿವಾಹಕ್ಕೆ ಸೂಕ್ತವಲ್ಲ — ತಿರಸ್ಕರಿಸಲಾಗಿದೆ ✕',
      vhHigh: 'ಅತ್ಯುತ್ತಮ ಆದ್ಯತಾ ಹೊಂದಾಣಿಕೆ — ಶುಭಪ್ರದ ★',
      vhOk: 'ವಿವಾಹಕ್ಕೆ ಅನುಕೂಲ — ಶುಭ ಹೊಂದಾಣಿಕೆ ✓',
      nadiWarn: 'ನಾಡಿ ದೋಷದ ಸೂಚನೆ ಇದೆ. ದಯವಿಟ್ಟು ಪುರೋಹಿತರಿಂದ ಪೂರ್ಣ ಜಾತಕ ಪರಿಶೀಲಿಸಿ.',
      bhakootWarn: 'ಭಕೂಟ ದೋಷದ ಸೂಚನೆ ಇದೆ. ಪಂಡಿತರ ಸಲಹೆ ಪಡೆಯಿರಿ.',
      ganaWarn: 'ಗಣ ವ್ಯತ್ಯಾಸವಿದೆ. ಪೂರ್ಣ ಜಾತಕ ಬಲ ಪರಿಶೀಲಿಸಿ.',
      waMatchBtn: 'ವಿವಾಹ ಕ್ಯಾಟರಿಂಗ್ ವಿಚಾರಣೆ',
      dayHora: 'ಹಗಲು ಹೋರಾಗಳು (ಸೂರ್ಯೋದಯ → ಸೂರ್ಯಾಸ್ತ)',
      nightHora: 'ರಾತ್ರಿ ಹೋರಾಗಳು (ಸೂರ್ಯಾಸ್ತ → ಸೂರ್ಯೋದಯ)',
      nowBadge: 'ಈಗ',
      good: 'ಶುಭ',
      mixed: 'ಸಾಮಾನ್ಯ',
      avoid: 'ಎಚ್ಚರಿಕೆ',
      sunrise: 'ಸೂರ್ಯೋದಯ',
      sunset: 'ಸೂರ್ಯಾಸ್ತ',
      rahu: 'ರಾಹು ಕಾಲ',
      yama: 'ಯಮಗಂಡ',
      gulika: 'ಗುಳಿಕ ಕಾಲ',
      durm: 'ದುರ್ಮುಹೂರ್ತ',
      disclaimer: '{loc} ಆಧಾರದ ಮೇಲೆ ಖಗೋಳ ಗಣಿತದಿಂದ ನೀಡಿದ ಮಾಹಿತಿ. ನಿಖರ ಲಗ್ನ & ಮುಹೂರ್ತಕ್ಕಾಗಿ ಕುಟುಂಬ ಪುರೋಹಿತರನ್ನು ಸಂಪರ್ಕಿಸಿ.',
      locTitle: 'ಸ್ಥಳ ಆಯ್ಕೆಮಾಡಿ',
      locSub: 'ಗ್ರಹ ಸಂಚಾರ, ರಾಶಿ ಫಲ & ಹೋರಾ ಸಮಯ ನಿಮ್ಮ ನಗರಕ್ಕೆ ತಕ್ಕಂತೆ ಬದಲಾಗುತ್ತವೆ.',
      locGps: 'ನೇರ ಜಿಪಿಎಸ್ ಸ್ಥಳ ಬಳಸಿ',
      locSearch: 'ನಗರ ಹುಡುಕಿ / ಆಯ್ಕೆಮಾಡಿ'
    },
    ml: {
      tabRasi: 'ദിവസഫലം',
      tabFinder: 'നക്ഷത്ര പരിശോധന',
      tabMatch: 'വിവാഹ പൊരുത്തം (36)',
      tabHora: 'ഹോര & ശുഭസമയം',
      todayTransit: 'ഇന്നത്തെ ഗ്രഹചാരം',
      moonIn: 'ചന്ദ്രൻ',
      sunIn: 'സൂര്യൻ',
      tithi: 'തിഥി',
      selectRasi: 'വിശദ ഫലത്തിനായി നിങ്ങളുടെ രാശി തിരഞ്ഞെടുക്കൂ',
      favorable: 'ശുഭം',
      balanced: 'സാധാരണം',
      caution: 'ശ്രദ്ധ',
      luckyColor: 'ശുഭ നിറം',
      luckyNum: 'ശുഭ സംഖ്യ',
      rulingLord: 'രാശി അധിപൻ',
      element: 'തത്വം',
      focus: 'പ്രധാനം',
      transitHouse: 'ചന്ദ്ര സംചാരം',
      dobLabel: 'ജനന തീയതി',
      tobLabel: 'ജനന സമയം',
      birthLocLabel: 'ജനന സ്ഥലം',
      tzLabel: 'സമയ മേഖല',
      searchTownPlaceholder: 'നഗരം തിരയുക',
      searchTownBtn: 'തിരയുക',
      searching: 'തിരയുന്നു…',
      noResults: 'സ്ഥലം കണ്ടെത്താനായില്ല. അടുത്തുള്ള നഗരം തിരഞ്ഞെടുക്കൂ.',
      calcBtn: 'എന്റെ രാശിയും നക്ഷത്രവും കാണുക',
      birthPlaceNote: 'ജനന സ്ഥലത്തിനനുസരിച്ച് കണക്കാക്കിയത്:',
      janmaRasi: 'ജന്മ രാശി',
      janmaNak: 'ജന്മ നക്ഷത്രവും പാദവും',
      suryaRasi: 'സൂര്യ രാശി',
      paksham: 'പക്ഷം',
      yogam: 'യോഗം',
      karanam: 'കരണം',
      masam: 'മാസം',
      samv: 'വർഷം',
      gana: 'ഗണം',
      yoni: 'യോനി',
      nadi: 'നാഡി',
      varna: 'വർണ്ണം',
      checkMuhBtn: 'മുഹൂർത്ത കലണ്ടർ കാണുക',
      bride: 'വധു',
      groom: 'വരൻ',
      rashi: 'രാശി',
      nakshatra: 'ജന്മ നക്ഷത്രം',
      matchBtn: 'പൊരുത്തം കണക്കാക്കുക',
      autoFillDob: 'ജനന തീയതിയിൽ നിന്ന് നിറയ്ക്കുക',
      scoreLabel: 'അഷ്ടകൂട സ്കോർ',
      koota: 'കൂടം',
      brideVal: 'വധു',
      groomVal: 'വരൻ',
      points: 'പോയിന്റ്',
      meaning: 'വിഭാഗം',
      verdictGreat: 'ഉത്തമ പൊരുത്തം — അത്യന്തം ശുഭം',
      verdictGood: 'നല്ല പൊരുത്തം — അനുകൂലം',
      verdictMid: 'മധ്യമ പൊരുത്തം — ജോത്സ്യനെ കാണുക',
      verdictLow: 'കുറഞ്ഞ സ്കോർ — പണ്ഡിതനെ കാണുക',
      vhReject: 'വിവാഹത്തിന് അനുയോജ്യമല്ല — നിരസിച്ചു ✕',
      vhHigh: 'ഉയർന്ന മുൻഗണനാ പൊരുത്തം — അത്യുത്തമം ★',
      vhOk: 'അനുകൂല പൊരുത്തം — വിവാഹത്തിന് ശുഭം ✓',
      nadiWarn: 'നാഡി ദോഷം കാണുന്നു. പൂർണ്ണ ജാതക പരിശോധനയ്ക്ക് ജോത്സ്യനെ കാണുക.',
      bhakootWarn: 'ഭകൂട ദോഷ സൂചനയുണ്ട്. പണ്ഡിതരുമായി ആലോചിക്കുക.',
      ganaWarn: 'ഗണ വ്യത്യാസമുണ്ട്. സമ്പൂർണ്ണ ജാതകം പരിശോധിക്കുക.',
      waMatchBtn: 'വിവാഹ കാറ്ററിംഗ് അന്വേഷണം',
      dayHora: 'പകൽ ഹോരകൾ (ഉദയം → അസ്തമയം)',
      nightHora: 'രാത്രി ഹോരകൾ (അസ്തമയം → അടുത്ത ഉദയം)',
      nowBadge: 'ഇപ്പോൾ',
      good: 'ശുഭം',
      mixed: 'സാധാരണം',
      avoid: 'ശ്രദ്ധ',
      sunrise: 'സൂര്യോദയം',
      sunset: 'സൂര്യാസ്തമയം',
      rahu: 'രാഹുകാലം',
      yama: 'യമകണ്ടകം',
      gulika: 'ഗുളികൻ',
      durm: 'ദുർമുഹൂർത്തം',
      disclaimer: '{loc} അടിസ്ഥാനമാക്കിയുള്ള ജ്യോതിഷ സൂചന. കൃത്യമായ ലഗ്നത്തിനും മുഹൂർത്തത്തിനും കുടുംബ പണ്ഡിതനെ സമീപിക്കുക.',
      locTitle: 'സ്ഥലം തിരഞ്ഞെടുക്കുക',
      locSub: 'ഗ്രഹചാരം, രാശിഫലം, ഹോര എന്നിവ നിങ്ങളുടെ നഗരത്തിനനുസരിച്ച് മാറും.',
      locGps: 'തത്സമയ ജിപിഎസ് സ്ഥലം ഉപയോഗിക്കുക',
      locSearch: 'നഗരം തിരയുക / തിരഞ്ഞെടുക്കുക'
    }
  };
  const getUi = () => UI[getLang()] || UI.en;

  // 12 Rashis Metadata + Crisp Minimal SVG Glyphs
  const RASHIS = [
    { idx: 0, en: 'Mesha', west: 'Aries', te: 'మేషం', lord: 'Mars', lordTe: 'కుజుడు', lordIdx: 2, el: 'Fire', elTe: 'అగ్ని', color: 'Coral Red', colorTe: 'ఎరుపు', num: 9, varna: 2, vashya: 0, svg: '<path d="M5 10c0-3 2.5-5 4.5-5S12 7 12 10v9M19 10c0-3-2.5-5-4.5-5S12 7 12 10" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' },
    { idx: 1, en: 'Vrishabha', west: 'Taurus', te: 'వృషభం', lord: 'Venus', lordTe: 'శుక్రుడు', lordIdx: 5, el: 'Earth', elTe: 'భూమి', color: 'Cream White', colorTe: 'తెలుపు', num: 6, varna: 1, vashya: 0, svg: '<circle cx="12" cy="14" r="5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M6 6c1 3 3.5 4 6 4s5-1 6-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' },
    { idx: 2, en: 'Mithuna', west: 'Gemini', te: 'మిథునం', lord: 'Mercury', lordTe: 'బుధుడు', lordIdx: 3, el: 'Air', elTe: 'వాయు', color: 'Emerald Green', colorTe: 'ఆకుపచ్చ', num: 5, varna: 0, vashya: 1, svg: '<path d="M6 5c3.5 1.5 8.5 1.5 12 0M6 19c3.5-1.5 8.5-1.5 12 0M9 6v12M15 6v12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' },
    { idx: 3, en: 'Karkataka', west: 'Cancer', te: 'కర్కాటకం', lord: 'Moon', lordTe: 'చంద్రుడు', lordIdx: 1, el: 'Water', elTe: 'జలం', color: 'Pearl White', colorTe: 'ముత్యపు తెలుపు', num: 2, varna: 3, vashya: 2, svg: '<circle cx="8" cy="10" r="2.8" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="16" cy="14" r="2.8" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 7.2c4-1 7 0 9.5 2M16 16.8c-4 1-7 0-9.5-2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' },
    { idx: 4, en: 'Simha', west: 'Leo', te: 'సింహం', lord: 'Sun', lordTe: 'సూర్యుడు', lordIdx: 0, el: 'Fire', elTe: 'అగ్ని', color: 'Amber Gold', colorTe: 'బంగారు పసుపు', num: 1, varna: 2, vashya: 3, svg: '<circle cx="7.5" cy="14.5" r="2.8" fill="none" stroke="currentColor" stroke-width="2"/><path d="M9.5 12.5c1-4 4-6.5 6.5-5s2 5.5 0 8c-1.3 1.7 0 3.5 2 3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' },
    { idx: 5, en: 'Kanya', west: 'Virgo', te: 'కన్య', lord: 'Mercury', lordTe: 'బుధుడు', lordIdx: 3, el: 'Earth', elTe: 'భూమి', color: 'Leaf Green', colorTe: 'లేత ఆకుపచ్చ', num: 5, varna: 1, vashya: 1, svg: '<path d="M5 7v9M5 9c2-2.5 4-2.5 4.5 0v7M9.5 9c2-2.5 4-2.5 4.5 0v7c0 2.5 2 3.5 4 2.5M14 11c2.5-2 5-1 5 2 0 3-3 5-6 6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>' },
    { idx: 6, en: 'Tula', west: 'Libra', te: 'తుల', lord: 'Venus', lordTe: 'శుక్రుడు', lordIdx: 5, el: 'Air', elTe: 'వాయు', color: 'Silver White', colorTe: 'వెండి తెలుపు', num: 6, varna: 0, vashya: 1, svg: '<path d="M4 17h16M4 13h5a3.5 3.5 0 1 1 6 0h5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' },
    { idx: 7, en: 'Vrishchika', west: 'Scorpio', te: 'వృశ్చికం', lord: 'Mars', lordTe: 'కుజుడు', lordIdx: 2, el: 'Water', elTe: 'జలం', color: 'Deep Maroon', colorTe: 'మెరూన్', num: 9, varna: 3, vashya: 4, svg: '<path d="M4 7v9M4 9c2-2.5 4-2.5 4.5 0v7M8.5 9c2-2.5 4-2.5 4.5 0v7c0 2 1.2 3 3 3l2.5-2.5M16.5 16.5h2v2" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>' },
    { idx: 8, en: 'Dhanu', west: 'Sagittarius', te: 'ధనుస్సు', lord: 'Jupiter', lordTe: 'గురువు', lordIdx: 4, el: 'Fire', elTe: 'అగ్ని', color: 'Turmeric Gold', colorTe: 'పసుపు', num: 3, varna: 2, vashya: 1, svg: '<path d="M6 18L18 6M12 6h6v6M7 12l5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' },
    { idx: 9, en: 'Makara', west: 'Capricorn', te: 'మకరం', lord: 'Saturn', lordTe: 'శని', lordIdx: 6, el: 'Earth', elTe: 'భూమి', color: 'Forest Green', colorTe: 'ముదురు ఆకుపచ్చ', num: 8, varna: 1, vashya: 0, svg: '<path d="M5 7l4 10 4-10c1 5 3 7 5 6a2.5 2.5 0 1 1-1.5 4.5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>' },
    { idx: 10, en: 'Kumbha', west: 'Aquarius', te: 'కుంభం', lord: 'Saturn', lordTe: 'శని', lordIdx: 6, el: 'Air', elTe: 'వాయు', color: 'Sapphire Blue', colorTe: 'నీలం', num: 8, varna: 0, vashya: 1, svg: '<path d="M4 10l3-2.5L10 10l3-2.5L16 10l4-2.5M4 16l3-2.5L10 16l3-2.5L16 16l4-2.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' },
    { idx: 11, en: 'Meena', west: 'Pisces', te: 'మీనం', lord: 'Jupiter', lordTe: 'గురువు', lordIdx: 4, el: 'Water', elTe: 'జలం', color: 'Saffron Gold', colorTe: 'కాషాయం / పసుపు', num: 3, varna: 3, vashya: 2, svg: '<path d="M7 5c3 4 3 10 0 14M17 5c-3 4-3 10 0 14M5 12h14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' }
  ];

  // Authentic Nakshatra attributes (index 0=Ashwini .. 26=Revati)
  const NAK_GANA = [0,1,2,1,0,1,0,0,2,2,1,1,0,2,0,2,0,2,2,1,1,0,2,2,1,1,0]; // 0=Deva,1=Manushya,2=Rakshasa
  const GANA_NAMES = { en: ['Deva', 'Manushya', 'Rakshasa'], te: ['దేవ', 'మనుష్య', 'రాక్షస'] };
  const NAK_NADI = [0,1,2,2,1,0,0,1,2,2,1,0,0,1,2,2,1,0,0,1,2,2,1,0,0,1,2]; // 0=Adi,1=Madhya,2=Antya
  const NADI_NAMES = { en: ['Adi', 'Madhya', 'Antya'], te: ['ఆది', 'మధ్య', 'అంత్య'] };
  const VARNA_NAMES = { en: ['Shudra', 'Vaishya', 'Kshatriya', 'Brahmin'], te: ['శూద్ర', 'వైశ్య', 'క్షత్రియ', 'బ్రాహ్మణ'] };
  // 14 Yoni animal indices: 0=Horse,1=Elephant,2=Sheep,3=Serpent,4=Dog,5=Cat,6=Rat,7=Cow,8=Buffalo,9=Tiger,10=Hare,11=Monkey,12=Mongoose,13=Lion
  const NAK_YONI = [0,1,2,3,3,4,5,2,5,6,6,7,8,9,8,9,10,10,4,11,12,11,13,0,13,7,1];
  const YONI_NAMES = {
    en: ['Horse','Elephant','Sheep','Serpent','Dog','Cat','Rat','Cow','Buffalo','Tiger','Hare','Monkey','Mongoose','Lion'],
    te: ['అశ్వం','గజం','మేషం','సర్పం','శ్వ','మార్జాలం','మూషికం','గోవు','మహిషం','వ్యాఘ్రం','హరిణం','వానరం','నకులం','సింహం']
  };
  const YONI_MATRIX = [
    [4,2,2,3,2,2,2,1,0,1,3,3,2,1],
    [2,4,3,3,2,2,2,2,3,1,2,3,2,0],
    [2,3,4,2,1,2,1,3,3,1,2,0,3,1],
    [3,3,2,4,2,1,1,1,1,2,2,2,0,2],
    [2,2,1,2,4,2,1,2,2,1,0,2,1,1],
    [2,2,2,1,2,4,0,2,2,1,3,3,2,1],
    [2,2,1,1,1,0,4,2,2,2,2,2,1,2],
    [1,2,3,1,2,2,2,4,3,0,3,2,2,1],
    [0,3,3,1,2,2,2,3,4,1,2,2,2,1],
    [1,1,1,2,1,1,2,0,1,4,1,1,2,1],
    [3,2,2,2,0,3,2,3,2,1,4,2,2,1],
    [3,3,0,2,2,3,2,2,2,1,2,4,3,2],
    [2,2,3,0,1,2,1,2,2,2,2,3,4,2],
    [1,0,1,2,1,1,2,1,1,1,1,2,2,4]
  ];
  // Vashya 5x5: 0=Chatushpada, 1=Manava, 2=Jalachara, 3=Vanachara, 4=Keeta
  const VASHYA_MATRIX = [
    [2, 1, 1, 0.5, 1],
    [1, 2, 0.5, 0, 1],
    [1, 0.5, 2, 1, 1],
    [0, 0, 1, 2, 0],
    [1, 1, 1, 0, 2]
  ];
  // Graha Maitri 7x7: 0=Sun,1=Moon,2=Mars,3=Merc,4=Jup,5=Ven,6=Sat (1=friend,0=neutral,-1=enemy)
  const PLANET_REL = [
    [1, 1, 1, 0, 1, -1, -1],
    [1, 1, 0, 1, 0, 0, 0],
    [1, 1, 1, -1, 1, 0, 0],
    [1, -1, 0, 1, 0, 1, 0],
    [1, 1, 1, -1, 1, -1, 0],
    [-1, -1, 0, 1, 0, 1, 1],
    [-1, -1, -1, 1, 0, 1, 1]
  ];

  // Primary Rashi indices covered by each Nakshatra (for sensible default syncing)
  const NAK_DEFAULT_RASHI = [0,0,0,1,1,2,2,3,3,4,4,4,5,5,6,6,7,7,8,8,9,9,10,10,10,11,11];

  // Gochara (Chandrabala) daily guidance by transit house (1–12 from Janma Rashi)
  const GOCHARA = {
    1:  { tone: 'good', stars: 4, focusEn: 'Self & New Starts', focusTe: 'ఆత్మవిశ్వాసం & ప్రారంభాలు', en: 'Moon shines on your own sign — good energy for family gatherings, planning celebrations, and personal clarity. Stay calm and unhurried.', te: 'చంద్రుడు మీ రాశిలోనే ఉన్నందున ఉత్సాహం, కుటుంబ ఆనందం పెరుగుతుంది. శుభకార్యాల ప్రణాళికకు అనుకూలం.' },
    2:  { tone: 'balanced', stars: 3, focusEn: 'Finances & Speech', focusTe: 'ఆర్థికం & మాటలు', en: 'Moderate transit favoring household expenses and budgeting. Speak gently in family discussions and double-check catering or event counts.', te: 'కుటుంబ ఖర్చులు మరియు బడ్జెట్ పనులకు సాధారణ రోజు. మాటలలో సంయమనం పాటించడం మంచిది.' },
    3:  { tone: 'good', stars: 5, focusEn: 'Success & Support', focusTe: 'విజయం & సహకారం', en: 'Very favorable Chandrabala! Short trips, invitation visits, negotiations, and sibling or friend support bring happy results.', te: 'చాలా శుభప్రదమైన చంద్రబలం! ప్రయాణాలు, ఆహ్వానాలు మరియు మిత్రుల సహకారం వల్ల మంచి ఫలితాలు వస్తాయి.' },
    4:  { tone: 'caution', stars: 2, focusEn: 'Home & Rest', focusTe: 'ఇల్లు & విశ్రాంతి', en: 'Take things gently today. Prioritize comfort at home, avoid rushing heavy schedules, and postpone stressful arguments.', te: 'ఈ రోజు కొంచెం జాగ్రత్తగా ఉండండి. విశ్రాంతికి ప్రాధాన్యం ఇచ్చి అనవసర వాదనలకు దూరంగా ఉండండి.' },
    5:  { tone: 'balanced', stars: 4, focusEn: 'Family & Creativity', focusTe: 'సృజనాత్మకత & పిల్లలు', en: 'Pleasant day for menu planning, decor ideas, children’s activities, and artistic choices. Avoid impulsive spending.', te: 'సృజనాత్మక పనులు, వేడుకల అలంకరణ ఆలోచనలు మరియు పిల్లల విషయాల్లో మంచి రోజు.' },
    6:  { tone: 'good', stars: 5, focusEn: 'Victory & Tasks', focusTe: 'కార్యసిద్ధి', en: 'Strong Chandrabala clears pending hurdles. Great day to finalize vendor bookings, finish checklists, and resolve small delays.', te: 'పెండింగ్ పనులు సులభంగా పూర్తవుతాయి. బుకింగ్స్ మరియు ప్రణాళికలు ఖరారు చేసుకోవడానికి అనుకూలం.' },
    7:  { tone: 'good', stars: 4, focusEn: 'Partnerships & Joy', focusTe: 'భాగస్వామ్యం & ఆనందం', en: 'Warm, harmonious day for couples, alliances, and welcoming guests. Good energy for engagements and family meetings.', te: 'దంపతులకు మరియు కుటుంబ కలయికలకు అనుకూలమైన శుభ రోజు. నిశ్చితార్థ చర్చలకు మంచిది.' },
    8:  { tone: 'caution', stars: 1, focusEn: 'Ashtama Chandra — Patience', focusTe: 'అష్టమ చంద్రుడు — ఓర్పు', en: 'Ashtama Chandra transit: keep schedules light, drive carefully, skip major financial commitments, and lean on routine work.', te: 'అష్టమ చంద్ర సంచారం వల్ల ముఖ్య నిర్ణయాలను వాయిదా వేయడం, ప్రయాణాల్లో జాగ్రత్తగా ఉండటం మంచిది.' },
    9:  { tone: 'balanced', stars: 4, focusEn: 'Faith & Guidance', focusTe: 'దైవబలం & మార్గదర్శకత్వం', en: 'Supportive for temple visits, elders’ blessings, learning, and checking auspicious muhurthams with your family purohit.', te: 'పెద్దల ఆశీస్సులు, ఆలయ దర్శనం మరియు శుభ ముహూర్తాల చర్చలకు అనుకూలమైన రోజు.' },
    10: { tone: 'good', stars: 5, focusEn: 'Career & Recognition', focusTe: 'ఉద్యోగం & గౌరవం', en: 'High productivity and respect! Ideal day for hosting, business meetings, event supervision, and milestone decisions.', te: 'పనిలో గుర్తింపు, విజయం లభిస్తాయి. వ్యాపార మరియు ముఖ్యమైన నిర్ణయాలకు చాలా మంచి రోజు.' },
    11: { tone: 'good', stars: 5, focusEn: 'Gains & Celebrations', focusTe: 'లాభం & శుభవార్తలు', en: 'One of the brightest transits — joyful reunions, good news, smooth hospitality, and rewarding progress on big plans.', te: 'అత్యంత శుభప్రదమైన రోజు! శుభవార్తలు, ఆర్థిక లాభాలు మరియు వేడుకలలో ఆనందం కలుగుతుంది.' },
    12: { tone: 'caution', stars: 2, focusEn: 'Rest & Reflection', focusTe: 'వ్యయం & విశ్రాంతి', en: 'Keep expenses mindful and avoid late-night fatigue. Ideal for quiet preparation, charity, and organizing tomorrow.', te: 'ఖర్చులు నియంత్రించుకోండి. ప్రశాంతంగా రేపటి పనులను ప్రణాళిక చేసుకోవడానికి అనుకూలం.' }
  };

  // Location Management (shared with muhurthams.html via localStorage)
  let activeLocation = getEngine().CITIES[0];

  const loadSavedLocation = () => {
    try {
      const raw = localStorage.getItem(LOC_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed.lat === 'number' && typeof parsed.lon === 'number') {
          return parsed;
        }
      }
    } catch { /* ignore */ }
    return getEngine().CITIES[0];
  };

  const saveLocation = (loc) => {
    activeLocation = { ...loc, ts: loc.ts || Date.now() };
    try { localStorage.setItem(LOC_STORAGE_KEY, JSON.stringify(activeLocation)); } catch { /* ignore */ }
    const lbl = document.getElementById('headerLocLabel');
    if (lbl) lbl.textContent = activeLocation.label;
  };

  const ensureLocationDialog = (onChange) => {
    let dlg = document.getElementById('locPickerDialog');
    if (!dlg) {
      dlg = document.createElement('dialog');
      dlg.id = 'locPickerDialog';
      dlg.className = 'panch-dialog loc-dialog';
      dlg.setAttribute('closedby', 'any');
      document.body.appendChild(dlg);
      dlg.addEventListener('click', (e) => {
        const r = dlg.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dlg.close();
      });
    }
    const ui = getUi();
    const engine = getEngine();
    dlg.innerHTML = `
      <div class="panch-sheet">
        <div class="panch-sheet__head" style="background: linear-gradient(135deg, #073822, #0d5a37)">
          <div>
            <span class="panch-sheet__samv">${ui.locTitle}</span>
            <h3>${activeLocation.label}</h3>
          </div>
          <button type="button" class="panch-sheet__close" id="closeLocDlg" aria-label="Close">×</button>
        </div>
        <div class="panch-sheet__body">
          <p style="font-size:0.84rem;color:var(--ink-500);margin:0 0 0.75rem">${ui.locSub}</p>
          <button type="button" class="btn btn--green btn--full" id="locGpsBtn" style="margin-bottom:0.8rem">${ui.locGps}</button>
          <p id="locStatus" style="font-size:0.78rem;color:var(--maroon-800);margin:0 0 0.65rem;min-height:1.1em;"></p>
          <label style="display:block;font-size:0.76rem;font-weight:700;color:var(--ink-700);margin-bottom:0.35rem">${ui.locSearch}</label>
          <select id="locCitySelect" class="astro-input" style="margin-bottom:0.4rem">
            ${engine.CITIES.map((c) => `<option value="${c.id}" ${c.label === activeLocation.label ? 'selected' : ''}>${c.label} (${engine.formatTz(c.tz)})</option>`).join('')}
          </select>
        </div>
      </div>`;
    dlg.querySelector('#closeLocDlg')?.addEventListener('click', () => dlg.close());
    dlg.querySelector('#locCitySelect')?.addEventListener('change', (e) => {
      const city = engine.CITIES.find((c) => c.id === e.target.value);
      if (city) {
        saveLocation({ ...city, source: 'city' });
        dlg.close();
        onChange();
      }
    });
    dlg.querySelector('#locGpsBtn')?.addEventListener('click', () => {
      const status = dlg.querySelector('#locStatus');
      if (!navigator.geolocation) {
        if (status) status.textContent = 'Geolocation not supported in this browser.';
        return;
      }
      if (status) status.textContent = 'Detecting your live location…';
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const lat = pos.coords.latitude;
          const lon = pos.coords.longitude;
          const tz = engine.getBrowserTzHours();
          let label = engine.nearestCity(lat, lon).city.label;
          try {
            const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=10`);
            const data = await res.json();
            const town = data.address?.city || data.address?.town || data.address?.village || data.address?.county;
            const st = data.address?.state;
            if (town) label = st ? `${town}, ${st}` : town;
          } catch { /* fallback to nearest city */ }
          saveLocation({ label, lat, lon, tz, source: 'gps' });
          dlg.close();
          onChange();
        },
        () => {
          if (status) status.textContent = 'Location permission denied. Please choose a city below.';
        },
        { timeout: 6000, maximumAge: 600000 }
      );
    });
    return dlg;
  };

  // Ashtakoota 36-Guna Calculator
  const computeGunMilan = (brideRashi, brideNak, groomRashi, groomNak) => {
    const bR = RASHIS[brideRashi];
    const gR = RASHIS[groomRashi];

    // 1. Varna (1)
    const varnaPts = gR.varna >= bR.varna ? 1 : 0;

    // 2. Vashya (2)
    const vashyaPts = VASHYA_MATRIX[bR.vashya][gR.vashya];

    // 3. Tara (3)
    const tBG = (((groomNak - brideNak + 27) % 27) + 1) % 9;
    const tGB = (((brideNak - groomNak + 27) % 27) + 1) % 9;
    const badTara = (r) => r === 3 || r === 5 || r === 7;
    const taraPts = (!badTara(tBG) && !badTara(tGB)) ? 3 : (badTara(tBG) && badTara(tGB)) ? 0 : 1.5;

    // 4. Yoni (4)
    const bY = NAK_YONI[brideNak];
    const gY = NAK_YONI[groomNak];
    const yoniPts = YONI_MATRIX[bY][gY];

    // 5. Graha Maitri (5)
    const rBG = PLANET_REL[bR.lordIdx][gR.lordIdx];
    const rGB = PLANET_REL[gR.lordIdx][bR.lordIdx];
    const maitriPts = (rBG === 1 && rGB === 1) ? 5
      : (rBG + rGB === 1) ? 4
      : (rBG === 0 && rGB === 0) ? 3
      : (rBG + rGB === 0) ? 1
      : (rBG + rGB === -1) ? 0.5 : 0;

    // 6. Gana (6)
    const bG = NAK_GANA[brideNak];
    const gG = NAK_GANA[groomNak];
    let ganaPts = 0;
    if (bG === gG) ganaPts = 6;
    else if (bG === 1 && gG === 0) ganaPts = 6;
    else if (bG === 0 && gG === 1) ganaPts = 5;
    else if (bG === 0 && gG === 2) ganaPts = 1;
    else ganaPts = 0;

    // 7. Bhakoot (7)
    const dist = ((groomRashi - brideRashi + 12) % 12) + 1;
    const bhakootBad = [2, 12, 5, 9, 6, 8].includes(dist);
    const bhakootPts = bhakootBad ? 0 : 7;

    // 8. Nadi (8)
    const bN = NAK_NADI[brideNak];
    const gN = NAK_NADI[groomNak];
    const nadiPts = bN === gN ? 0 : 8;

    const total = varnaPts + vashyaPts + taraPts + yoniPts + maitriPts + ganaPts + bhakootPts + nadiPts;
    const lang = getLang() === 'te' ? 'te' : 'en';
    const rows = [
      { name: lang === 'te' ? 'వర్ణం' : 'Varna', max: 1, pts: varnaPts, b: VARNA_NAMES[lang][bR.varna], g: VARNA_NAMES[lang][gR.varna], note: lang === 'te' ? 'ఆధ్యాత్మిక సామరస్యం' : 'Spiritual harmony' },
      { name: lang === 'te' ? 'వశ్యం' : 'Vashya', max: 2, pts: vashyaPts, b: lang === 'te' ? bR.te : bR.en, g: lang === 'te' ? gR.te : gR.en, note: lang === 'te' ? 'పరస్పర ఆకర్షణ' : 'Mutual attraction' },
      { name: lang === 'te' ? 'తార' : 'Tara', max: 3, pts: taraPts, b: `${tBG || 9}`, g: `${tGB || 9}`, note: lang === 'te' ? 'ఆరోగ్యం & శుభం' : 'Health & fortune' },
      { name: lang === 'te' ? 'యోని' : 'Yoni', max: 4, pts: yoniPts, b: YONI_NAMES[lang][bY], g: YONI_NAMES[lang][gY], note: lang === 'te' ? 'అన్యోన్యత' : 'Bonding & affection' },
      { name: lang === 'te' ? 'గ్రహ మైత్రి' : 'Graha Maitri', max: 5, pts: maitriPts, b: lang === 'te' ? bR.lordTe : bR.lord, g: lang === 'te' ? gR.lordTe : gR.lord, note: lang === 'te' ? 'మనస్సుల పొంతన' : 'Mental wavelength' },
      { name: lang === 'te' ? 'గణం' : 'Gana', max: 6, pts: ganaPts, b: GANA_NAMES[lang][bG], g: GANA_NAMES[lang][gG], note: lang === 'te' ? 'స్వభావం' : 'Temperament' },
      { name: lang === 'te' ? 'భకూటం' : 'Bhakoot', max: 7, pts: bhakootPts, b: `${dist}`, g: `${((brideRashi - groomRashi + 12) % 12) + 1}`, note: lang === 'te' ? 'ఐశ్వర్యం & వృద్ధి' : 'Prosperity & growth' },
      { name: lang === 'te' ? 'నాడి' : 'Nadi', max: 8, pts: nadiPts, b: NADI_NAMES[lang][bN], g: NADI_NAMES[lang][gN], note: lang === 'te' ? 'ఆరోగ్యం & సంతానం' : 'Vitality & progeny' }
    ];
    return { total, rows, nadiDosha: nadiPts === 0, bhakootDosha: bhakootBad, ganaMismatch: ganaPts <= 1 };
  };

  const init = () => {
    const mount = document.getElementById('astrologyApp');
    const engine = getEngine();
    if (!mount || !engine) return;

    activeLocation = loadSavedLocation();
    const headerLocLbl = document.getElementById('headerLocLabel');
    if (headerLocLbl) headerLocLbl.textContent = activeLocation.label;
    document.getElementById('headerLocBtn')?.addEventListener('click', () => {
      ensureLocationDialog(render).showModal();
    });

    const now = new Date();
    let activeTab = 'rasi';
    let selectedRasiIdx = 0;

    // Finder state (independent Place of Birth — NOT tied to user's live header location)
    const BIRTH_LOC_KEY = 'thehussain_birth_loc_v1';
    const loadBirthLoc = () => {
      try {
        const raw = localStorage.getItem(BIRTH_LOC_KEY);
        if (raw) {
          const p = JSON.parse(raw);
          if (p && typeof p.lat === 'number' && typeof p.lon === 'number' && typeof p.tz === 'number') return p;
        }
      } catch { /* ignore */ }
      return { ...engine.CITIES[0], id: engine.CITIES[0].id };
    };
    const saveBirthLoc = (loc) => {
      finderLoc = { ...loc };
      try { localStorage.setItem(BIRTH_LOC_KEY, JSON.stringify(finderLoc)); } catch { /* ignore */ }
    };
    const estimateTz = (countryCode, lon) => {
      const cc = String(countryCode || '').toLowerCase();
      if (cc === 'in') return 5.5;
      if (cc === 'lk') return 5.5;
      if (cc === 'ae') return 4;
      if (cc === 'sg') return 8;
      if (cc === 'my') return 8;
      if (cc === 'gb' || cc === 'ie') return 0;
      if (cc === 'np') return 5.75;
      return Math.round(lon / 7.5) / 2;
    };
    const TZ_OPTIONS = [-8, -7, -6, -5, -4, 0, 1, 2, 3, 4, 5, 5.5, 5.75, 6, 7, 8, 9, 9.5, 10, 11];

    let finderDob = '1998-06-15';
    let finderTob = '10:30';
    let finderLoc = loadBirthLoc();
    let birthSearchQuery = '';
    let birthSearchResults = [];
    let birthSearchStatus = '';

    // Match Making / Kundali profiles (Bride & Groom independent birth places)
    let matchChartMode = 'd1'; // 'd1' | 'd9'
    let finderVarga = 1; // 1, 2, 3, 7, 9, 10, 12 (Shodasha Varga)
    let finderSide = 'rashi'; // 'rashi'|'navamsa'|'planets'|'dasha'|'ashtaka'|'bhava'|'varga'|'predictions'|'remedies'|'reports'
    let selectedMahaIdx = -1; // -1 = auto select current running Mahadasha
    let selectedAntarIdx = -1; // -1 = auto select current/first Antardasha for Pratyantardasha
    let rasiPeriod = 'daily'; // 'daily' | 'monthly' | 'yearly'
    let kandayaYear = '2026-27'; // '2026-27' (Sri Parabhava) | '2027-28' (Sri Plavanga)
    let chartStyle = 'south'; // 'north' | 'south' | 'east'
    let lastMatchDownload = null; // { filename, html } cached when match is accepted
    let testPelliName = ''; // Interactive calling-name / Pelli Peru tester input

    // #8 Saved Family Profiles (localStorage)
    const SAVED_PROFILES_KEY = 'thehussain_saved_charts_v1';
    const loadSavedProfiles = () => {
      try {
        const raw = localStorage.getItem(SAVED_PROFILES_KEY);
        const arr = raw ? JSON.parse(raw) : [];
        return Array.isArray(arr) ? arr.slice(0, 12) : [];
      } catch { return []; }
    };
    const saveProfilesList = (list) => {
      try { localStorage.setItem(SAVED_PROFILES_KEY, JSON.stringify(list.slice(0, 12))); } catch { /* ignore */ }
    };
    let savedProfiles = loadSavedProfiles();
    let saveProfileName = '';

    const renderKandayaBlock = (rashiIdx, lang, showFullTable = false) => {
      const ve = getVedic();
      if (!ve?.getYearlyKandaya) return '';
      const k = ve.getYearlyKandaya(kandayaYear, rashiIdx);
      const yrData = ve.UGADI_KANDAYA[k.yearKey];
      const allKeys = ve.KANDAYA_YEARS || Object.keys(ve.UGADI_KANDAYA);
      const rName = lang === 'te' ? RASHIS[rashiIdx].te : RASHIS[rashiIdx].en;
      const sourceNote = k.source === 'computed'
        ? (lang === 'te' ? ' · సూచిక గణన' : ' · indicative Siddhanta')
        : (lang === 'te' ? ' · పంచాంగ విలువలు' : ' · published Panchangam');
      return `
        <div class="ve-card ve-kandaya">
          <div class="ve-kandaya__head">
            <div>
              <h4>${lang === 'te' ? `${rName} — వార్షిక ఆదాయం, వ్యయం, రాజపూజ్యం & అవమానం` : `${rName} — Yearly Horoscope (Ugadi Panchangam)`}</h4>
              <small>${lang === 'te' ? k.labelTe : k.labelEn}${sourceNote}</small>
            </div>
            <div class="kandaya-year-nav no-print">
              <button type="button" class="k-tog" data-kandaya-step="-1" aria-label="Previous Telugu year" ${allKeys.indexOf(k.yearKey) <= 0 ? 'disabled' : ''}>‹</button>
              <select id="kandayaYearSelect" class="astro-input kandaya-select" aria-label="Select Telugu year">
                ${allKeys.map((yk) => `<option value="${yk}" ${yk === k.yearKey ? 'selected' : ''}>${lang === 'te' ? ve.UGADI_KANDAYA[yk].labelTe.replace(' నామ సంవత్సరం', '') : ve.UGADI_KANDAYA[yk].labelEn}</option>`).join('')}
              </select>
              <button type="button" class="k-tog" data-kandaya-step="1" aria-label="Next Telugu year" ${allKeys.indexOf(k.yearKey) >= allKeys.length - 1 ? 'disabled' : ''}>›</button>
            </div>
          </div>

          <div class="kandaya-grid">
            <div class="kandaya-box is-income">
              <small>${lang === 'te' ? 'ఆదాయం' : 'Aadayam (Income)'}</small>
              <strong>${k.aadayam}</strong>
              <div class="kandaya-bar"><span style="width:${Math.round((k.aadayam / 14) * 100)}%"></span></div>
            </div>
            <div class="kandaya-box is-expense">
              <small>${lang === 'te' ? 'వ్యయం (ఖర్చులు)' : 'Vyayam (Expenses)'}</small>
              <strong>${k.vyayam}</strong>
              <div class="kandaya-bar"><span style="width:${Math.round((k.vyayam / 14) * 100)}%"></span></div>
            </div>
            <div class="kandaya-box is-honor">
              <small>${lang === 'te' ? 'రాజపూజ్యం (గౌరవం)' : 'Rajapoojyam (Honor)'}</small>
              <strong>${k.rajapoojyam}</strong>
              <div class="kandaya-bar"><span style="width:${Math.round((k.rajapoojyam / 7) * 100)}%"></span></div>
            </div>
            <div class="kandaya-box is-caution">
              <small>${lang === 'te' ? 'అవమానం (జాగ్రత్త)' : 'Avamanam (Caution)'}</small>
              <strong>${k.avamanam}</strong>
              <div class="kandaya-bar"><span style="width:${Math.round((k.avamanam / 7) * 100)}%"></span></div>
            </div>
          </div>

          <p class="kandaya-summary is-${k.finStatus === 'good' && k.honStatus !== 'warn' ? 'good' : k.finStatus === 'warn' ? 'warn' : 'mid'}">
            ${lang === 'te' ? k.summaryTe : k.summaryEn}
          </p>

          ${showFullTable ? `
            <details class="graha-details" style="margin-top:0.65rem">
              <summary>${lang === 'te' ? `అన్ని 12 రాశుల ${yrData.labelTe} పట్టిక చూడండి` : `View All 12 Rashis — ${yrData.labelEn}`}</summary>
              <div class="match-table-wrap" style="margin-top:0.5rem">
                <table class="match-table pp-table">
                  <thead>
                    <tr>
                      <th>${lang === 'te' ? 'రాశి' : 'Rashi'}</th>
                      <th>${lang === 'te' ? 'ఆదాయం' : 'Aadayam'}</th>
                      <th>${lang === 'te' ? 'వ్యయం' : 'Vyayam'}</th>
                      <th>${lang === 'te' ? 'రాజపూజ్యం' : 'Rajapoojyam'}</th>
                      <th>${lang === 'te' ? 'అవమానం' : 'Avamanam'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${yrData.values.map((v, i) => `
                      <tr class="${i === rashiIdx ? 'kandaya-row-active' : ''}">
                        <td><strong>${lang === 'te' ? RASHIS[i].te : RASHIS[i].en}</strong></td>
                        <td>${v[0]}</td><td>${v[1]}</td><td>${v[2]}</td><td>${v[3]}</td>
                      </tr>`).join('')}
                  </tbody>
                </table>
              </div>
            </details>` : ''}
        </div>`;
    };
    let birthPickerTarget = 'finder'; // 'finder' | 'bride' | 'groom'
    let bride = {
      name: 'Bride',
      dob: '1999-04-12',
      tob: '09:15',
      loc: { ...engine.CITIES[1] } // Vijayawada, AP
    };
    let groom = {
      name: 'Groom',
      dob: '1996-11-08',
      tob: '11:30',
      loc: { ...engine.CITIES[0] } // Hyderabad, TS
    };
    // Safe time parser (avoids hh || 12 bug where 00:xx AM midnight jumped to 12:xx PM!)
    const parseTob = (tobStr) => {
      const parts = String(tobStr || '12:00').split(':');
      const hh = Number(parts[0]);
      const mm = Number(parts[1]);
      return {
        hh: Number.isFinite(hh) && parts[0] !== '' ? Math.max(0, Math.min(23, hh)) : 12,
        mm: Number.isFinite(mm) && parts[1] !== '' ? Math.max(0, Math.min(59, mm)) : 0
      };
    };

    // Load shareable Match Making URL params (?tab=match&bn=&bd=&bt=&blat=&blon=&btz=&gn=&gd=&gt=&glat=&glon=&gtz=)
    let matchShareCopied = false;
    try {
      const qs = new URLSearchParams(window.location.search || '');
      if (qs.get('tab') === 'match') activeTab = 'match';
      const applySide = (prefix, prof) => {
        const nm = qs.get(prefix + 'n');
        const db = qs.get(prefix + 'd');
        const tb = qs.get(prefix + 't');
        const la = Number(qs.get(prefix + 'lat'));
        const lo = Number(qs.get(prefix + 'lon'));
        const tz = Number(qs.get(prefix + 'tz'));
        const lbl = qs.get(prefix + 'loc');
        if (nm) prof.name = nm.slice(0, 32);
        if (db && /^\d{4}-\d{2}-\d{2}$/.test(db)) prof.dob = db;
        if (tb && /^\d{2}:\d{2}$/.test(tb)) prof.tob = tb;
        if (qs.get(prefix + 'lat') !== null && Number.isFinite(la) && Number.isFinite(lo)) {
          prof.loc = { label: (lbl || `${la.toFixed(2)}°, ${lo.toFixed(2)}°`).slice(0, 48), lat: la, lon: lo, tz: Number.isFinite(tz) ? tz : 5.5 };
        }
      };
      applySide('b', bride);
      applySide('g', groom);
    } catch { /* ignore */ }

    // Initial Nakshatra/Rashi synced from birth profiles
    const syncFromProfile = (prof) => {
      const [yy, mm, dd] = (prof.dob || '').split('-').map(Number);
      const { hh, mm: mn } = parseTob(prof.tob);
      if (!yy || !mm || !dd) return null;
      return engine.computeChart(yy, mm, dd, hh, mn, prof.loc);
    };
    let brideChart = syncFromProfile(bride);
    let groomChart = syncFromProfile(groom);
    let brideNak = brideChart?.moment?.ni ?? 3;
    let brideRashi = brideChart?.moment?.moonRashiIdx ?? 1;
    let groomNak = groomChart?.moment?.ni ?? 11;
    let groomRashi = groomChart?.moment?.moonRashiIdx ?? 5;

    const getTargetLoc = () => birthPickerTarget === 'bride' ? bride.loc : birthPickerTarget === 'groom' ? groom.loc : finderLoc;
    const setTargetLoc = (loc) => {
      if (birthPickerTarget === 'bride') {
        bride.loc = { ...loc };
        brideChart = syncFromProfile(bride);
        if (brideChart) { brideNak = brideChart.moment.ni; brideRashi = brideChart.moment.moonRashiIdx; }
      } else if (birthPickerTarget === 'groom') {
        groom.loc = { ...loc };
        groomChart = syncFromProfile(groom);
        if (groomChart) { groomNak = groomChart.moment.ni; groomRashi = groomChart.moment.moonRashiIdx; }
      } else {
        saveBirthLoc(loc);
      }
    };

    // Classic South Indian 10-Porutham (Dashakoota) helper tables
    const RAJJU_GROUP = [0,1,2,3,4,4,3,2,1, 0,1,2,3,4,4,3,2,1, 0,1,2,3,4,4,3,2,1]; // 0=Foot,1=Thigh,2=Stomach,3=Neck,4=Head
    const RAJJU_NAMES = { en: ['Pada (Foot)', 'Ooru (Thigh)', 'Udara (Stomach)', 'Kanta (Neck)', 'Sira (Head)'], te: ['పాద', 'ఊరు', 'ఉదర', 'కంఠ', 'శిరో'] };
    const VEDHA_PAIRS = [[0,17],[1,16],[2,15],[3,14],[4,22],[5,21],[6,20],[7,19],[8,18],[9,26],[10,25],[11,24],[12,23]];

    const computeDashakoota = (bR, bN, gR, gN, lang) => {
      const distNak = ((gN - bN + 27) % 27) + 1;
      const distRasi = ((gR - bR + 12) % 12) + 1;
      // 1. Dina (Tara)
      const dinaGood = ![3, 5, 7].includes(distNak % 9);
      // 2. Gana
      const bG = NAK_GANA[bN];
      const gG = NAK_GANA[gN];
      const ganaGood = bG === gG || (bG === 1 && gG === 0) || (bG === 0 && gG === 1);
      // 3. Mahendra
      const mahendraGood = [4, 7, 10, 13, 16, 19, 22, 25].includes(distNak);
      // 4. Stree Deergha
      const streeGood = distNak > 13;
      // 5. Yoni
      const yoniScore = YONI_MATRIX[NAK_YONI[bN]][NAK_YONI[gN]];
      const yoniGood = yoniScore >= 2;
      // 6. Rasi
      const rasiGood = distRasi >= 7 || distRasi === 1;
      // 7. Rasyadhipathi (Lord friendship)
      const lRel = PLANET_REL[RASHIS[bR].lordIdx][RASHIS[gR].lordIdx] + PLANET_REL[RASHIS[gR].lordIdx][RASHIS[bR].lordIdx];
      const lordGood = lRel >= 0;
      // 8. Vasya
      const vasyaGood = VASHYA_MATRIX[RASHIS[bR].vashya][RASHIS[gR].vashya] >= 1;
      // 9. Rajju (critical South Indian porutham)
      const bRaj = RAJJU_GROUP[bN];
      const gRaj = RAJJU_GROUP[gN];
      const rajjuGood = bRaj !== gRaj;
      // 10. Vedha
      const vedhaBad = VEDHA_PAIRS.some(([a, b]) => (a === bN && b === gN) || (a === gN && b === bN));

      const items = [
        { name: lang === 'te' ? 'దిన పొంతన' : 'Dina', ok: dinaGood, note: lang === 'te' ? 'ఆరోగ్యం & ఆయుష్షు' : 'Health & longevity' },
        { name: lang === 'te' ? 'గణ పొంతన' : 'Gana', ok: ganaGood, note: lang === 'te' ? 'స్వభావం & సామరస్యం' : 'Temperament' },
        { name: lang === 'te' ? 'మహేంద్ర పొంతన' : 'Mahendra', ok: mahendraGood, note: lang === 'te' ? 'సంతానం & ఐశ్వర్యం' : 'Progeny & wealth' },
        { name: lang === 'te' ? 'స్త్రీ దీర్ఘం' : 'Stree Deergha', ok: streeGood, note: lang === 'te' ? 'సౌభాగ్యం & శ్రేయస్సు' : 'Well-being' },
        { name: lang === 'te' ? 'యోని పొంతన' : 'Yoni', ok: yoniGood, note: `${yoniScore}/4` },
        { name: lang === 'te' ? 'రాశి పొంతన' : 'Rasi', ok: rasiGood, note: lang === 'te' ? `${distRasi}వ భావం` : `${distRasi}th house` },
        { name: lang === 'te' ? 'రాశ్యాధిపతి' : 'Rasyadhipathi', ok: lordGood, note: lang === 'te' ? 'కుటుంబ స్నేహం' : 'Family harmony' },
        { name: lang === 'te' ? 'వశ్య పొంతన' : 'Vasya', ok: vasyaGood, note: lang === 'te' ? 'పరస్పర ఆకర్షణ' : 'Mutual attraction' },
        { name: lang === 'te' ? 'రజ్జు పొంతన' : 'Rajju ★', ok: rajjuGood, note: rajjuGood ? `${RAJJU_NAMES[lang][bRaj]} / ${RAJJU_NAMES[lang][gRaj]}` : (lang === 'te' ? `${RAJJU_NAMES[lang][bRaj]} (సమానం)` : `${RAJJU_NAMES[lang][bRaj]} (Same)`) },
        { name: lang === 'te' ? 'వేధ పొంతన' : 'Vedha', ok: !vedhaBad, note: vedhaBad ? (lang === 'te' ? 'దోష జత' : 'Dosha pair') : (lang === 'te' ? 'శుభం (దోషం లేదు)' : 'Clear') }
      ];
      return { items, score: items.filter((i) => i.ok).length, rajjuDosha: !rajjuGood, vedhaDosha: vedhaBad };
    };

    // Kuja Dosha (Manglik) evaluation from Lagna, Moon & Venus
    const KUJA_HOUSES = new Set([1, 2, 4, 7, 8, 12]);
    const evalKujaDosha = (chart) => {
      if (!chart) return { hasDosha: false, cancelled: false, details: [] };
      const byId = Object.fromEntries(chart.bodies.map((b) => [b.id, b]));
      const mars = byId.mars;
      const lagna = byId.lagna;
      const moon = byId.moon;
      const venus = byId.venus;
      const houseFrom = (ref) => ((mars.rashiIdx - ref.rashiIdx + 12) % 12) + 1;
      const hL = houseFrom(lagna);
      const hM = houseFrom(moon);
      const hV = houseFrom(venus);
      const dL = KUJA_HOUSES.has(hL);
      const dM = KUJA_HOUSES.has(hM);
      const dV = KUJA_HOUSES.has(hV);
      // Mars own/exalted sign cancellation (Mesha 0, Vrishchika 7, Makara 9)
      const ownOrExalted = [0, 7, 9].includes(mars.rashiIdx);
      const hasDosha = dL || dM;
      const strength = (dL && dM) ? 'high' : (dL || dM) ? 'mild' : 'none';
      return { hasDosha, dL, dM, dV, hL, hM, hV, ownOrExalted, strength, marsRashi: mars.rashiEn, marsRashiTe: mars.rashiTe };
    };

    // Formatting helpers matching classic parchment Kundali center typography
    const MONTH_FULL_EN = ['January','February','March','April','May','June','July','August','September','October','November','December'];
    const MONTH_FULL_TE = ['జనవరి','ఫిబ్రవరి','మార్చి','ఏప్రిల్','మే','జూన్','జూలై','ఆగస్టు','సెప్టెంబర్','అక్టోబర్','నవంబర్','డిసెంబర్'];
    const fmtBirthDateLine = (dobStr) => {
      const [yy, mm, dd] = (dobStr || '').split('-').map(Number);
      if (!yy || !mm || !dd) return '';
      const mList = getLang() === 'te' ? MONTH_FULL_TE : MONTH_FULL_EN;
      return `${String(dd).padStart(2, '0')} - ${mList[mm - 1]} - ${yy}`;
    };
    const fmtBirthTimeLine = (tobStr) => {
      const [hh, mm] = (tobStr || '12:00').split(':').map(Number);
      const h = hh || 0;
      const ap = h < 12 ? 'AM' : 'PM';
      const h12 = h % 12 || 12;
      return `${String(h12).padStart(2, '0')} : ${String(mm || 0).padStart(2, '0')} : 00 ${ap}`;
    };

    // Real cleaned deity watermark artwork extracted from user's vedicastro-kundali-exact.zip
    const GANESHA_IMG = 'images/astro/ganesha-clean.webp';
    const SHIVA_IMG = 'images/astro/shiva-clean.webp';
    const WATERMARK_SVG = `<img class="va-deity-wm" src="${GANESHA_IMG}" alt="" aria-hidden="true">`;

    const formatPlanetCode = (p, lang) => {
      const code = lang === 'te' ? p.shortTe : (p.id === 'lagna' ? 'Asc' : p.short);
      const rMark = p.isRetro && p.id !== 'rahu' && p.id !== 'ketu' ? '(R)' : '';
      const cMark = p.isCombust ? '*' : '';
      return `${code}${rMark}${cMark}`;
    };

    const renderRegionTabs = (lang) => `
      <div class="pk-region-tabs no-print" role="tablist" aria-label="Chart region style">
        <button type="button" role="tab" class="pk-reg-btn ${chartStyle === 'north' ? 'is-active' : ''}" data-chart-style="north">${lang === 'te' ? 'ఉత్తర భారత' : 'North indian'}</button>
        <button type="button" role="tab" class="pk-reg-btn ${chartStyle === 'south' ? 'is-active' : ''}" data-chart-style="south">${lang === 'te' ? 'దక్షిణ భారత' : 'South indian'}</button>
        <button type="button" role="tab" class="pk-reg-btn ${chartStyle === 'east' ? 'is-active' : ''}" data-chart-style="east">${lang === 'te' ? 'తూర్పు భారత' : 'East indian'}</button>
      </div>`;

    // 1. SOUTH INDIAN PARCHMENT CHART (Exact 1:1 square, fixed signs, double-slash Lagna, Rashi & Nakshatram inside)
    const renderSouthKundali = (chart, meta, mode, lang) => {
      if (!chart) return '';
      const layout = [
        [11, 0, 1, 2],
        [10, null, null, 3],
        [9, null, null, 4],
        [8, 7, 6, 5]
      ];
      const byBox = Array.from({ length: 12 }, () => []);
      let lagnaBox = 0;
      const divNum = typeof mode === 'number' ? mode : (mode === 'd9' ? 9 : 1);
      const ve = getVedic();
      for (const b of chart.bodies) {
        const box = (divNum === 1) ? b.rashiIdx : (divNum === 9 ? b.d9Idx : (ve ? ve.vargaSign(b.sid, divNum) : b.rashiIdx));
        if (b.id === 'lagna') lagnaBox = box;
        byBox[box].push(b);
      }
      const modeTitle = divNum === 9 ? (lang === 'te' ? 'నవాంశ (D-9)' : 'Navamsa (D-9)')
        : divNum === 1 ? (lang === 'te' ? 'రాశి (D-1)' : 'Rasi (D-1)')
        : `D-${divNum}`;
      const cells = [];
      for (let r = 0; r < 4; r += 1) {
        for (let c = 0; c < 4; c += 1) {
          const signIdx = layout[r][c];
          if (r === 1 && c === 1) {
            cells.push(`
              <div class="pk-center">
                ${WATERMARK_SVG}
                <div class="pk-center__text">
                  <span class="pk-mode-pill">${modeTitle}</span>
                  ${meta.personName ? `<span class="pk-person">${meta.personName}</span>` : ''}
                  ${meta.dateLine ? `<span class="pk-dt">${meta.dateLine}</span>` : ''}
                  ${meta.timeLine ? `<span class="pk-dt">${meta.timeLine}</span>` : ''}
                  ${meta.rashiLabel ? `<strong class="pk-rashi">${lang === 'te' ? 'రాశి:' : 'Rasi:'} ${meta.rashiLabel}</strong>` : ''}
                  ${meta.nakLabel ? `<span class="pk-nak">${lang === 'te' ? 'నక్షత్రం:' : 'Nak:'} ${meta.nakLabel}</span>` : ''}
                </div>
              </div>`);
          } else if (signIdx === null) {
            continue;
          } else {
            const isLagna = signIdx === lagnaBox;
            const planets = byBox[signIdx];
            cells.push(`
              <div class="pk-cell ${isLagna ? 'is-lagna' : ''}">
                <span class="pk-num">${signIdx + 1}</span>
                ${isLagna ? `<span class="pk-lagna-slash" aria-hidden="true"></span>` : ''}
                <div class="pk-planets">
                  ${planets.map((p) => `<span class="pk-pl" title="${p.en}: ${p.rashiEn} ${p.degStr} · ${p.nakEn} P${p.pada}${p.isRetro ? ' (R)' : ''}${p.isCombust ? ' (Combust)' : ''}">${formatPlanetCode(p, lang)}</span>`).join('')}
                </div>
              </div>`);
          }
        }
      }
      return `
        <div class="pk-frame">
          <div class="pk-south-grid">${cells.join('')}</div>
          <span class="pk-brand">${lang === 'te' ? 'ది హుస్సేన్ · జ్యోతిష్యం' : 'The Hussain · Jyotishyam'}</span>
        </div>`;
    };

    // 2. NORTH INDIAN PARCHMENT DIAMOND CHART (Fixed houses 1-12 anti-clockwise, rotating Rashi 1-12)
    const NORTH_SLOTS = [
      { h: 1,  rn: [160, 134], pl: [160, 74]  },
      { h: 2,  rn: [96,  60],  pl: [80,  32]  },
      { h: 3,  rn: [60,  98],  pl: [32,  82]  },
      { h: 4,  rn: [130, 164], pl: [74,  160] },
      { h: 5,  rn: [60,  228], pl: [32,  240] },
      { h: 6,  rn: [96,  264], pl: [80,  290] },
      { h: 7,  rn: [160, 192], pl: [160, 248] },
      { h: 8,  rn: [224, 264], pl: [240, 290] },
      { h: 9,  rn: [260, 228], pl: [288, 240] },
      { h: 10, rn: [190, 164], pl: [246, 160] },
      { h: 11, rn: [260, 98],  pl: [288, 82]  },
      { h: 12, rn: [224, 60],  pl: [240, 32]  }
    ];
    const renderNorthKundali = (chart, meta, mode, lang) => {
      if (!chart) return '';
      const lagnaBody = chart.bodies.find((b) => b.id === 'lagna');
      const divNum = typeof mode === 'number' ? mode : (mode === 'd9' ? 9 : 1);
      const ve = getVedic();
      const signFor = (b) => (divNum === 1) ? b.rashiIdx : (divNum === 9 ? b.d9Idx : (ve ? ve.vargaSign(b.sid, divNum) : b.rashiIdx));
      const lagnaSign = signFor(lagnaBody);
      const byHouse = Array.from({ length: 13 }, () => []);
      for (const b of chart.bodies) {
        if (b.id === 'lagna') continue;
        const s = signFor(b);
        const h = ((s - lagnaSign + 12) % 12) + 1;
        byHouse[h].push(b);
      }
      const modeTitle = divNum === 9 ? (lang === 'te' ? 'నవాంశ' : 'Navamsa') : divNum === 1 ? (lang === 'te' ? 'రాశి' : 'Rasi') : `D-${divNum}`;
      const nodes = NORTH_SLOTS.map((slot) => {
        const signNum = ((lagnaSign + slot.h - 1) % 12) + 1;
        const pls = byHouse[slot.h];
        const lines = [];
        for (let i = 0; i < pls.length; i += 2) {
          lines.push(pls.slice(i, i + 2).map((p) => formatPlanetCode(p, lang)).join(' '));
        }
        const startY = slot.pl[1] - ((lines.length - 1) * 7.5);
        return `
          <text x="${slot.rn[0]}" y="${slot.rn[1]}" class="pk-svg-num" text-anchor="middle">${signNum}</text>
          ${lines.map((ln, idx) => `<text x="${slot.pl[0]}" y="${startY + idx * 15}" class="pk-svg-pl" text-anchor="middle">${ln}</text>`).join('')}`;
      }).join('');

      return `
        <div class="pk-frame">
          <div class="pk-north-wrap">
            <svg viewBox="0 0 320 320" class="pk-svg" role="img" aria-label="North Indian ${modeTitle} chart">
              <rect x="2" y="2" width="316" height="316" fill="none" stroke="#c58b2c" stroke-width="2"/>
              <image href="${SHIVA_IMG}" x="98" y="96" width="124" height="136" preserveAspectRatio="xMidYMid meet" class="va-shiva-wm"/>
              <line x1="2" y1="2" x2="318" y2="318" stroke="#c58b2c" stroke-width="1.6"/>
              <line x1="318" y1="2" x2="2" y2="318" stroke="#c58b2c" stroke-width="1.6"/>
              <polygon points="160,2 318,160 160,318 2,160" fill="none" stroke="#c58b2c" stroke-width="1.8"/>
              ${nodes}
            </svg>
            <div class="pk-north-badge">
              <span>D-${divNum}${meta.rashiLabel ? ` · <strong>${meta.rashiLabel}</strong>` : ''}${meta.nakLabel ? ` · ${meta.nakLabel}` : ''}</span>
            </div>
          </div>
          <span class="pk-brand">${lang === 'te' ? 'ది హుస్సేన్ · జ్యోతిష్యం' : 'The Hussain · Jyotishyam'}</span>
        </div>`;
    };

    // 3. EAST INDIAN PARCHMENT CHART (Bengali/Odia/Assamese 3x3 fixed anti-clockwise with corner triangles)
    const EAST_SLOTS = {
      0:  { rn: [112, 16],  pl: [160, 56]  }, // Mesha (1) top-center
      1:  { rn: [34,  16],  pl: [62,  32]  }, // Vrishabha (2) top-left upper
      2:  { rn: [14,  38],  pl: [28,  72]  }, // Mithuna (3) top-left left
      3:  { rn: [14,  122], pl: [54,  164] }, // Karkataka (4) mid-left
      4:  { rn: [14,  234], pl: [28,  258] }, // Simha (5) bottom-left left
      5:  { rn: [34,  308], pl: [62,  294] }, // Kanya (6) bottom-left lower
      6:  { rn: [112, 234], pl: [160, 272] }, // Tula (7) bottom-center
      7:  { rn: [280, 308], pl: [256, 294] }, // Vrishchika (8) bottom-right lower
      8:  { rn: [306, 234], pl: [290, 258] }, // Dhanu (9) bottom-right right
      9:  { rn: [226, 122], pl: [266, 164] }, // Makara (10) mid-right
      10: { rn: [306, 38],  pl: [290, 72]  }, // Kumbha (11) top-right right
      11: { rn: [280, 16],  pl: [256, 32]  }  // Meena (12) top-right upper
    };
    const renderEastKundali = (chart, meta, mode, lang) => {
      if (!chart) return '';
      const byBox = Array.from({ length: 12 }, () => []);
      const divNum = typeof mode === 'number' ? mode : (mode === 'd9' ? 9 : 1);
      const ve = getVedic();
      for (const b of chart.bodies) {
        const box = (divNum === 1) ? b.rashiIdx : (divNum === 9 ? b.d9Idx : (ve ? ve.vargaSign(b.sid, divNum) : b.rashiIdx));
        byBox[box].push(b);
      }
      const modeTitle = divNum === 9 ? (lang === 'te' ? 'నవాంశ' : 'Navamsa') : divNum === 1 ? (lang === 'te' ? 'రాశి' : 'Rasi') : `D-${divNum}`;
      const nodes = Object.entries(EAST_SLOTS).map(([sIdx, slot]) => {
        const signNum = Number(sIdx) + 1;
        const pls = byBox[Number(sIdx)];
        const lines = [];
        const perLine = [0, 3, 6, 9].includes(Number(sIdx)) ? 2 : 1;
        for (let i = 0; i < pls.length; i += perLine) {
          lines.push(pls.slice(i, i + perLine).map((p) => formatPlanetCode(p, lang)).join(' '));
        }
        const startY = slot.pl[1] - ((lines.length - 1) * 6.5);
        return `
          <text x="${slot.rn[0]}" y="${slot.rn[1]}" class="pk-svg-num is-east" text-anchor="middle">${signNum}</text>
          ${lines.map((ln, idx) => `<text x="${slot.pl[0]}" y="${startY + idx * 12.5}" class="pk-svg-pl is-east" text-anchor="middle">${ln}</text>`).join('')}`;
      }).join('');

      return `
        <div class="pk-frame">
          <div class="pk-east-wrap">
            ${WATERMARK_SVG}
            <div class="pk-east-center">
              <div class="pk-center__text">
                <span class="pk-mode-pill">D-${divNum}</span>
                ${meta.personName ? `<span class="pk-person">${meta.personName}</span>` : ''}
                ${meta.rashiLabel ? `<strong class="pk-rashi">${meta.rashiLabel}</strong>` : ''}
                ${meta.nakLabel ? `<span class="pk-nak">${meta.nakLabel}</span>` : ''}
              </div>
            </div>
            <svg viewBox="0 0 320 320" class="pk-svg" role="img" aria-label="East Indian ${modeTitle} chart">
              <rect x="2" y="2" width="316" height="316" fill="none" stroke="rgba(139,98,50,0.5)" stroke-width="1.3"/>
              <line x1="106" y1="2" x2="106" y2="318" stroke="rgba(139,98,50,0.55)" stroke-width="1.2"/>
              <line x1="214" y1="2" x2="214" y2="318" stroke="rgba(139,98,50,0.55)" stroke-width="1.2"/>
              <line x1="2" y1="106" x2="318" y2="106" stroke="rgba(139,98,50,0.55)" stroke-width="1.2"/>
              <line x1="2" y1="214" x2="318" y2="214" stroke="rgba(139,98,50,0.55)" stroke-width="1.2"/>
              <line x1="2" y1="2" x2="106" y2="106" stroke="rgba(139,98,50,0.55)" stroke-width="1.1"/>
              <line x1="318" y1="2" x2="214" y2="106" stroke="rgba(139,98,50,0.55)" stroke-width="1.1"/>
              <line x1="2" y1="318" x2="106" y2="214" stroke="rgba(139,98,50,0.55)" stroke-width="1.1"/>
              <line x1="318" y1="318" x2="214" y2="214" stroke="rgba(139,98,50,0.55)" stroke-width="1.1"/>
              ${nodes}
            </svg>
          </div>
          <span class="pk-brand">${lang === 'te' ? 'ది హుస్సేన్ · జ్యోతిష్యం' : 'The Hussain · Jyotishyam'}</span>
        </div>`;
    };

    const renderKundali = (chart, meta, mode, lang) => {
      if (chartStyle === 'north') return renderNorthKundali(chart, meta, mode, lang);
      if (chartStyle === 'east') return renderEastKundali(chart, meta, mode, lang);
      return renderSouthKundali(chart, meta, mode, lang);
    };

    // AstroSage planetposition.asp-style single chart Planetary Position Table (with Parashari Dignity)
    const renderPlanetPosTable = (chart, lang) => {
      if (!chart) return '';
      const ve = getVedic();
      return `
        <div class="match-table-wrap" style="margin-top:0.85rem">
          <table class="match-table pp-table">
            <thead>
              <tr>
                <th>${lang === 'te' ? 'గ్రహం' : 'Planet'}</th>
                <th>R / C</th>
                <th>${lang === 'te' ? 'రాశి' : 'Sign'}</th>
                <th>${lang === 'te' ? 'రాశ్యాధిపతి' : 'Sign Lord'}</th>
                <th>${lang === 'te' ? 'డిగ్రీలు' : 'Degree'}</th>
                <th>${lang === 'te' ? 'నక్షత్రం' : 'Nakshatra'}</th>
                <th>${lang === 'te' ? 'నక్షత్రాధిపతి' : 'Nak Lord'}</th>
                <th>${lang === 'te' ? 'పాదం' : 'Pada'}</th>
                <th>${lang === 'te' ? 'భావం' : 'House'}</th>
                <th>${lang === 'te' ? 'బలం' : 'Dignity'}</th>
                <th>D-9</th>
              </tr>
            </thead>
            <tbody>
              ${chart.bodies.map((b) => {
                const dig = ve ? ve.getDignity(b.id, b.rashiIdx) : { key: 'neutral', en: '—', te: '—' };
                const isVarg = b.id !== 'lagna' && b.rashiIdx === b.d9Idx;
                return `
                <tr>
                  <td><strong>${lang === 'te' ? b.te : b.en}</strong></td>
                  <td class="pp-flags">
                    ${b.isRetro ? `<span class="pp-tag is-r" title="${lang === 'te' ? 'వక్రి' : 'Retrograde'}">R</span>` : ''}
                    ${b.isCombust ? `<span class="pp-tag is-c" title="${lang === 'te' ? 'అస్తంగతం' : 'Combust'}">C</span>` : ''}
                    ${isVarg ? `<span class="pp-tag is-v" title="${lang === 'te' ? 'వర్గోత్తమ (D-1 & D-9 ఒకే రాశి)' : 'Vargottama (same sign in D-1 & D-9)'}">V</span>` : ''}
                    ${!b.isRetro && !b.isCombust && !isVarg ? '—' : ''}
                  </td>
                  <td>${lang === 'te' ? b.rashiTe : b.rashiEn}</td>
                  <td>${lang === 'te' ? b.signLordTe : b.signLordEn}</td>
                  <td class="pp-deg">${b.degStr}</td>
                  <td>${lang === 'te' ? b.nakTe : b.nakEn}</td>
                  <td>${lang === 'te' ? b.nakLordTe : b.nakLordEn}</td>
                  <td>${b.pada}</td>
                  <td>${b.house}</td>
                  <td>${dig.key !== 'neutral' ? `<span class="ve-dignity is-${dig.key}">${lang === 'te' ? dig.te : dig.en}</span>` : '—'}</td>
                  <td>${lang === 'te' ? b.d9Te : b.d9En}</td>
                </tr>`;
              }).join('')}
            </tbody>
          </table>
        </div>
        <p class="pp-legend">${lang === 'te'
          ? `<strong>R</strong> = వక్రి · <strong>C</strong> / <strong>*</strong> = అస్తంగతం (సూర్య సామీప్యం) · <strong>V</strong> = వర్గోత్తమ (D-1 & D-9 ఒకే రాశి) · లాహిరి అయనాంశం: ${chart.ayanamsa.toFixed(4)}°`
          : `<strong>R</strong> = Retrograde (వక్రి) · <strong>C</strong> / <strong>*</strong> = Combust near Sun (అస్తంగతం) · <strong>V</strong> = Vargottama (D-1 = D-9) · Lahiri Ayanamsa: ${chart.ayanamsa.toFixed(4)}° (ELP2000 + Δψ)`}</p>`;
    };

    // Kept placeholder removed (replaced by parchment renderSouthKundali above)

    const renderRasiTab = (todayM, lang, ui) => {
      const selR = RASHIS[selectedRasiIdx];
      const house = ((todayM.moonRashiIdx - selR.idx + 12) % 12) + 1;
      const g = GOCHARA[house];
      const ve = getVedic();
      const todayChart = engine.computeChart(now.getFullYear(), now.getMonth() + 1, now.getDate(), 12, 0, activeLocation);
      const satR = todayChart?.bodies?.find((b) => b.id === 'saturn')?.rashiIdx ?? 11;
      const jupR = todayChart?.bodies?.find((b) => b.id === 'jupiter')?.rashiIdx ?? 3;
      const pPhal = (ve && rasiPeriod !== 'daily') ? ve.getPeriodPhalalu(selectedRasiIdx, rasiPeriod, todayM, satR, jupR) : null;
      const dispStars = pPhal ? pPhal.score : g.stars;
      const dispTone = pPhal ? pPhal.tone : g.tone;
      const starsStr = '★'.repeat(dispStars) + '☆'.repeat(5 - dispStars);

      return `
        <div class="astro-transit-bar">
          <span><strong>${ui.todayTransit}:</strong></span>
          <span>${ui.moonIn} <strong>${lang === 'te' ? todayM.moonRashiTe : todayM.moonRashiShort}</strong> (${lang === 'te' ? todayM.nakTe : todayM.nakEn})</span>
          <span>${ui.sunIn} <strong>${lang === 'te' ? todayM.sunRashiTe : todayM.sunRashiEn.split(' ')[0]}</strong></span>
          <span>${ui.tithi}: <strong>${lang === 'te' ? `${todayM.pkt} ${todayM.tithiTe}` : `${todayM.pk} ${todayM.tithiEn}`}</strong></span>
        </div>

        <div class="rasi-period-tabs" role="tablist" aria-label="Horoscope period">
          <button type="button" role="tab" class="rasi-period-btn ${rasiPeriod === 'daily' ? 'is-active' : ''}" data-period="daily">${lang === 'te' ? 'రోజువారీ' : 'Daily'}</button>
          <button type="button" role="tab" class="rasi-period-btn ${rasiPeriod === 'monthly' ? 'is-active' : ''}" data-period="monthly">${lang === 'te' ? 'ఈ నెల' : 'This Month'}</button>
          <button type="button" role="tab" class="rasi-period-btn ${rasiPeriod === 'yearly' ? 'is-active' : ''}" data-period="yearly">${lang === 'te' ? '2027 వార్షికం' : 'Yearly (2027)'}</button>
        </div>

        <div class="rasi-detail">
          <div class="rasi-detail__head">
            <div class="rasi-glyph is-lg"><svg viewBox="0 0 24 24" aria-hidden="true">${selR.svg}</svg></div>
            <div>
              <h3>${lang === 'te' ? `${selR.te} రాశి` : `${selR.en} — ${selR.west} (${selR.te})`}</h3>
              <div class="rasi-meta-row">
                <span class="astro-pill is-${dispTone}">${dispTone === 'good' ? ui.favorable : dispTone === 'caution' ? ui.caution : ui.balanced}</span>
                <span class="rasi-stars" aria-label="${dispStars} out of 5 stars">${starsStr}</span>
                <span class="rasi-house">${pPhal ? (lang === 'te' ? pPhal.titleTe : pPhal.titleEn) : `${ui.transitHouse}: #${house}`}</span>
              </div>
            </div>
          </div>
          ${pPhal ? `
            <div class="period-grid">
              <div><strong>${lang === 'te' ? 'ఉద్యోగం & వ్యాపారం' : 'Career & Business'}</strong><p>${lang === 'te' ? pPhal.careerTe : pPhal.careerEn}</p></div>
              <div><strong>${lang === 'te' ? 'ధనం & పొదుపు' : 'Finance & Savings'}</strong><p>${lang === 'te' ? pPhal.financeTe : pPhal.financeEn}</p></div>
              <div><strong>${lang === 'te' ? 'కుటుంబం & శుభకార్యాలు' : 'Family & Celebrations'}</strong><p>${lang === 'te' ? pPhal.familyTe : pPhal.familyEn}</p></div>
              <div><strong>${lang === 'te' ? 'ఆరోగ్యం' : 'Health & Vitality'}</strong><p>${lang === 'te' ? pPhal.healthTe : pPhal.healthEn}</p></div>
            </div>
            <p class="period-lucky"><strong>${lang === 'te' ? pPhal.luckyLabelTe : pPhal.luckyLabelEn}:</strong> ${lang === 'te' ? pPhal.luckyTe : pPhal.luckyEn}</p>
          ` : `
            <p class="rasi-detail__text">${lang === 'te' ? g.te : g.en}</p>
          `}
          <div class="rasi-stats">
            <div><small>${ui.focus}</small><strong>${lang === 'te' ? g.focusTe : g.focusEn}</strong></div>
            <div><small>${ui.rulingLord}</small><strong>${lang === 'te' ? selR.lordTe : selR.lord}</strong></div>
            <div><small>${ui.element}</small><strong>${lang === 'te' ? selR.elTe : selR.el}</strong></div>
            <div><small>${ui.luckyColor}</small><strong>${lang === 'te' ? selR.colorTe : selR.color}</strong></div>
            <div><small>${ui.luckyNum}</small><strong>${selR.num}</strong></div>
          </div>
        </div>

        ${renderKandayaBlock(selectedRasiIdx, lang, true)}

        <p class="astro-subhint">${ui.selectRasi}</p>
        <div class="rasi-grid">
          ${RASHIS.map((r) => {
            const h = ((todayM.moonRashiIdx - r.idx + 12) % 12) + 1;
            const info = GOCHARA[h];
            return `
              <button type="button" class="rasi-card ${r.idx === selectedRasiIdx ? 'is-active' : ''}" data-rasi="${r.idx}">
                <span class="rasi-glyph"><svg viewBox="0 0 24 24" aria-hidden="true">${r.svg}</svg></span>
                <span class="rasi-card__names">
                  <strong>${lang === 'te' ? r.te : r.en}</strong>
                  <small>${lang === 'te' ? r.lordTe : r.west}</small>
                </span>
                <span class="rasi-dot is-${info.tone}" title="${info.tone}"></span>
              </button>`;
          }).join('')}
        </div>`;
    };

    const renderBirthLocDialog = (ui) => {
      let dlg = document.getElementById('birthLocDialog');
      if (!dlg) {
        dlg = document.createElement('dialog');
        dlg.id = 'birthLocDialog';
        dlg.className = 'panch-dialog loc-dialog';
        dlg.setAttribute('closedby', 'any');
        document.body.appendChild(dlg);
        dlg.addEventListener('click', (e) => {
          const r = dlg.getBoundingClientRect();
          if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dlg.close();
        });
      }
      const curLoc = getTargetLoc();
      const targetTitle = birthPickerTarget === 'bride'
        ? (getLang() === 'te' ? 'వధువు జన్మ స్థలం' : "Bride's Place of Birth")
        : birthPickerTarget === 'groom'
          ? (getLang() === 'te' ? 'వరుడి జన్మ స్థలం' : "Groom's Place of Birth")
          : ui.birthLocLabel;
      dlg.innerHTML = `
        <div class="panch-sheet">
          <div class="panch-sheet__head" style="background: linear-gradient(135deg, #4c0519, #7f1d1d)">
            <div>
              <span class="panch-sheet__samv">${targetTitle}</span>
              <h3>${curLoc.label}</h3>
            </div>
            <button type="button" class="panch-sheet__close" id="closeBirthDlg" aria-label="Close">×</button>
          </div>
          <div class="panch-sheet__body">
            <div class="birth-dlg-search">
              <input type="search" id="birthDlgSearchInput" class="astro-input" placeholder="${ui.searchTownPlaceholder}" value="${birthSearchQuery.replace(/"/g, '&quot;')}">
              <button type="button" id="birthDlgSearchBtn" class="btn btn--green">${ui.searchTownBtn}</button>
            </div>
            ${birthSearchStatus ? `<p class="birth-search-status">${birthSearchStatus}</p>` : ''}
            ${birthSearchResults.length ? `
              <div class="birth-results" role="listbox" aria-label="Matching birth places">
                ${birthSearchResults.map((item, idx) => `
                  <button type="button" class="birth-result-item" data-birth-pick="${idx}">
                    <strong>${item.label}</strong>
                    <small>${item.lat.toFixed(2)}°, ${item.lon.toFixed(2)}° · ${engine.formatTz(item.tz)}</small>
                  </button>`).join('')}
              </div>` : ''}

            <div class="birth-chips-head">${getLang() === 'te' ? 'ప్రధాన నగరాలు' : 'Popular Cities'}</div>
            <div class="birth-chips">
              ${engine.CITIES.map((c) => `
                <button type="button" class="birth-chip ${c.id === curLoc.id ? 'is-active' : ''}" data-birth-city="${c.id}">
                  ${c.label}
                </button>`).join('')}
            </div>

            <details class="birth-tz-details">
              <summary>${ui.tzLabel}: <strong>${engine.formatTz(curLoc.tz)}${Math.abs(curLoc.tz - 5.5) < 0.01 ? ' (IST)' : ''}</strong> — ${getLang() === 'te' ? 'మార్చండి' : 'Change manually'}</summary>
              <select id="birthTzSelect" class="astro-input" style="margin-top:0.5rem">
                ${TZ_OPTIONS.map((t) => `<option value="${t}" ${Math.abs(t - curLoc.tz) < 0.01 ? 'selected' : ''}>${engine.formatTz(t)}${t === 5.5 ? ' (IST)' : ''}</option>`).join('')}
              </select>
            </details>
          </div>
        </div>`;

      dlg.querySelector('#closeBirthDlg')?.addEventListener('click', () => dlg.close());

      dlg.querySelectorAll('[data-birth-city]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const city = engine.CITIES.find((c) => c.id === btn.dataset.birthCity);
          if (city) {
            setTargetLoc({ ...city });
            birthSearchResults = [];
            birthSearchStatus = '';
            dlg.close();
            render();
          }
        });
      });

      dlg.querySelector('#birthTzSelect')?.addEventListener('change', (e) => {
        const tzVal = Number(e.target.value);
        if (!Number.isNaN(tzVal)) {
          setTargetLoc({ ...getTargetLoc(), tz: tzVal });
          renderBirthLocDialog(ui);
          render();
        }
      });

      const doSearch = async () => {
        const q = (dlg.querySelector('#birthDlgSearchInput')?.value || '').trim();
        birthSearchQuery = q;
        if (!q) return;
        birthSearchStatus = ui.searching;
        birthSearchResults = [];
        renderBirthLocDialog(ui);
        try {
          const url = `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&limit=5&q=${encodeURIComponent(q)}`;
          const res = await fetch(url);
          const data = await res.json();
          if (Array.isArray(data) && data.length) {
            birthSearchResults = data.map((item) => {
              const a = item.address || {};
              const town = a.city || a.town || a.village || a.county || item.name || q;
              const region = a.state || a.country || '';
              const lat = Number(item.lat);
              const lon = Number(item.lon);
              return {
                id: `custom-${item.place_id}`,
                label: region && region !== town ? `${town}, ${region}` : town,
                lat,
                lon,
                tz: estimateTz(a.country_code, lon)
              };
            });
            birthSearchStatus = '';
          } else {
            birthSearchStatus = ui.noResults;
          }
        } catch {
          birthSearchStatus = ui.noResults;
        }
        renderBirthLocDialog(ui);
      };

      dlg.querySelector('#birthDlgSearchBtn')?.addEventListener('click', doSearch);
      dlg.querySelector('#birthDlgSearchInput')?.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); doSearch(); }
      });
      dlg.querySelectorAll('[data-birth-pick]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const picked = birthSearchResults[Number(btn.dataset.birthPick)];
          if (picked) {
            setTargetLoc(picked);
            birthSearchResults = [];
            birthSearchStatus = '';
            birthSearchQuery = picked.label;
            dlg.close();
            render();
          }
        });
      });

      return dlg;
    };

    // Deep-maroon & gold sidebar icons matching user's uploaded Kundali studio design
    const SIDE_ITEMS = [
      { id: 'rashi',       en: 'Rashi Kundali (D1)',  te: 'రాశి కుండలి (D1)',  svg: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>' },
      { id: 'navamsa',     en: 'Navamsa (D9)',        te: 'నవాంశ (D9)',         svg: '<rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="12" y1="3" x2="12" y2="21"/><circle cx="12" cy="12" r="3"/>' },
      { id: 'planets',     en: 'Planetary Positions', te: 'గ్రహ స్థితి',        svg: '<circle cx="12" cy="12" r="7"/><ellipse cx="12" cy="12" rx="10" ry="3.5" transform="rotate(-25 12 12)"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/>' },
      { id: 'dasha',       en: 'Vimshottari Dasha',   te: 'వింశోత్తరి దశ',     svg: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>' },
      { id: 'ashtaka',     en: 'Ashtakavarga',        te: 'అష్టకవర్గ',          svg: '<path d="M12 3l2.2 4.5L19 8l-3.5 3.4.8 4.8L12 14l-4.3 2.2.8-4.8L5 8l4.8-.5z"/>' },
      { id: 'bhava',       en: 'Bhava Chart',         te: 'భావ చక్రం',          svg: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9L17 7M7 17l-2.1 2.1"/>' },
      { id: 'varga',       en: 'Shodasha Varga',      te: 'షోడశ వర్గ',          svg: '<rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/><line x1="9" y1="3" x2="9" y2="21"/><line x1="15" y1="3" x2="15" y2="21"/>' },
      { id: 'predictions', en: 'Predictions',         te: 'ఫలితాలు & యోగాలు',   svg: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 16l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z"/>' },
      { id: 'remedies',    en: 'Remedies',            te: 'దోషాలు & పరిహారాలు', svg: '<path d="M12 21c4.5-3.2 7-6.6 7-10.5A7 7 0 0 0 5 10.5C5 14.4 7.5 17.8 12 21z"/><circle cx="12" cy="10.5" r="2.2"/>' },
      { id: 'reports',     en: 'Reports & PDF',       te: 'రిపోర్ట్ & PDF',     svg: '<path d="M12 3v12m0 0l-4-4m4 4l4-4"/><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/>' }
    ];

    const renderFinderTab = (lang, ui) => {
      const [y, m, d] = finderDob.split('-').map(Number);
      const { hh, mm } = parseTob(finderTob);
      const res = (y && m && d) ? engine.computeMoment(y, m, d, hh, mm, finderLoc) : null;
      const finderChart = (y && m && d) ? engine.computeChart(y, m, d, hh, mm, finderLoc) : null;
      const ve = getVedic();
      const lagnaB = finderChart?.bodies?.[0];
      const tzTag = Math.abs(finderLoc.tz - 5.5) < 0.01 ? 'IST' : engine.formatTz(finderLoc.tz).replace('UTC', '');
      const meta = {
        personName: '',
        dateLine: fmtBirthDateLine(finderDob),
        timeLine: fmtBirthTimeLine(finderTob),
        rashiLabel: res ? (lang === 'te' ? res.moonRashiTe : res.moonRashiShort) : '',
        nakLabel: res ? `${lang === 'te' ? res.nakTe : res.nakEn} (P${res.pada})` : ''
      };
      const summaryCards = (res && finderChart) ? [
        ['♈', lang === 'te' ? 'లగ్నం' : 'Lagna', lang === 'te' ? lagnaB.rashiTe : lagnaB.rashiEn, lang === 'te' ? '' : `(${RASHIS[lagnaB.rashiIdx].west})`],
        ['☯', lang === 'te' ? 'రాశి' : 'Rashi', lang === 'te' ? res.moonRashiTe : res.moonRashiShort, lang === 'te' ? '' : `(${RASHIS[res.moonRashiIdx].west})`],
        ['☆', lang === 'te' ? 'నక్షత్రం' : 'Nakshatra', lang === 'te' ? res.nakTe : res.nakEn, ''],
        ['⌁', lang === 'te' ? 'పాదం' : 'Pada', String(res.pada), ''],
        ['♧', lang === 'te' ? 'అయనాంశం' : 'Ayanamsa', lang === 'te' ? 'లాహిరి' : 'Lahiri', `(${finderChart.ayanamsa.toFixed(2)}°)`],
        ['▦', ui.tithi, lang === 'te' ? res.tithiTe : `${res.pk} ${res.tithiEn}`, ''],
        ['✿', ui.yogam, lang === 'te' ? res.yogaTe : res.yogaEn, ''],
        ['◉', ui.karanam, lang === 'te' ? res.karanaTe : res.karanaEn, '']
      ] : [];

      const renderChartDashboard = (divNum, titleSuffix = '') => `
        <div class="va-dashboard-grid">
          <article class="va-chart-col">
            <div class="va-ribbon">${lang === 'te' ? 'ఉత్తర భారత కుండలి' : 'North Indian'}${titleSuffix}</div>
            ${renderNorthKundali(finderChart, meta, divNum, lang)}
          </article>
          <article class="va-chart-col">
            <div class="va-ribbon">${chartStyle === 'east' ? (lang === 'te' ? 'తూర్పు భారత కుండలి' : 'East Indian') : (lang === 'te' ? 'దక్షిణ భారత కుండలి' : 'South Indian')}${titleSuffix}</div>
            ${chartStyle === 'east'
              ? renderEastKundali(finderChart, meta, divNum, lang)
              : renderSouthKundali(finderChart, meta, divNum, lang)}
            ${renderRegionTabs(lang)}
          </article>
          <article class="va-planet-card">
            <div class="va-planet-head">
              <h3>${lang === 'te' ? 'గ్రహ స్థితి' : 'Planetary Positions'}</h3>
              <span class="astro-pill is-balanced">D-${divNum}</span>
            </div>
            <div class="va-planet-table-wrap">
              <table class="va-planet-table">
                <thead>
                  <tr>
                    <th>${lang === 'te' ? 'గ్రహం' : 'Planet'}</th>
                    <th>${divNum === 1 ? (lang === 'te' ? 'రాశి' : 'Sign') : `D-${divNum}`}</th>
                    <th>${lang === 'te' ? 'డిగ్రీలు' : 'Degree'}</th>
                    <th>${lang === 'te' ? 'నక్షత్రం' : 'Nakshatra'}</th>
                    <th>P</th>
                  </tr>
                </thead>
                <tbody>
                  ${finderChart.bodies.map((b) => {
                    const sIdx = divNum === 1 ? b.rashiIdx : (divNum === 9 ? b.d9Idx : (ve ? ve.vargaSign(b.sid, divNum) : b.rashiIdx));
                    return `
                      <tr>
                        <td><strong>${lang === 'te' ? b.te : b.en}</strong>${b.isRetro && b.id !== 'rahu' && b.id !== 'ketu' ? ' <span class="pp-tag is-r">R</span>' : ''}${b.isCombust ? ' <span class="pp-tag is-c">C</span>' : ''}</td>
                        <td>${lang === 'te' ? RASHIS[sIdx].te : RASHIS[sIdx].en}</td>
                        <td class="pp-deg">${b.degShort}</td>
                        <td>${lang === 'te' ? b.nakTe : b.nakEn}</td>
                        <td>${b.pada}</td>
                      </tr>`;
                  }).join('')}
                </tbody>
              </table>
            </div>
            <p class="pp-legend" style="margin-top:0.5rem"><strong>${ui.masam}:</strong> ${lang === 'te' ? res.msTe : res.msEn} · <strong>${ui.samv}:</strong> ${lang === 'te' ? res.syTe : res.syEn}</p>
          </article>
        </div>`;

      let panelHtml = '';
      if (res && finderChart && ve) {
        const vim = ve.computeVimshottari(finderDob, finderTob, finderChart.bodies[2].sid, now);
        const yogas = ve.detectYogas(finderChart);
        const todayChart = engine.computeChart(now.getFullYear(), now.getMonth() + 1, now.getDate(), 12, 0, activeLocation);
        const todaySat = todayChart.bodies.find((b) => b.id === 'saturn');
        const sade = ve.computeSadeSati(finderChart.bodies[2].rashiIdx, todaySat.rashiIdx);
        const doshas = ve.detectDoshas(finderChart, sade);
        const avForPred = ve.computeAshtakavarga(finderChart);
        const preds = ve.generatePredictions(finderChart, vim, yogas, sade, lang, avForPred.sav);
        const np = ve.getNakProfile(res.ni);
        const pari = ve.suggestPariharams(doshas, finderChart, vim);
        const a = pari.auspicious;
        const transits = ve.computeGocharaTransits(finderChart, todayChart);
        const strength = ve.computePlanetStrength(finderChart, avForPred.bav);
        const aspects = ve.computeAspects(finderChart);
        const vargIds = new Set(ve.computeVargottama(finderChart));

        const renderStrengthBars = () => `
          <div class="shadbala-list">
            ${strength.map((s) => `
              <div class="shadbala-row is-${s.tier}">
                <div class="shadbala-meta">
                  <strong>${lang === 'te' ? s.te : s.en}</strong>
                  <span>${s.score}/100 · ${lang === 'te' ? s.labelTe : s.labelEn}</span>
                </div>
                <div class="shadbala-track"><div class="shadbala-fill is-${s.tier}" style="width:${s.score}%"></div></div>
                ${(lang === 'te' ? s.tagsTe : s.tagsEn).length ? `<small>${(lang === 'te' ? s.tagsTe : s.tagsEn).join(' · ')}</small>` : ''}
              </div>`).join('')}
          </div>`;

        const renderGocharaCard = () => `
          <div class="ve-card">
            <div class="ve-card__head">
              <h4>${lang === 'te' ? 'ప్రత్యక్ష గోచార ఫలితాలు (నేటి గ్రహ సంచారం)' : 'Live Gochara Transits (Today vs Your Chart)'}</h4>
              <small>${lang === 'te' ? 'గురు, శని, రాహు, కేతు సంచారం మీ జన్మ రాశి & లగ్నం ప్రకారం' : 'Current Jupiter, Saturn, Rahu & Ketu transit houses from Moon & Lagna'}</small>
            </div>
            <div class="gochara-grid">
              ${transits.map((tr) => `
                <div class="gochara-card is-${tr.tone}">
                  <div class="gochara-top">
                    <strong>${lang === 'te' ? tr.te : tr.en}</strong>
                    <span class="astro-pill is-${tr.tone === 'good' ? 'good' : tr.tone === 'caution' ? 'caution' : 'balanced'}">${tr.tone === 'good' ? ui.favorable : tr.tone === 'caution' ? ui.caution : ui.balanced}</span>
                  </div>
                  <div class="gochara-loc">${lang === 'te' ? `${tr.transitRashiTe} · రాశి నుండి ${tr.hMoon}వ · లగ్నం నుండి ${tr.hLag}వ` : `${tr.transitRashiEn} · H${tr.hMoon} from Moon · H${tr.hLag} from Lagna`}</div>
                  <p>${lang === 'te' ? tr.noteTe : tr.noteEn}</p>
                </div>`).join('')}
            </div>
          </div>`;

        // Resolve matching Nakshatra indices from np.match English list (for 1-click Match Making prefill)
        const matchNakIndices = String(np.match || '').split(',').map((name) => {
          const clean = name.trim().toLowerCase();
          return engine.NAK_EN.findIndex((n) => n.toLowerCase() === clean);
        }).filter((idx) => idx >= 0);

        if (finderSide === 'rashi') {
          const sylList = lang === 'te' ? np.sylTe : np.syl;
          panelHtml = `
            ${renderChartDashboard(1, ' (D1)')}
            <div class="va-summary-grid">
              ${summaryCards.map(([ico, lbl, val, sub]) => `
                <div class="va-summary-card">
                  <span class="va-sum-ico" aria-hidden="true">${ico}</span>
                  <b>${lbl}</b><strong>${val}</strong>${sub ? `<small>${sub}</small>` : ''}
                </div>`).join('')}
            </div>
            ${renderKandayaBlock(res.moonRashiIdx, lang, true)}
            <div class="ve-card ve-nak-teaser">
              <div class="ve-nak-teaser__body">
                <span class="astro-pill is-balanced">${lang === 'te' ? `${res.nakTe} · పాదం ${res.pada}` : `${res.nakEn} · Pada ${res.pada}`}</span>
                <h4>${lang === 'te' ? `మీ జన్మ నక్షత్రం: ${res.nakTe} (${np.deityTe})` : `Your Birth Star: ${res.nakEn} — Ruled by ${np.deity}`}</h4>
                <p>${lang === 'te'
                  ? `<strong>నామ అక్షరాలు (శిశు నామకరణం):</strong> ${np.sylTe.map((s, i) => i + 1 === res.pada ? `<mark class="ve-syl-hit">${s}</mark>` : s).join(', ')} · <strong>పురుషార్థం:</strong> ${np.goalTe} · <strong>శక్తి:</strong> ${np.shaktiTe}`
                  : `<strong>Baby Naming Syllables (Namaksharalu):</strong> ${sylList.map((s, i) => i + 1 === res.pada ? `<mark class="ve-syl-hit">${s}</mark>` : s).join(', ')} · <strong>Symbol:</strong> ${np.sym} · <strong>Goal:</strong> ${np.goal}`}</p>
                ${matchNakIndices.length ? `
                  <div class="match-star-pills">
                    <small>${lang === 'te' ? 'అనుకూల నక్షత్రంతో పొంతన చూడండి:' : 'Check Match with Compatible Stars:'}</small>
                    ${matchNakIndices.map((mi) => `<button type="button" class="star-jump-btn" data-match-pair="${res.ni}:${mi}">${lang === 'te' ? engine.NAK_TE[mi] : engine.NAK_EN[mi]} →</button>`).join('')}
                  </div>` : ''}
              </div>
              <button type="button" class="btn btn--maroon" data-side="predictions">${lang === 'te' ? 'పూర్తి జాతకం చదవండి →' : 'Read Full Horoscope →'}</button>
            </div>`;
        } else if (finderSide === 'navamsa') {
          panelHtml = `
            ${renderChartDashboard(9, ' (D9)')}
            <p class="pp-legend" style="text-align:center">${lang === 'te' ? 'నవాంశ (D-9) చక్రం వివాహ సౌఖ్యం, భాగస్వామి స్వభావం మరియు అంతర్గత బలాన్ని సూచిస్తుంది.' : 'Navamsa (D-9) reveals marriage harmony, inner planetary strength, and life dharma.'}</p>`;
        } else if (finderSide === 'planets') {
          panelHtml = `
            <article class="ve-card">
              <div class="ve-card__head">
                <h4>${lang === 'te' ? 'పూర్తి గ్రహ స్థితి పట్టిక' : 'Detailed Planetary Positions'}</h4>
                <small>${lang === 'te' ? 'రాశ్యాధిపతి, నక్షత్రాధిపతి, డిగ్రీలు, వక్రి/అస్తంగతం, వర్గోత్తమ, బలం & D-9' : 'Longitudes, R/C/Vargottama flags, lords, Parashari dignity & D-9 Navamsa'}</small>
              </div>
              ${renderPlanetPosTable(finderChart, lang)}
              ${vargIds.size ? `<p class="varg-note"><strong>${lang === 'te' ? 'వర్గోత్తమ గ్రహాలు:' : 'Vargottama Planets (D-1 = D-9):'}</strong> ${[...vargIds].map((id) => { const b = finderChart.bodies.find((x) => x.id === id); return lang === 'te' ? b.te : b.en; }).join(', ')} — ${lang === 'te' ? 'ఇవి విశేష బలం & శుభ ఫలితాలను ఇస్తాయి.' : 'exceptionally strong & stable across life.'}</p>` : ''}
            </article>
            <article class="ve-card">
              <div class="ve-card__head">
                <h4>${lang === 'te' ? 'గ్రహ దృష్టులు (పరాశర పద్ధతి)' : 'Planetary Aspects (Graha Drishti)'}</h4>
                <small>${lang === 'te' ? 'అన్ని గ్రహాలు 7వ భావం · కుజుడు 4/7/8 · గురు/రాహు/కేతు 5/7/9 · శని 3/7/10' : '7th for all · Mars 4/7/8 · Jupiter/Rahu/Ketu 5/7/9 · Saturn 3/7/10'}</small>
              </div>
              <div class="match-table-wrap">
                <table class="match-table pp-table">
                  <thead><tr><th>${lang === 'te' ? 'గ్రహం' : 'Planet'}</th><th>${lang === 'te' ? 'ఉన్న భావం' : 'From'}</th><th>${lang === 'te' ? 'దృష్టి భావాలు' : 'Aspects Houses'}</th><th>${lang === 'te' ? 'దృష్టి రాశులు' : 'Aspects Signs'}</th></tr></thead>
                  <tbody>
                    ${aspects.map((as) => `
                      <tr>
                        <td><strong>${lang === 'te' ? as.te : as.en}</strong></td>
                        <td>H${as.fromHouse}</td>
                        <td>${as.targetHouses.map((h) => `H${h}`).join(', ')}</td>
                        <td>${as.targetSigns.map((si) => lang === 'te' ? RASHIS[si].te : RASHIS[si].en).join(', ')}</td>
                      </tr>`).join('')}
                  </tbody>
                </table>
              </div>
            </article>`;
        } else if (finderSide === 'dasha') {
          const curIdx = vim.mahadashas.findIndex((x) => x.isCurrent);
          const pickIdx = selectedMahaIdx >= 0 && selectedMahaIdx < vim.mahadashas.length ? selectedMahaIdx : (curIdx >= 0 ? curIdx : 0);
          const selMaha = vim.mahadashas[pickIdx];
          const antars = ve.computeAntardashas(selMaha);
          const curAnIdx = antars.findIndex((an) => now >= an.start && now < an.end);
          const pickAnIdx = selectedAntarIdx >= 0 && selectedAntarIdx < antars.length ? selectedAntarIdx : (curAnIdx >= 0 ? curAnIdx : 0);
          const selAntar = antars[pickAnIdx];
          const pratyantars = (selMaha && selAntar) ? ve.computePratyantardashas(selMaha, selAntar) : [];
          panelHtml = `
            <div class="ve-grid">
              <article class="ve-card">
                <div class="ve-card__head">
                  <h4>${lang === 'te' ? 'వింశోత్తరి మహాదశ (120 సం.)' : 'Vimshottari Mahadasha (120 Yrs)'}</h4>
                  <small>${lang === 'te' ? `జన్మ దశ శేషం: ${vim.birthLord.te} (${vim.balanceYears.toFixed(1)} సం.) · అంతర్దశల కోసం దశపై క్లిక్ చేయండి` : `Balance at birth: ${vim.birthLord.en} (${vim.balanceYears.toFixed(2)} yrs) · Click any Mahadasha to view Antardashas`}</small>
                </div>
                ${vim.currentMaha ? `
                  <div class="ve-running">
                    <span>${lang === 'te' ? 'ప్రస్తుత దశ' : 'Running Now'}</span>
                    <strong>${lang === 'te' ? `${vim.currentMaha.te} – ${vim.currentAntar?.te || ''}` : `${vim.currentMaha.en} – ${vim.currentAntar?.en || ''}`}</strong>
                    <small>${vim.currentAntar ? `${fmtDateShort(vim.currentAntar.start)} → ${fmtDateShort(vim.currentAntar.end)}` : ''}</small>
                  </div>` : ''}
                <div class="ve-dasha-list">
                  ${vim.mahadashas.map((dm, idx) => `
                    <button type="button" class="ve-dasha-row ${dm.isCurrent ? 'is-current' : ''} ${idx === pickIdx ? 'is-picked' : ''}" data-maha-idx="${idx}">
                      <strong>${lang === 'te' ? dm.te : dm.en} <small>(${dm.years}${lang === 'te' ? ' సం.' : 'y'})</small></strong>
                      <span>${fmtDateShort(dm.displayStart)} → ${fmtDateShort(dm.end)}</span>
                    </button>`).join('')}
                </div>
              </article>
              <article class="ve-card">
                <div class="ve-card__head">
                  <h4>${selMaha ? (lang === 'te' ? `${selMaha.te} మహాదశ — అంతర్దశలు` : `${selMaha.en} Mahadasha — Antardashas`) : 'Antardashas'}</h4>
                  <small>${lang === 'te' ? 'ప్రత్యంతర్దశల కోసం ఏదైనా అంతర్దశపై క్లిక్ చేయండి' : 'Click any Antardasha to open 3rd-level Pratyantardashas'}</small>
                </div>
                <div class="ve-dasha-list">
                  ${antars.map((an, aIdx) => {
                    const isNowAn = now >= an.start && now < an.end;
                    return `
                      <button type="button" class="ve-dasha-row ${isNowAn ? 'is-current' : ''} ${aIdx === pickAnIdx ? 'is-picked' : ''}" data-antar-idx="${aIdx}">
                        <strong>${lang === 'te' ? `${selMaha.te} – ${an.te}` : `${selMaha.en} – ${an.en}`}</strong>
                        <span>${fmtDateShort(an.start)} → ${fmtDateShort(an.end)}</span>
                      </button>`;
                  }).join('')}
                </div>
              </article>
            </div>
            ${pratyantars.length ? `
              <article class="ve-card">
                <div class="ve-card__head">
                  <h4>${lang === 'te' ? `${selMaha.te} – ${selAntar.te} : ప్రత్యంతర్దశలు (3వ స్థాయి)` : `${selMaha.en} – ${selAntar.en} : Pratyantardashas (3rd Level)`}</h4>
                  <small>${fmtDateShort(selAntar.start)} → ${fmtDateShort(selAntar.end)}</small>
                </div>
                <div class="praty-grid">
                  ${pratyantars.map((pr) => {
                    const isNowP = now >= pr.start && now < pr.end;
                    return `
                      <div class="praty-card ${isNowP ? 'is-current' : ''}">
                        <strong>${lang === 'te' ? pr.te : pr.en}${isNowP ? ` <span class="astro-pill is-good">${ui.nowBadge}</span>` : ''}</strong>
                        <span class="praty-dates">${fmtDateShort(pr.start)} → ${fmtDateShort(pr.end)}</span>
                        <small>${lang === 'te' ? pr.hintTe : pr.hintEn}</small>
                      </div>`;
                  }).join('')}
                </div>
              </article>` : ''}`;
        } else if (finderSide === 'ashtaka') {
          const av = ve.computeAshtakavarga(finderChart);
          const pNames = ['sun','moon','mars','mercury','jupiter','venus','saturn'];
          const pTe = { sun:'సూర్య', moon:'చంద్ర', mars:'కుజ', mercury:'బుధ', jupiter:'గురు', venus:'శుక్ర', saturn:'శని' };
          panelHtml = `
            <article class="ve-card">
              <div class="ve-card__head">
                <h4>${lang === 'te' ? 'గ్రహ బలం (షడ్బల సూచిక)' : 'Planet Strength (Shadbala-Style Meter)'}</h4>
                <small>${lang === 'te' ? 'ఉచ్చ/స్వక్షేత్రం, దిగ్బలం, వక్రి, వర్గోత్తమ, అస్తంగతం & BAV ఆధారంగా' : 'Composite score from dignity, directional strength, retrograde, Vargottama, combustion & BAV'}</small>
              </div>
              ${renderStrengthBars()}
            </article>
            <article class="ve-card">
              <div class="ve-card__head">
                <h4>${lang === 'te' ? `సర్వాష్టకవర్గ (SAV — మొత్తం ${av.total} బిందువులు)` : `Sarvashtakavarga (SAV — Total ${av.total} Bindus)`}</h4>
                <small>${lang === 'te' ? '28+ బిందువులు ఉన్న రాశులు గోచారంలో శుభ ఫలితాలను ఇస్తాయి' : 'Signs scoring 28+ bindus give strong transit & life support (classical grand total = 337)'}</small>
              </div>
              <div class="sav-bars">
                ${av.sav.map((pts, sIdx) => {
                  const pct = Math.min(100, Math.round((pts / 42) * 100));
                  const cls = pts >= 30 ? 'is-strong' : pts >= 25 ? 'is-mid' : 'is-weak';
                  return `
                    <div class="sav-col">
                      <strong>${pts}</strong>
                      <div class="sav-track"><div class="sav-fill ${cls}" style="height:${pct}%"></div></div>
                      <small>${lang === 'te' ? RASHIS[sIdx].te.slice(0, 4) : RASHIS[sIdx].en.slice(0, 3)}</small>
                    </div>`;
                }).join('')}
              </div>
              <h5 style="margin:1rem 0 0.45rem;color:#70152a">${lang === 'te' ? 'భిన్నాష్టకవర్గ పట్టిక' : 'Bhinnashtakavarga Table'}</h5>
              <div class="match-table-wrap">
                <table class="match-table pp-table">
                  <thead>
                    <tr>
                      <th>${lang === 'te' ? 'గ్రహం' : 'Planet'}</th>
                      ${RASHIS.map((r) => `<th>${lang === 'te' ? r.te.slice(0, 2) : r.en.slice(0, 3)}</th>`).join('')}
                      <th>${lang === 'te' ? 'మొత్తం' : 'Tot'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${pNames.map((pid) => {
                      const row = av.bav[pid];
                      const tot = row.reduce((x, y) => x + y, 0);
                      return `<tr><td><strong>${lang === 'te' ? pTe[pid] : (pid[0].toUpperCase() + pid.slice(1))}</strong></td>${row.map((v) => `<td>${v}</td>`).join('')}<td><strong>${tot}</strong></td></tr>`;
                    }).join('')}
                    <tr class="is-full"><td><strong>${lang === 'te' ? 'మొత్తం' : 'SAV'}</strong></td>${av.sav.map((v) => `<td><strong>${v}</strong></td>`).join('')}<td><strong>${av.total}</strong></td></tr>
                  </tbody>
                </table>
              </div>
            </article>`;
        } else if (finderSide === 'bhava') {
          const cusps = ve.computeBhavaChalit(finderChart);
          panelHtml = `
            <article class="ve-card">
              <div class="ve-card__head">
                <h4>${lang === 'te' ? 'భావ చలిత చక్రం (సమ భావ పద్ధతి)' : 'Bhava Chalit (Equal-House Cusps)'}</h4>
                <small>${lang === 'te' ? 'లగ్న డిగ్రీకి ±15° మధ్య ప్రతి భావం విస్తరిస్తుంది' : '12 houses centered ±15° around the exact sidereal Lagna degree'}</small>
              </div>
              <div class="match-table-wrap">
                <table class="match-table">
                  <thead>
                    <tr>
                      <th>${lang === 'te' ? 'భావం' : 'House'}</th>
                      <th>${lang === 'te' ? 'రాశి' : 'Sign'}</th>
                      <th>${lang === 'te' ? 'ప్రారంభం°' : 'Start°'}</th>
                      <th>${lang === 'te' ? 'మధ్య బిందువు°' : 'Mid Cusp°'}</th>
                      <th>${lang === 'te' ? 'ముగింపు°' : 'End°'}</th>
                      <th>${lang === 'te' ? 'గ్రహాలు' : 'Planets Placed'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${cusps.map((c) => `
                      <tr>
                        <td><strong>H${c.house}</strong></td>
                        <td>${lang === 'te' ? RASHIS[c.signIdx].te : RASHIS[c.signIdx].en}</td>
                        <td class="pp-deg">${c.startDeg.toFixed(1)}°</td>
                        <td class="pp-deg"><strong>${c.midDeg.toFixed(1)}°</strong></td>
                        <td class="pp-deg">${c.endDeg.toFixed(1)}°</td>
                        <td>${c.planets.length ? c.planets.map((p) => `<span class="ve-dignity is-own" style="margin-right:3px">${lang === 'te' ? p.te : p.en}</span>`).join('') : '—'}</td>
                      </tr>`).join('')}
                  </tbody>
                </table>
              </div>
            </article>`;
        } else if (finderSide === 'varga') {
          panelHtml = `
            <div class="va-varga-bar no-print" role="group" aria-label="Divisional chart">
              <span class="va-varga-lbl">${lang === 'te' ? 'వర్గ చక్రం:' : 'Select Varga:'}</span>
              ${(lang === 'te'
                ? [[1,'D-1 రాశి'],[2,'D-2 హోరా'],[3,'D-3 ద్రేక్కాణ'],[7,'D-7 సప్తాంశ'],[9,'D-9 నవాంశ'],[10,'D-10 దశాంశ'],[12,'D-12 ద్వాదశాంశ']]
                : [[1,'D-1 Rasi'],[2,'D-2 Hora'],[3,'D-3 Drekkana'],[7,'D-7 Saptamsa'],[9,'D-9 Navamsa'],[10,'D-10 Dasamsa'],[12,'D-12 Dwadasamsa']])
                .map(([dv, lbl]) => `<button type="button" class="k-tog ${finderVarga === dv ? 'is-active' : ''}" data-varga="${dv}">${lbl}</button>`).join('')}
            </div>
            ${renderChartDashboard(finderVarga, ` (D${finderVarga})`)}`;
        } else if (finderSide === 'predictions') {
          panelHtml = `
            <!-- Yearly Telugu Ugadi Panchangam: Aadayam / Vyayam / Rajapoojyam / Avamanam -->
            ${renderKandayaBlock(res.moonRashiIdx, lang, true)}

            <!-- Live Gochara Transit Overlay -->
            ${renderGocharaCard()}

            <!-- Deep Janma Nakshatra Blueprint -->
            <div class="ve-card ve-nak-hero">
              <div class="ve-card__head">
                <h4>${lang === 'te' ? `${res.nakTe} నక్షత్ర సంపూర్ణ విశ్లేషణ (పాదం ${res.pada})` : `${res.nakEn} Nakshatra Complete Blueprint (Pada ${res.pada})`}</h4>
                <small>${lang === 'te' ? `జన్మ రాశి: ${res.moonRashiTe} · లగ్నం: ${lagnaB.rashiTe} · పురుషార్థం: ${np.goalTe}` : `Moon Rashi: ${res.moonRashiShort} · Lagna: ${lagnaB.rashiEn} · Goal: ${np.goal}`}</small>
              </div>
              <div class="ve-nak-grid">
                <div><small>${lang === 'te' ? 'అధిపతి దేవత' : 'Ruling Deity'}</small><strong>${lang === 'te' ? np.deityTe : np.deity}</strong></div>
                <div><small>${lang === 'te' ? 'చిహ్నం' : 'Sacred Symbol'}</small><strong>${lang === 'te' ? np.symTe : np.sym}</strong></div>
                <div><small>${lang === 'te' ? 'పురుషార్థం' : 'Life Goal'}</small><strong>${lang === 'te' ? np.goalTe : np.goal}</strong></div>
                <div><small>${lang === 'te' ? 'ప్రత్యేక శక్తి' : 'Special Shakti'}</small><strong>${lang === 'te' ? np.shaktiTe : np.shakti}</strong></div>
                <div><small>${lang === 'te' ? 'నామ అక్షరాలు (4 పాదాలు)' : 'Naming Syllables'}</small><strong>${(lang === 'te' ? np.sylTe : np.syl).map((s, i) => i + 1 === res.pada ? `<mark class="ve-syl-hit">${s}</mark>` : s).join(' · ')}</strong></div>
                <div><small>${lang === 'te' ? 'అనుకూల నక్షత్రాలు' : 'Best Match Stars'}</small><strong>${lang === 'te' ? np.matchTe : np.match}</strong></div>
              </div>
            </div>

            <!-- 8 Elaborate Life-Area Horoscope Cards -->
            <div class="ve-card">
              <div class="ve-card__head">
                <h4>${lang === 'te' ? 'సంపూర్ణ జీవిత జాతక ఫలితాలు' : 'Elaborate Life Horoscope (8 Areas)'}</h4>
                <small>${lang === 'te' ? 'వ్యక్తిత్వం, ఉద్యోగం, ఆర్థికం (SAV), వివాహం, విద్య, ఆరోగ్యం, ఆధ్యాత్మికం & ప్రస్తుత దశ' : 'Personality, Career, Wealth (SAV), Marriage, Education, Health, Spirituality & Running Dasha'}</small>
              </div>
              <div class="ve-pred-grid ve-pred-grid--wide">
                ${preds.map((pr) => `
                  <div class="ve-pred-card ${pr.id === 'dasha' ? 'is-highlight' : ''}">
                    <div class="ve-pred-head"><span aria-hidden="true">${pr.icon}</span><strong>${lang === 'te' ? pr.titleTe : pr.titleEn}</strong></div>
                    <p>${lang === 'te' ? pr.te : pr.en}</p>
                  </div>`).join('')}
              </div>
            </div>

            <div class="ve-card">
              <div class="ve-card__head">
                <h4>${lang === 'te' ? 'ప్రధాన యోగాలు & ఏలినాటి శని' : 'Classical Yogas & Live Sade Sati'}</h4>
                <small>${lang === 'te' ? 'పరాశర సిద్ధాంతం & నేటి శని గోచారం' : 'Parashari yogas & live Saturn transit status'}</small>
              </div>
              <div class="ve-sade-pill ${sade.active ? 'is-active' : 'is-clear'}">
                <strong>${lang === 'te' ? sade.te : sade.en}</strong>
                <small>${lang === 'te' ? `ప్రస్తుత శని రాశి: ${todaySat.rashiTe}` : `Today's Saturn transit: ${todaySat.rashiEn}`}</small>
              </div>
              <div class="ve-yoga-list">
                ${yogas.length
                  ? yogas.map((yg) => `<div class="ve-yoga-card"><strong>${lang === 'te' ? yg.te : yg.en}</strong><p>${lang === 'te' ? yg.descTe : yg.descEn}</p></div>`).join('')
                  : `<p class="ve-empty">${lang === 'te' ? 'ప్రధాన యోగాలు గుర్తించబడలేదు.' : 'No major classical yogas flagged in this chart.'}</p>`}
              </div>
              <div class="va-bottom-actions no-print" style="margin-top:0.85rem;justify-content:flex-start">
                <a href="muhurthams.html?nak=${res.ni}&rashi=${res.moonRashiIdx}&type=Family+Function" class="btn btn--green">${lang === 'te' ? 'ఈ నక్షత్రానికి అనుకూల ముహూర్తాలు చూడండి →' : 'See Auspicious Muhurthams for Your Star →'}</a>
              </div>
            </div>`;
        } else if (finderSide === 'remedies') {
          panelHtml = `
            <div class="ve-card">
              <div class="ve-card__head">
                <h4>${lang === 'te' ? 'దోష పరిశీలన' : 'Dosha Analysis'}</h4>
                <small>${lang === 'te' ? 'కుజ, కాలసర్ప, పితృ, గురు చండాల, కేమద్రుమ & శని గోచారం' : 'Screening for Kuja, Kaal Sarp, Pitra, Guru Chandal, Kemadruma & live Sade Sati'}</small>
              </div>
              <div class="ve-dosha-grid">
                ${doshas.map((ds) => `
                  <div class="ve-dosha-card is-${ds.severity}">
                    <div class="ve-dosha-top">
                      <strong>${lang === 'te' ? ds.te : ds.en}</strong>
                      <span class="astro-pill ${ds.severity === 'clear' ? 'is-good' : ds.severity === 'alert' ? 'is-caution' : 'is-mid'}">${lang === 'te' ? ds.statusTe : ds.statusEn}</span>
                    </div>
                    <p>${lang === 'te' ? ds.descTe : ds.descEn}</p>
                  </div>`).join('')}
              </div>
            </div>
            <div class="ve-card">
              <div class="ve-card__head">
                <h4>${lang === 'te' ? 'సంప్రదాయ పరిహారాలు & శుభ సూచికలు' : 'Traditional Pariharams & Auspicious Guide'}</h4>
                <small>${lang === 'te' ? 'పురోహితులను సంప్రదించి ఆచరించండి' : 'Positive traditional remedies — confirm specific rituals with your family purohit'}</small>
              </div>
              <div class="ve-ausp-strip">
                <div><small>${lang === 'te' ? 'శుభ దినం' : 'Lucky Day'}</small><strong>${lang === 'te' ? a.dayTe : a.dayEn}</strong></div>
                <div><small>${lang === 'te' ? 'శుభ రంగు' : 'Lucky Color'}</small><strong>${lang === 'te' ? a.colorTe : a.colorEn}</strong></div>
                <div><small>${lang === 'te' ? 'ఇష్ట దైవం' : 'Worship Deity'}</small><strong>${lang === 'te' ? a.deityTe : a.deityEn}</strong></div>
                <div><small>${lang === 'te' ? 'స్తోత్రం' : 'Stotram'}</small><strong>${lang === 'te' ? a.stotramTe : a.stotram}</strong></div>
              </div>
              <div class="ve-pari-grid">
                ${pari.items.map((it) => `<div class="ve-pari-card"><strong>${lang === 'te' ? it.titleTe : it.titleEn}</strong><p>${lang === 'te' ? it.te : it.en}</p></div>`).join('')}
              </div>
            </div>`;
        } else if (finderSide === 'reports') {
          const b = (window.HUSSAIN_ACTIVE_CONFIG || window.HUSSAIN_SITE_DATA || {}).brand || {};
          const waDigits = b.owner1Digits || '919642425999';
          const waTxt = [
            `Namaskaram! My Janma Kundali Summary (*The Hussain*):`,
            `*DOB:* ${meta.dateLine} · ${meta.timeLine}`,
            `*Place:* ${finderLoc.label} (${tzTag})`,
            `*Lagna:* ${lagnaB.rashiEn} | *Rashi:* ${res.moonRashiShort} | *Nakshatra:* ${res.nakEn} (P${res.pada})`,
            vim.currentMaha ? `*Running Dasha:* ${vim.currentMaha.en} – ${vim.currentAntar?.en || ''}` : ''
          ].filter(Boolean).join('\n');
          panelHtml = `
            <div class="patrika-booklet">
              <div class="patrika-cover">
                <span class="patrika-om" aria-hidden="true">ॐ</span>
                <h3>${lang === 'te' ? 'సంపూర్ణ జన్మ పత్రిక (కుండలి రిపోర్ట్)' : 'Complete Janma Patrika (Vedic Horoscope Report)'}</h3>
                <p>${meta.dateLine} · ${meta.timeLine} · ${finderLoc.label} (${tzTag})</p>
              </div>
              <div class="va-summary-grid">
                ${summaryCards.map(([ico, lbl, val, sub]) => `<div class="va-summary-card"><span class="va-sum-ico">${ico}</span><b>${lbl}</b><strong>${val}</strong>${sub ? `<small>${sub}</small>` : ''}</div>`).join('')}
              </div>
              ${renderChartDashboard(1, ' (D1)')}
              <div class="ve-card patrika-section">
                <div class="ve-card__head"><h4>${lang === 'te' ? 'నవాంశ చక్రం (D-9) & గ్రహ స్థితి' : 'Navamsa (D-9) & Full Planetary Positions'}</h4></div>
                ${renderPlanetPosTable(finderChart, lang)}
              </div>
              <div class="ve-card patrika-section">
                <div class="ve-card__head"><h4>${lang === 'te' ? 'గ్రహ బలం (షడ్బల సూచిక)' : 'Planet Strength (Shadbala-Style Meter)'}</h4></div>
                ${renderStrengthBars()}
              </div>
              ${renderKandayaBlock(res.moonRashiIdx, lang, false)}
              ${renderGocharaCard()}
              <div class="ve-card patrika-section">
                <div class="ve-card__head"><h4>${lang === 'te' ? 'ప్రధాన యోగాలు & ఫలితాలు' : 'Key Yogas & Life Horoscope Summary'}</h4></div>
                <div class="ve-yoga-list" style="margin-bottom:0.75rem">
                  ${yogas.map((yg) => `<div class="ve-yoga-card"><strong>${lang === 'te' ? yg.te : yg.en}</strong><p>${lang === 'te' ? yg.descTe : yg.descEn}</p></div>`).join('')}
                </div>
                <div class="ve-pred-grid ve-pred-grid--wide">
                  ${preds.slice(0, 8).map((pr) => `<div class="ve-pred-card"><div class="ve-pred-head"><span>${pr.icon}</span><strong>${lang === 'te' ? pr.titleTe : pr.titleEn}</strong></div><p>${lang === 'te' ? pr.te : pr.en}</p></div>`).join('')}
                </div>
              </div>
              <div class="ve-card patrika-section">
                <div class="ve-card__head"><h4>${lang === 'te' ? 'శుభ సూచికలు & పరిహారాలు' : 'Auspicious Guide & Pariharams'}</h4></div>
                <div class="ve-ausp-strip">
                  <div><small>${lang === 'te' ? 'శుభ దినం' : 'Lucky Day'}</small><strong>${lang === 'te' ? a.dayTe : a.dayEn}</strong></div>
                  <div><small>${lang === 'te' ? 'శుభ రంగు' : 'Lucky Color'}</small><strong>${lang === 'te' ? a.colorTe : a.colorEn}</strong></div>
                  <div><small>${lang === 'te' ? 'ఇష్ట దైవం' : 'Deity'}</small><strong>${lang === 'te' ? a.deityTe : a.deityEn}</strong></div>
                  <div><small>${lang === 'te' ? 'స్తోత్రం' : 'Stotram'}</small><strong>${lang === 'te' ? a.stotramTe : a.stotram}</strong></div>
                </div>
                <div class="ve-pari-grid">
                  ${pari.items.map((it) => `<div class="ve-pari-card"><strong>${lang === 'te' ? it.titleTe : it.titleEn}</strong><p>${lang === 'te' ? it.te : it.en}</p></div>`).join('')}
                </div>
              </div>
              <div class="patrika-footer">
                ${lang === 'te' ? 'ది హుస్సేన్ — ప్రీమియం ఫుడ్, క్యాటరింగ్ & ఈవెంట్ మేనేజ్‌మెంట్ · ముదినేపల్లి, ఆంధ్రప్రదేశ్' : 'The Hussain — Premium Food, Catering & Event Management · Mudinepalli, Andhra Pradesh'}
              </div>
            </div>
            <div class="ve-card no-print">
              <div class="ve-card__head"><h4>${lang === 'te' ? 'రిపోర్ట్ డౌన్‌లోడ్ & షేర్' : 'Download, Print & Share Booklet'}</h4></div>
              <div class="va-bottom-actions" style="justify-content:flex-start">
                <button type="button" class="btn btn--maroon" id="vaPrintBtn">${lang === 'te' ? 'PDF డౌన్‌లోడ్ / ప్రింట్' : 'Download Full PDF / Print'}</button>
                <a href="https://wa.me/${encodeURIComponent(waDigits)}?text=${encodeURIComponent(waTxt)}" target="_blank" rel="noopener noreferrer" class="btn btn--whatsapp">${lang === 'te' ? 'వాట్సాప్‌లో షేర్ చేయండి' : 'Share on WhatsApp'}</a>
                <a href="muhurthams.html?nak=${res.ni}&rashi=${res.moonRashiIdx}&type=Family+Function" class="btn btn--green">${ui.checkMuhBtn}</a>
              </div>
            </div>`;
        }
      }

      return `
        <div class="va-studio-layout">
          <aside class="va-sidebar no-print" aria-label="Kundali sections">
            <nav>
              ${SIDE_ITEMS.map((item) => `
                <button type="button" class="va-side-btn ${finderSide === item.id ? 'is-active' : ''}" data-side="${item.id}">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${item.svg}</svg>
                  <span>${lang === 'te' ? item.te : item.en}</span>
                </button>`).join('')}
            </nav>
          </aside>

          <div class="va-studio-main">
            <!-- #8 Saved Family Profiles Bar -->
            <div class="saved-profiles-bar no-print">
              <div class="saved-profiles-chips">
                <small>${lang === 'te' ? 'సేవ్ చేసిన జాతకాలు:' : 'Saved Charts:'}</small>
                ${savedProfiles.length
                  ? savedProfiles.map((sp, i) => `
                    <span class="saved-chip">
                      <button type="button" class="saved-chip__load" data-load-profile="${i}">${sp.name}</button>
                      <button type="button" class="saved-chip__del" data-del-profile="${i}" aria-label="Delete ${sp.name}">×</button>
                    </span>`).join('')
                  : `<span class="saved-empty">${lang === 'te' ? 'కుటుంబ సభ్యుల జాతకాలు సేవ్ చేసుకోండి' : 'Save Self, Spouse or Kids for 1-tap switch'}</span>`}
              </div>
              <div class="saved-profiles-save">
                <input type="text" id="saveProfileInput" class="astro-input saved-input" placeholder="${lang === 'te' ? 'పేరు (ఉదా: నా జాతకం)' : 'Label (e.g. Self, Spouse)'}" value="${saveProfileName.replace(/"/g, '&quot;')}" maxlength="22">
                <button type="button" id="saveProfileBtn" class="btn btn--outline saved-btn">${lang === 'te' ? 'సేవ్ చేయండి' : '+ Save'}</button>
              </div>
            </div>

            <div class="finder-bar va-finder-bar no-print">
              <label class="finder-field">
                <span>${ui.dobLabel}</span>
                <input type="date" id="astroDob" class="astro-input" min="1900-01-01" max="2100-12-31" value="${finderDob}">
              </label>
              <label class="finder-field">
                <span>${ui.tobLabel}</span>
                <input type="time" id="astroTob" class="astro-input" value="${finderTob}">
              </label>
              <div class="finder-field">
                <span>${ui.birthLocLabel}</span>
                <button type="button" id="birthLocBtn" class="birth-loc-btn" aria-label="Choose place of birth">
                  <svg class="vk-svg-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
                  <span class="birth-loc-btn__name">${finderLoc.label}</span>
                  <span class="birth-loc-btn__tz">${tzTag}</span>
                  <span class="birth-loc-btn__caret" aria-hidden="true">▾</span>
                </button>
              </div>
              <button type="button" id="astroFindBtn" class="btn btn--maroon finder-bar__cta">${ui.calcBtn}</button>
            </div>

            ${(res && finderChart) ? `
              <div class="va-birth-strip">
                <div><small>${ui.dobLabel}</small><strong>${meta.dateLine}</strong></div>
                <div><small>${ui.tobLabel}</small><strong>${meta.timeLine}</strong></div>
                <div><small>${ui.birthLocLabel}</small><strong>${finderLoc.label} · ${tzTag}</strong></div>
                <div><small>${lang === 'te' ? 'లగ్నం' : 'Lagna'}</small><strong>${lang === 'te' ? lagnaB.rashiTe : `${lagnaB.rashiEn} (${RASHIS[lagnaB.rashiIdx].west})`}</strong></div>
                <div><small>${lang === 'te' ? 'రాశి' : 'Rashi'}</small><strong>${lang === 'te' ? res.moonRashiTe : `${res.moonRashiShort} (${RASHIS[res.moonRashiIdx].west})`}</strong></div>
                <div><small>${lang === 'te' ? 'నక్షత్రం' : 'Nakshatra'}</small><strong>${lang === 'te' ? `${res.nakTe} (పా.${res.pada})` : `${res.nakEn} (P${res.pada})`}</strong></div>
              </div>
              ${panelHtml}` : ''}
          </div>
        </div>`;
    };

    const renderMatchTab = (lang, ui) => {
      const m = computeGunMilan(brideRashi, brideNak, groomRashi, groomNak);
      const dk = computeDashakoota(brideRashi, brideNak, groomRashi, groomNak, lang === 'te' ? 'te' : 'en');
      const kujaB = evalKujaDosha(brideChart);
      const kujaG = evalKujaDosha(groomChart);
      const ve = getVedic();
      const vimB = (ve && brideChart) ? ve.computeVimshottari(bride.dob, bride.tob, brideChart.bodies[2].sid, now) : null;
      const vimG = (ve && groomChart) ? ve.computeVimshottari(groom.dob, groom.tob, groomChart.bodies[2].sid, now) : null;
      const sandhi = (ve && vimB && vimG) ? ve.checkDashaSandhi(vimB, vimG) : { hasSandhi: false };
      const kujaCancelled = kujaB.hasDosha && kujaG.hasDosha;
      const bPadaVal = brideChart?.moment?.pada || 0;
      const gPadaVal = groomChart?.moment?.pada || 0;
      const nadiCancelled = m.nadiDosha && ((brideRashi === groomRashi && brideNak !== groomNak) || (brideNak === groomNak && bPadaVal && gPadaVal && bPadaVal !== gPadaVal));
      const bhakootCancelled = m.bhakootDosha && (RASHIS[brideRashi].lordIdx === RASHIS[groomRashi].lordIdx || (PLANET_REL[RASHIS[brideRashi].lordIdx][RASHIS[groomRashi].lordIdx] >= 0 && PLANET_REL[RASHIS[groomRashi].lordIdx][RASHIS[brideRashi].lordIdx] >= 0));
      const papaB = (ve && brideChart) ? ve.computePapashamya(brideChart) : { total: 0, fromLagna: 0, fromMoon: 0, fromVenus: 0, breakdown: [] };
      const papaG = (ve && groomChart) ? ve.computePapashamya(groomChart) : { total: 0, fromLagna: 0, fromMoon: 0, fromVenus: 0, breakdown: [] };
      const syn = ve ? ve.evalCoupleCharts(brideChart, groomChart, m, dk, kujaB, kujaG, sandhi, papaB, papaG) : { index: pct, tier: 'good', bL7: {}, gL7: {}, lagDist: 0, lagGood: true, d9MoonDist: 0, d9Good: true, bJupDig: {}, gVenDig: {}, papaDiff: 0, papaBalanced: true };
      const decisionObj = ve?.evaluateMatchDecision ? ve.evaluateMatchDecision({
        milan: m, dk, kujaB, kujaG, kujaCancelled, nadiCancelled, bhakootCancelled,
        brideChart, groomChart, papaB, papaG, syn
      }) : { decision: m.total >= 18 && !dk.rajjuDosha ? 'accept' : 'reject', priority: 'normal', reasons: [], strengths: [], headlineEn: '', headlineTe: '', summaryEn: '', summaryTe: '' };
      const isMatchAccepted = decisionObj.decision === 'accept';
      const coupleMuh = (isMatchAccepted && ve?.findCoupleMuhurthams)
        ? ve.findCoupleMuhurthams(engine, brideRashi, brideNak, groomRashi, groomNak, now, activeLocation)
        : null;
      const bLagObj = brideChart?.bodies?.[0];
      const gLagObj = groomChart?.bodies?.[0];

      const pct = Math.round((m.total / 36) * 100);
      const circ = 2 * Math.PI * 46;
      const offset = circ - (pct / 100) * circ;
      const verdict = m.total >= 32 ? { text: ui.verdictGreat, cls: 'is-good' }
        : m.total >= 24 ? { text: ui.verdictGood, cls: 'is-good' }
        : m.total >= 18 ? { text: lang === 'te' ? 'ఆమోదయోగ్యమైన పొంతన — శుభం' : 'Good / Acceptable Match', cls: 'is-ok' }
        : m.total >= 14 ? { text: ui.verdictMid, cls: 'is-mid' }
        : { text: ui.verdictLow, cls: 'is-low' };
      const b = (window.HUSSAIN_ACTIVE_CONFIG || window.HUSSAIN_SITE_DATA || {}).brand || {};
      const waDigits = b.owner1Digits || '919642425999';
      const waText = [
        `Namaskaram! Kundali Match Making Report (*The Hussain*)`,
        `*Ashtakoota Gun Milan:* ${m.total}/36`,
        `*Dashakoota (10 Poruthams):* ${dk.score}/10 (${dk.rajjuDosha ? 'Rajju Alert' : 'Rajju Clear'})`,
        `*Kuja Dosha:* Bride ${kujaB.hasDosha ? 'Yes' : 'No'} | Groom ${kujaG.hasDosha ? 'Yes' : 'No'}${kujaCancelled ? ' (Mutual Balance)' : ''}`,
        `*${bride.name}:* ${engine.NAK_EN[brideNak]} (${RASHIS[brideRashi].en})`,
        `*${groom.name}:* ${engine.NAK_EN[groomNak]} (${RASHIS[groomRashi].en})`,
        '',
        'Checking wedding muhurtham & catering availability!'
      ].join('\n');

      const nakOptions = (sel) => engine.NAK_EN.map((n, i) => `<option value="${i}" ${i === sel ? 'selected' : ''}>${lang === 'te' ? engine.NAK_TE[i] : `${n} (${engine.NAK_TE[i]})`}</option>`).join('');
      const rashiOptions = (sel) => RASHIS.map((r) => `<option value="${r.idx}" ${r.idx === sel ? 'selected' : ''}>${lang === 'te' ? r.te : `${r.en} — ${r.west}`}</option>`).join('');
      const brideDispName = (lang === 'te' && bride.name === 'Bride') ? 'వధువు' : bride.name;
      const groomDispName = (lang === 'te' && groom.name === 'Groom') ? 'వరుడు' : groom.name;
      const tzTag = (loc) => Math.abs(loc.tz - 5.5) < 0.01 ? 'IST' : engine.formatTz(loc.tz).replace('UTC', '');

      const planetRows = (brideChart && groomChart) ? brideChart.bodies.map((pb, idx) => {
        const gb = groomChart.bodies[idx];
        return `
          <tr>
            <td><strong>${lang === 'te' ? pb.te : pb.en}</strong></td>
            <td>${lang === 'te' ? pb.rashiTe : pb.rashiEn} ${pb.degStr} <small class="g-nak">(${lang === 'te' ? `${pb.nakTe} పా${pb.pada}` : `${pb.nakEn} P${pb.pada}`})</small></td>
            <td>${lang === 'te' ? pb.d9Te : pb.d9En}</td>
            <td>${lang === 'te' ? gb.rashiTe : gb.rashiEn} ${gb.degStr} <small class="g-nak">(${lang === 'te' ? `${gb.nakTe} పా${gb.pada}` : `${gb.nakEn} P${gb.pada}`})</small></td>
            <td>${lang === 'te' ? gb.d9Te : gb.d9En}</td>
          </tr>`;
      }).join('') : '';

      const kujaCard = (label, k, cls) => `
        <div class="kuja-card ${cls} ${k.hasDosha ? 'is-alert' : 'is-clear'}">
          <div class="kuja-card__head">
            <strong>${label}</strong>
            <span class="astro-pill ${k.hasDosha ? 'is-caution' : 'is-good'}">${k.hasDosha ? (lang === 'te' ? 'కుజ దోషం సూచన' : 'Kuja Dosha Present') : (lang === 'te' ? 'దోషం లేదు' : 'No Kuja Dosha')}</span>
          </div>
          <div class="kuja-houses">
            <span class="${k.dL ? 'is-hit' : ''}">${lang === 'te' ? 'లగ్నం' : 'Lagna'}: ${k.hL}H</span>
            <span class="${k.dM ? 'is-hit' : ''}">${lang === 'te' ? 'చంద్ర' : 'Moon'}: ${k.hM}H</span>
            <span class="${k.dV ? 'is-hit' : ''}">${lang === 'te' ? 'శుక్ర' : 'Venus'}: ${k.hV}H</span>
          </div>
          <small>${k.ownOrExalted ? (lang === 'te' ? `కుజుడు స్వక్షేత్ర/ఉచ్చ స్థితిలో ఉన్నాడు (${k.marsRashiTe})` : `Mars in own/exalted sign (${k.marsRashi})`) : (lang === 'te' ? `కుజుడు ${k.marsRashiTe} లో ఉన్నాడు` : `Mars placed in ${k.marsRashi}`)}</small>
        </div>`;

      const matchHtmlOut = `
        <div class="astro-panel match-studio">
          <div class="patrika-cover match-print-cover">
            <span class="patrika-om" aria-hidden="true">ॐ</span>
            <h3>${lang === 'te' ? 'వివాహ పొంతన పత్రిక (కుండలి మేళనం)' : 'Vivaha Patrika — Marriage Compatibility Report'}</h3>
            <p>${brideDispName} (${fmtBirthDateLine(bride.dob)})  ♥  ${groomDispName} (${fmtBirthDateLine(groom.dob)})</p>
          </div>

          <!-- Match Studio Action Toolbar: Swap, Load Saved Profiles, Share Link -->
          <div class="match-toolbar no-print">
            <button type="button" id="swapCoupleBtn" class="btn btn--outline saved-btn">${lang === 'te' ? '⇄ వధూవరులను మార్చండి' : '⇄ Swap Bride & Groom'}</button>
            ${savedProfiles.length ? `
              <div class="match-load-group">
                <select id="loadToBride" class="astro-input saved-input" aria-label="Load saved profile for Bride">
                  <option value="">${lang === 'te' ? 'వధువుకు సేవ్ జాతకం…' : 'Load into Bride…'}</option>
                  ${savedProfiles.map((sp, i) => `<option value="${i}">${sp.name}</option>`).join('')}
                </select>
                <select id="loadToGroom" class="astro-input saved-input" aria-label="Load saved profile for Groom">
                  <option value="">${lang === 'te' ? 'వరుడికి సేవ్ జాతకం…' : 'Load into Groom…'}</option>
                  ${savedProfiles.map((sp, i) => `<option value="${i}">${sp.name}</option>`).join('')}
                </select>
              </div>` : ''}
            <button type="button" id="copyMatchLinkBtn" class="btn btn--outline saved-btn">${matchShareCopied ? (lang === 'te' ? '✓ లింక్ కాపీ అయింది' : '✓ Link Copied!') : (lang === 'te' ? 'షేర్ లింక్ కాపీ చేయండి' : 'Copy Shareable Link')}</button>
          </div>

          <!-- Bride & Groom Birth Profiles -->
          <div class="match-inputs">
            <div class="match-box is-bride">
              <h4>${ui.bride}</h4>
              <div class="match-subgrid">
                <label><span>${lang === 'te' ? 'పేరు' : 'Name'}</span><input type="text" id="brideName" class="astro-input" value="${brideDispName.replace(/"/g, '&quot;')}" maxlength="32"></label>
                <label><span>${ui.dobLabel}</span><input type="date" id="brideDob" class="astro-input" min="1940-01-01" max="2030-12-31" value="${bride.dob}"></label>
                <label><span>${ui.tobLabel}</span><input type="time" id="brideTob" class="astro-input" value="${bride.tob}"></label>
                <div class="finder-field">
                  <span>${ui.birthLocLabel}</span>
                  <button type="button" id="brideLocBtn" class="birth-loc-btn">
                    <svg class="vk-svg-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
                    <span class="birth-loc-btn__name">${bride.loc.label}</span>
                    <span class="birth-loc-btn__tz">${tzTag(bride.loc)}</span>
                  </button>
                </div>
              </div>
              <details class="match-override">
                <summary>${lang === 'te' ? 'నక్షత్రం/రాశి మార్చండి' : 'Override Nakshatra / Rashi manually'}</summary>
                <div class="match-override__grid">
                  <label><span>${ui.nakshatra}</span><select id="brideNak" class="astro-input">${nakOptions(brideNak)}</select></label>
                  <label><span>${ui.rashi}</span><select id="brideRashi" class="astro-input">${rashiOptions(brideRashi)}</select></label>
                </div>
              </details>
            </div>

            <div class="match-box is-groom">
              <h4>${ui.groom}</h4>
              <div class="match-subgrid">
                <label><span>${lang === 'te' ? 'పేరు' : 'Name'}</span><input type="text" id="groomName" class="astro-input" value="${groomDispName.replace(/"/g, '&quot;')}" maxlength="32"></label>
                <label><span>${ui.dobLabel}</span><input type="date" id="groomDob" class="astro-input" min="1940-01-01" max="2030-12-31" value="${groom.dob}"></label>
                <label><span>${ui.tobLabel}</span><input type="time" id="groomTob" class="astro-input" value="${groom.tob}"></label>
                <div class="finder-field">
                  <span>${ui.birthLocLabel}</span>
                  <button type="button" id="groomLocBtn" class="birth-loc-btn">
                    <svg class="vk-svg-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
                    <span class="birth-loc-btn__name">${groom.loc.label}</span>
                    <span class="birth-loc-btn__tz">${tzTag(groom.loc)}</span>
                  </button>
                </div>
              </div>
              <details class="match-override">
                <summary>${lang === 'te' ? 'నక్షత్రం/రాశి మార్చండి' : 'Override Nakshatra / Rashi manually'}</summary>
                <div class="match-override__grid">
                  <label><span>${ui.nakshatra}</span><select id="groomNak" class="astro-input">${nakOptions(groomNak)}</select></label>
                  <label><span>${ui.rashi}</span><select id="groomRashi" class="astro-input">${rashiOptions(groomRashi)}</select></label>
                </div>
              </details>
            </div>
          </div>

          <!-- Strict Unbiased Verdict Gate: Reject if Incompatible, Approve + Muhurthams if Compatible -->
          <div class="verdict-gate is-${decisionObj.priority}">
            <div class="verdict-gate__head">
              <div>
                <span class="verdict-badge is-${decisionObj.priority}">
                  ${decisionObj.priority === 'rejected'
                    ? (lang === 'te' ? '✕ అనుకూలం కాదు' : '✕ NOT COMPATIBLE')
                    : decisionObj.priority === 'high'
                      ? (lang === 'te' ? '★ అత్యధిక ప్రాధాన్యత పొంతన' : '★ HIGH PRIORITY MATCH')
                      : (lang === 'te' ? '✓ అనుకూల పొంతన' : '✓ COMPATIBLE MATCH')}
                </span>
                <h3>${decisionObj.priority === 'rejected' ? (ui.vhReject || decisionObj.headlineEn) : decisionObj.priority === 'high' ? (ui.vhHigh || decisionObj.headlineEn) : (ui.vhOk || decisionObj.headlineEn)}</h3>
              </div>
              <div class="verdict-score-pill">
                <strong>${m.total}/36</strong>
                <small>${dk.score}/10 ${lang === 'te' ? 'పొంతనలు' : 'Poruthams'}</small>
              </div>
            </div>
            <p>${lang === 'te' ? decisionObj.summaryTe : decisionObj.summaryEn}</p>
            ${decisionObj.priority === 'rejected' ? `
              <ul class="verdict-reasons">
                ${decisionObj.reasons.map((rs) => `<li><strong>✕</strong> ${lang === 'te' ? rs.te : rs.en}</li>`).join('')}
              </ul>
              <p class="verdict-reject-foot">${lang === 'te'
                ? 'నిష్పక్షపాత జ్యోతిష్య నిర్ణయం: ప్రధాన దోషాల కారణంగా నిశ్చితార్థం మరియు వివాహ ముహూర్త తేదీలు సూచించబడలేదు. సీనియర్ పురోహితుల సమీక్ష కోసం పూర్తి తిరస్కరణ రిపోర్ట్‌ను డౌన్‌లోడ్ చేసుకోండి.'
                : 'Unbiased Jyotishyam verdict: Engagement & Marriage muhurtham dates are withheld because critical checks failed. You can still download the complete Rejection Analysis Report below (both Kundalis, scores & exact failure reasons) to share with a senior purohit.'}</p>
              <div class="verdict-dl-row no-print">
                <button type="button" id="downloadVivahaBtn" class="btn btn--maroon">⬇ ${lang === 'te' ? 'తిరస్కరణ విశ్లేషణ రిపోర్ట్ డౌన్‌లోడ్ (కుండలులు + సంఖ్యలు)' : 'Download Rejection Report (Both Kundalis + Exact Reasons)'}</button>
                <button type="button" id="printMatchTopBtn" class="btn btn--outline">${lang === 'te' ? 'PDF సేవ్ / ప్రింట్' : 'Save PDF / Print'}</button>
              </div>
            ` : `
              <div class="verdict-strengths">
                ${decisionObj.strengths.map((st) => `<span>✓ ${lang === 'te' ? st.te : st.en}</span>`).join('')}
              </div>
              <div class="verdict-dl-row no-print">
                <button type="button" id="downloadVivahaBtn" class="btn btn--maroon">⬇ ${lang === 'te' ? 'పూర్తి వివాహ రిపోర్ట్ డౌన్‌లోడ్ (కుండలులు + పరిహారాలు)' : 'Download Complete Report (Both Kundalis + Pariharams)'}</button>
                <button type="button" id="printMatchTopBtn" class="btn btn--outline">${lang === 'te' ? 'PDF సేవ్ / ప్రింట్' : 'Save PDF / Print'}</button>
              </div>
            `}
          </div>

          ${(isMatchAccepted && coupleMuh) ? (() => {
            const topEng = coupleMuh.engagement[0];
            const topWed = coupleMuh.marriage[0];
            const bookWaTxt = [
              `Namaskaram! Our horoscopes MATCHED (${m.total}/36 Gunas, ${dk.score}/10 Poruthams).`,
              `*Couple:* ${bride.name} & ${groom.name}`,
              topEng ? `*Engagement:* ${topEng.labelEn} (${topEng.timeWindow})` : '',
              topWed ? `*Marriage:* ${topWed.labelEn} (${topWed.timeWindow})` : '',
              '',
              'Looking to pre-book Event Management, Function Hall/Tents, Stage & Catering early with The Hussain!'
            ].filter(Boolean).join('\n');
            const renderMuhCard = (item, typeLabelEn, typeLabelTe, bookType) => {
              const note = `${bride.name} & ${groom.name} ${bookType} (${item.timeWindow}, ${item.nakEn})`;
              const bookHref = `index.html?date=${encodeURIComponent(item.key)}&type=${encodeURIComponent(bookType === 'Engagement' ? 'Family Function' : 'Wedding')}&note=${encodeURIComponent(note)}#contact`;
              return `
                <article class="cm-card ${item.isHigh ? 'is-high' : ''}">
                  <div class="cm-card__top">
                    <span class="cm-type">${lang === 'te' ? typeLabelTe : typeLabelEn}</span>
                    ${item.isHigh ? `<span class="cm-prio">${lang === 'te' ? '★ అత్యధిక ప్రాధాన్యత' : '★ HIGH PRIORITY'}</span>` : ''}
                  </div>
                  <strong>${lang === 'te' ? item.labelTe : item.labelEn}</strong>
                  <div class="cm-time">⏰ ${lang === 'te' ? 'శుభ సమయం:' : 'Time:'} <b>${item.timeWindow}</b></div>
                  <small>${lang === 'te' ? `${item.masamTe} · ${item.tithiTe} · ${item.nakTe} · రాహు: ${item.rahuTe}` : `${item.masamEn} · ${item.tithiEn} · ${item.nakEn} · Rahu: ${item.rahuEn}`}</small>
                  ${item.peakDemand ? `<span class="cm-demand">${lang === 'te' ? 'రద్దీ ఎక్కువ — ముందే బుక్ చేయండి' : 'High Demand Date — Book Early'}</span>` : ''}
                  <a href="${bookHref}" class="btn btn--green cm-book-btn no-print">${lang === 'te' ? 'ఈ తేదీని బుక్ చేయండి →' : 'Book This Date →'}</a>
                </article>`;
            };
            return `
              <!-- Early Booking Demand Notification (Event Management, Hall/Tents & Catering) -->
              <div class="peak-booking-alert">
                <div class="peak-booking-alert__body">
                  <span class="peak-tag">${lang === 'te' ? 'ముందస్తు బుకింగ్ హెచ్చరిక' : 'EARLY BOOKING NOTICE'}</span>
                  <h4>${lang === 'te'
                    ? 'ఈ శుభ తేదీలలో వివాహాలు & వేడుకలు ఎక్కువ — ఇప్పుడే బుక్ చేసుకోండి!'
                    : 'Peak Marriage Season Alert — Reserve Event Hall, Tents & Catering Early!'}</h4>
                  <p>${lang === 'te'
                    ? `రాబోయే 12 నెలల్లో <strong>${coupleMuh.peakCount} రద్దీ గల శుభ తేదీలు</strong> ఉన్నాయి. ఎక్కువ వివాహాలు మరియు శుభకార్యాలు ఒకే తేదీలలో ఉండటం వల్ల <strong>ఫంక్షన్ హాళ్లు, టెంట్లు / షామియానాలు, స్టేజ్ డెకరేషన్ & క్యాటరింగ్</strong> త్వరగా బుక్ అయిపోతాయి. మీ ఇష్టమైన తేదీ చేజారకుండా ఇప్పుడే ఈవెంట్ మేనేజ్‌మెంట్ రిజర్వ్ చేసుకోండి.`
                    : `There are <strong>${coupleMuh.peakCount} high-demand auspicious dates</strong> over the next 12 months. Because multiple weddings and family functions fall on the same dates, <strong>function halls, tents & shamianas, stage decor, event management, and catering teams</strong> sell out quickly. Pre-book early to lock in your preferred muhurtham!`}</p>
                </div>
                <div class="peak-booking-alert__ctas no-print">
                  <a href="https://wa.me/${encodeURIComponent(waDigits)}?text=${encodeURIComponent(bookWaTxt)}" target="_blank" rel="noopener noreferrer" class="btn btn--whatsapp">${lang === 'te' ? 'వాట్సాప్‌లో ప్రీ-బుకింగ్' : 'Pre-Book on WhatsApp'}</a>
                  <div class="peak-phones">
                    <a href="tel:+919642425999">📞 Subhani: 96424 25999</a>
                    <a href="tel:+919052597777">📞 Shannu: 90525 97777</a>
                  </div>
                </div>
              </div>

              <!-- Recommended High-Priority, Engagement & Marriage Dates + Times -->
              <section class="couple-muh-panel">
                ${coupleMuh.highPriority.length ? `
                  <div class="cm-section">
                    <h4>${lang === 'te' ? '★ అత్యధిక ప్రాధాన్యత గల శుభ ముహూర్తాలు (ఇద్దరికీ ఉత్తమం)' : '★ High-Priority Muhurthams (Best for Both Stars)'}</h4>
                    <div class="cm-grid cm-grid--top">
                      ${coupleMuh.highPriority.map((it) => renderMuhCard(it, it.kind === 'marriage' ? 'Marriage (Kalyanam)' : 'Engagement', it.kind === 'marriage' ? 'వివాహం' : 'నిశ్చితార్థం', it.kind === 'marriage' ? 'Marriage' : 'Engagement')).join('')}
                    </div>
                  </div>` : ''}

                <div class="cm-section">
                  <h4>${lang === 'te' ? '💍 నిశ్చితార్థం శుభ తేదీలు & సమయాలు' : '💍 Recommended Engagement Dates & Times'}</h4>
                  <div class="cm-grid">
                    ${coupleMuh.engagement.length
                      ? coupleMuh.engagement.map((it) => renderMuhCard(it, 'Engagement', 'నిశ్చితార్థం', 'Engagement')).join('')
                      : `<p class="ve-empty">${lang === 'te' ? 'పూర్తి ముహూర్తాల క్యాలెండర్‌లో చూడండి.' : 'Check the full Muhurtham calendar for additional dates.'}</p>`}
                  </div>
                </div>

                <div class="cm-section">
                  <h4>${lang === 'te' ? '🎊 వివాహ (కల్యాణం) శుభ తేదీలు & సమయాలు' : '🎊 Recommended Marriage Dates & Times'}</h4>
                  <div class="cm-grid">
                    ${coupleMuh.marriage.length
                      ? coupleMuh.marriage.map((it) => renderMuhCard(it, 'Marriage (Kalyanam)', 'వివాహం (కల్యాణం)', 'Marriage')).join('')
                      : `<p class="ve-empty">${lang === 'te' ? 'పూర్తి ముహూర్తాల క్యాలెండర్‌లో చూడండి.' : 'Check the full Muhurtham calendar for additional dates.'}</p>`}
                  </div>
                </div>
                <p class="pp-legend">${lang === 'te'
                  ? `ఇద్దరి తారాబలం, చంద్రబలం, తిథి & రాహుకాలం మినహాయించి ${activeLocation.label} ఆధారంగా లెక్కించబడింది. తుది వివాహ లగ్నాన్ని మీ కుటుంబ పురోహితులతో నిర్ధారించండి.`
                  : `Live-computed for ${activeLocation.label} checking dual Tara Bala, Chandrabala, Tithi, Shubha Masam & Hora windows avoiding Rahu Kalam / Yamagandam. Confirm exact Lagnam with your family purohit.`}</p>
              </section>`;
          })() : ''}

          <!-- Dual Summary Banner -->
          <div class="match-result">
            <div class="match-gauge ${verdict.cls}">
              <svg viewBox="0 0 110 110" aria-hidden="true">
                <circle class="g-bg" cx="55" cy="55" r="46"/>
                <circle class="g-fill" cx="55" cy="55" r="46" stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}"/>
              </svg>
              <div class="match-gauge__val"><strong>${m.total}</strong><small>/ 36</small></div>
            </div>
            <div class="match-summary">
              <div class="match-badges-row">
                <span class="astro-pill ${verdict.cls}">${ui.scoreLabel}: ${m.total}/36</span>
                <span class="astro-pill ${dk.score >= 6 && !dk.rajjuDosha ? 'is-good' : 'is-mid'}">${lang === 'te' ? 'దశకూట' : '10 Poruthams'}: ${dk.score}/10</span>
                <span class="astro-pill ${syn.tier === 'excellent' || syn.tier === 'good' ? 'is-good' : syn.tier === 'mid' ? 'is-mid' : 'is-caution'}">${lang === 'te' ? `వివాహ సూచిక: ${syn.index}/100` : `Vivaha Index: ${syn.index}/100`}</span>
                <span class="astro-pill ${(!kujaB.hasDosha && !kujaG.hasDosha) || kujaCancelled ? 'is-good' : 'is-caution'}">
                  ${kujaCancelled ? (lang === 'te' ? 'కుజ దోషం సమన్వయం' : 'Kuja Balanced') : (!kujaB.hasDosha && !kujaG.hasDosha) ? (lang === 'te' ? 'కుజ దోషం లేదు' : 'Kuja Clear') : (lang === 'te' ? 'కుజ దోషం పరిశీలన' : 'Kuja Check Needed')}
                </span>
                <span class="astro-pill ${sandhi.hasSandhi ? 'is-mid' : 'is-good'}">
                  ${sandhi.hasSandhi ? (lang === 'te' ? `దశ సంధి (~${sandhi.diffMonths} నెలలు)` : `Dasha Sandhi (~${sandhi.diffMonths}m)`) : (lang === 'te' ? 'దశ సంధి లేదు' : 'Dasha Clear')}
                </span>
              </div>
              <div class="vivaha-meter">
                <div class="vivaha-meter__label">
                  <span>${lang === 'te' ? 'సమగ్ర వివాహ అనుకూలత (గుణాలు + దశకూట + కుజ + పాపసామ్యం + నవాంశ + దశ)' : 'Overall Vivaha Readiness (Gunas + Poruthams + Kuja + Papashamya + D-9 + Dasha)'}</span>
                  <strong>${syn.index}%</strong>
                </div>
                <div class="shadbala-track"><div class="shadbala-fill is-${syn.index >= 70 ? 'strong' : syn.index >= 48 ? 'average' : 'weak'}" style="width:${syn.index}%"></div></div>
              </div>
              <h3>${verdict.text}</h3>
              ${m.nadiDosha ? `<p class="match-warn ${nadiCancelled ? 'is-soft' : ''}">${nadiCancelled ? (lang === 'te' ? 'నాడి దోషం పరిహార సూచన: రాశులు/నక్షత్రాలు వేర్వేరుగా ఉన్నాయి — పురోహితులను సంప్రదించండి.' : 'Same Nadi noted, with possible Parihara (different Rashi/Nakshatra) — verify with your purohit.') : ui.nadiWarn}</p>` : ''}
              ${m.bhakootDosha ? `<p class="match-warn ${bhakootCancelled ? 'is-soft' : ''}">${bhakootCancelled ? (lang === 'te' ? 'భకూట దోషం పరిహార సూచన: రాశ్యాధిపతులు మిత్రులు.' : 'Bhakoot mismatch may be mitigated since Rashi lords are friendly — verify with purohit.') : ui.bhakootWarn}</p>` : ''}
              ${dk.rajjuDosha ? `<p class="match-warn">${lang === 'te' ? 'దక్షిణాది సంప్రదాయంలో రజ్జు పొంతన చాలా ముఖ్యం — పండితులను తప్పక సంప్రదించండి.' : 'Rajju mismatch detected — South Indian tradition advises consulting a qualified pandit.'}</p>` : ''}
              <div class="match-ctas no-print">
                <a href="muhurthams.html?nak=${brideNak}&rashi=${brideRashi}&type=Wedding" class="btn btn--green">${lang === 'te' ? 'ఈ పొంతనకు వివాహ ముహూర్తాలు →' : 'Matching Wedding Dates →'}</a>
                <button type="button" class="btn btn--maroon" data-download-vivaha="1">⬇ ${isMatchAccepted ? (lang === 'te' ? 'పూర్తి రిపోర్ట్ డౌన్‌లోడ్' : 'Download Full Report') : (lang === 'te' ? 'తిరస్కరణ రిపోర్ట్ డౌన్‌లోడ్' : 'Download Rejection Report')}</button>
                <button type="button" id="printMatchReportBtn" class="btn btn--outline">${lang === 'te' ? 'PDF / ప్రింట్ రిపోర్ట్' : 'Print / Save PDF'}</button>
                <a href="https://wa.me/${encodeURIComponent(waDigits)}?text=${encodeURIComponent(waText)}" target="_blank" rel="noopener noreferrer" class="btn btn--whatsapp">${ui.waMatchBtn}</a>
              </div>
            </div>
          </div>

          <!-- #5 Classical Cancellation (Parihara) Rules -->
          ${(() => {
            const cNotes = ve ? ve.evalMatchCancellations(brideChart, groomChart, m, brideRashi, brideNak, groomRashi, groomNak, kujaB, kujaG, PLANET_REL) : [];
            if (!cNotes.length) return '';
            return `
              <div class="parihara-cancel-grid">
                ${cNotes.map((cn) => `
                  <div class="parihara-cancel-card ${cn.cancelled ? 'is-cancelled' : 'is-review'}">
                    <div class="parihara-cancel-head">
                      <strong>${lang === 'te' ? cn.titleTe : cn.titleEn}</strong>
                      <span class="astro-pill ${cn.cancelled ? 'is-good' : 'is-mid'}">${cn.cancelled ? (lang === 'te' ? 'రద్దు సూచన' : 'Cancelled / Mitigated') : (lang === 'te' ? 'పరిశీలన' : 'Review')}</span>
                    </div>
                    <p>${lang === 'te' ? cn.te : cn.en}</p>
                  </div>`).join('')}
              </div>`;
          })()}

          <!-- Side-by-Side Classic Parchment Kundali Charts (North / South / East Indian · D-1 & D-9) -->
          <div class="kundali-section">
            <div class="kundali-head">
              <div>
                <h4>${lang === 'te' ? 'జాతక చక్రాలు (కుండలి)' : 'Birth Charts (Kundali)'}</h4>
                <small>${lang === 'te' ? 'ఉత్తర / దక్షిణ / తూర్పు భారత శైలి · రాశి (D-1) & నవాంశ (D-9)' : 'Traditional parchment style · Switch North, South & East Indian below'}</small>
              </div>
              <div class="kundali-toggle no-print" role="group" aria-label="Chart type">
                <button type="button" class="k-tog ${matchChartMode === 'd1' ? 'is-active' : ''}" data-chart-mode="d1">${lang === 'te' ? 'రాశి (D-1)' : 'Rasi (D-1)'}</button>
                <button type="button" class="k-tog ${matchChartMode === 'd9' ? 'is-active' : ''}" data-chart-mode="d9">${lang === 'te' ? 'నవాంశ (D-9)' : 'Navamsa (D-9)'}</button>
              </div>
            </div>

            <div class="kundali-grid">
              <div class="va-chart-col">
                <div class="va-ribbon">${brideDispName} — ${matchChartMode === 'd9' ? 'D-9' : (lang === 'te' ? 'రాశి' : 'Rasi')}</div>
                ${renderKundali(brideChart, {
                  personName: brideDispName,
                  dateLine: fmtBirthDateLine(bride.dob),
                  timeLine: fmtBirthTimeLine(bride.tob),
                  rashiLabel: lang === 'te' ? RASHIS[brideRashi].te : RASHIS[brideRashi].en,
                  nakLabel: `${lang === 'te' ? engine.NAK_TE[brideNak] : engine.NAK_EN[brideNak]}${brideChart?.moment?.pada ? ` (${lang === 'te' ? 'పా' : 'P'}${brideChart.moment.pada})` : ''}`
                }, matchChartMode, lang)}
              </div>
              <div class="va-chart-col">
                <div class="va-ribbon is-groom">${groomDispName} — ${matchChartMode === 'd9' ? 'D-9' : (lang === 'te' ? 'రాశి' : 'Rasi')}</div>
                ${renderKundali(groomChart, {
                  personName: groomDispName,
                  dateLine: fmtBirthDateLine(groom.dob),
                  timeLine: fmtBirthTimeLine(groom.tob),
                  rashiLabel: lang === 'te' ? RASHIS[groomRashi].te : RASHIS[groomRashi].en,
                  nakLabel: `${lang === 'te' ? engine.NAK_TE[groomNak] : engine.NAK_EN[groomNak]}${groomChart?.moment?.pada ? ` (${lang === 'te' ? 'పా' : 'P'}${groomChart.moment.pada})` : ''}`
                }, matchChartMode, lang)}
              </div>
            </div>
            ${renderRegionTabs(lang)}
          </div>

          <!-- Print-Only Secondary Kundali Pair (so Print/PDF always includes BOTH D-1 & D-9!) -->
          <div class="print-only-d9">
            <h4>${lang === 'te' ? (matchChartMode === 'd9' ? 'రాశి చక్రాలు (D-1)' : 'నవాంశ చక్రాలు (D-9)') : (matchChartMode === 'd9' ? 'Rasi Charts (D-1)' : 'Navamsa Charts (D-9)')}</h4>
            <div class="kundali-grid">
              <div class="va-chart-col">
                <div class="va-ribbon">${brideDispName} — ${matchChartMode === 'd9' ? (lang === 'te' ? 'రాశి (D-1)' : 'Rasi (D-1)') : (lang === 'te' ? 'నవాంశ (D-9)' : 'Navamsa (D-9)')}</div>
                ${renderKundali(brideChart, {
                  personName: brideDispName,
                  dateLine: fmtBirthDateLine(bride.dob),
                  timeLine: fmtBirthTimeLine(bride.tob),
                  rashiLabel: lang === 'te' ? RASHIS[brideRashi].te : RASHIS[brideRashi].en,
                  nakLabel: `${lang === 'te' ? engine.NAK_TE[brideNak] : engine.NAK_EN[brideNak]}${brideChart?.moment?.pada ? ` (${lang === 'te' ? 'పా' : 'P'}${brideChart.moment.pada})` : ''}`
                }, matchChartMode === 'd9' ? 'd1' : 'd9', lang)}
              </div>
              <div class="va-chart-col">
                <div class="va-ribbon is-groom">${groomDispName} — ${matchChartMode === 'd9' ? (lang === 'te' ? 'రాశి (D-1)' : 'Rasi (D-1)') : (lang === 'te' ? 'నవాంశ (D-9)' : 'Navamsa (D-9)')}</div>
                ${renderKundali(groomChart, {
                  personName: groomDispName,
                  dateLine: fmtBirthDateLine(groom.dob),
                  timeLine: fmtBirthTimeLine(groom.tob),
                  rashiLabel: lang === 'te' ? RASHIS[groomRashi].te : RASHIS[groomRashi].en,
                  nakLabel: `${lang === 'te' ? engine.NAK_TE[groomNak] : engine.NAK_EN[groomNak]}${groomChart?.moment?.pada ? ` (${lang === 'te' ? 'పా' : 'P'}${groomChart.moment.pada})` : ''}`
                }, matchChartMode === 'd9' ? 'd1' : 'd9', lang)}
              </div>
            </div>
          </div>

          <!-- Kuja Dosha (Manglik) Side-by-Side Check -->
          <div class="kuja-grid">
            ${kujaCard(brideDispName, kujaB, 'is-bride')}
            ${kujaCard(groomDispName, kujaG, 'is-groom')}
          </div>

          <!-- Papashamya (South Indian Malefic Dosha Balance) + Lagna/D-9 Synergy -->
          <div class="match-deep-grid">
            <div class="ve-card">
              <div class="ve-card__head">
                <h4>${lang === 'te' ? 'పాపసామ్యం (దోష సమతుల్యత)' : 'Papashamya (Dosha Point Balance)'}</h4>
                <small>${lang === 'te' ? 'లగ్నం, చంద్ర, శుక్రుల నుండి 1, 2, 4, 7, 8, 12 స్థానాల కుజ/శని/రవి/రాహు/కేతు బలం' : 'Mars, Saturn, Sun, Rahu & Ketu points in houses 1, 2, 4, 7, 8, 12'}</small>
              </div>
              <div class="papa-compare">
                <div class="papa-col is-bride">
                  <small>${brideDispName}</small>
                  <strong>${papaB.total}</strong>
                  <span>${lang === 'te' ? `లగ్న: ${papaB.fromLagna} · చంద్ర: ${papaB.fromMoon} · శుక్ర: ${papaB.fromVenus}` : `Lagna: ${papaB.fromLagna} · Moon: ${papaB.fromMoon} · Venus: ${papaB.fromVenus}`}</span>
                </div>
                <div class="papa-badge ${syn.papaBalanced ? 'is-ok' : 'is-warn'}">
                  ${syn.papaBalanced ? (lang === 'te' ? '✓ సమన్వయం' : '✓ Balanced') : (lang === 'te' ? 'పరిశీలన' : 'Review')}
                </div>
                <div class="papa-col is-groom">
                  <small>${groomDispName}</small>
                  <strong>${papaG.total}</strong>
                  <span>${lang === 'te' ? `లగ్న: ${papaG.fromLagna} · చంద్ర: ${papaG.fromMoon} · శుక్ర: ${papaG.fromVenus}` : `Lagna: ${papaG.fromLagna} · Moon: ${papaG.fromMoon} · Venus: ${papaG.fromVenus}`}</span>
                </div>
              </div>
            </div>

            <div class="ve-card">
              <div class="ve-card__head">
                <h4>${lang === 'te' ? 'లగ్నం, నవాంశ (D-9) & సప్తమాధిపతి సమన్వయం' : 'Lagna, Navamsa (D-9) & 7th House Synergy'}</h4>
                <small>${lang === 'te' ? 'కేవలం 36 గుణాలే కాకుండా అసలు జాతక బల పరిశీలన' : 'True Vedic marriage check beyond Moon-sign points'}</small>
              </div>
              <div class="syn-list">
                <div><span>${lang === 'te' ? 'లగ్న సంబంధం' : 'Lagna Axis'}</span><strong class="${syn.lagGood ? 'is-ok' : 'is-mid'}">${syn.lagDist ? (lang === 'te' ? `${syn.lagDist}వ భావం · ${syn.lagGood ? 'శుభం' : 'సాధారణం'}` : `H${syn.lagDist} · ${syn.lagGood ? 'Harmonious' : 'Moderate'}`) : '—'}</strong></div>
                <div><span>${lang === 'te' ? 'నవాంశ (D-9) చంద్ర' : 'D-9 Moon Harmony'}</span><strong class="${syn.d9Good ? 'is-ok' : 'is-mid'}">${syn.d9MoonDist ? (lang === 'te' ? `${syn.d9MoonDist}వ భావం · ${syn.d9Good ? 'అనుకూలం' : 'సమన్వయం'}` : `H${syn.d9MoonDist} · ${syn.d9Good ? 'Supportive' : 'Adjust'}`) : '—'}</strong></div>
                <div><span>${lang === 'te' ? `${brideDispName} 7వ అధిపతి` : `${brideDispName} 7th Lord`}</span><strong>${lang === 'te' ? `${syn.bL7.te} (H${syn.bL7.house}, ${syn.bL7.digTe})` : `${syn.bL7.en} (H${syn.bL7.house}, ${syn.bL7.digEn})`}</strong></div>
                <div><span>${lang === 'te' ? `${groomDispName} 7వ అధిపతి` : `${groomDispName} 7th Lord`}</span><strong>${lang === 'te' ? `${syn.gL7.te} (H${syn.gL7.house}, ${syn.gL7.digTe})` : `${syn.gL7.en} (H${syn.gL7.house}, ${syn.gL7.digEn})`}</strong></div>
                <div><span>${lang === 'te' ? 'గురు / శుక్ర కారకత్వం' : 'Karaka (Jup / Ven)'}</span><strong>${lang === 'te' ? `గురు: ${syn.bJupDig.te} · శుక్ర: ${syn.gVenDig.te}` : `Jup: ${syn.bJupDig.en} · Ven: ${syn.gVenDig.en}`}</strong></div>
              </div>
            </div>
          </div>

          <!-- Side-by-Side Couple Profile Summary Table -->
          <div class="match-section-head"><h4>${lang === 'te' ? 'వధూవరుల పూర్తి పోలిక పట్టిక' : 'Bride vs Groom Quick Comparison'}</h4></div>
          <div class="match-table-wrap">
            <table class="match-table pp-table">
              <thead><tr><th>${lang === 'te' ? 'అంశం' : 'Attribute'}</th><th>${brideDispName}</th><th>${groomDispName}</th></tr></thead>
              <tbody>
                <tr><td><strong>${lang === 'te' ? 'లగ్నం' : 'Lagna'}</strong></td><td>${bLagObj ? (lang === 'te' ? bLagObj.rashiTe : bLagObj.rashiEn) : '—'}</td><td>${gLagObj ? (lang === 'te' ? gLagObj.rashiTe : gLagObj.rashiEn) : '—'}</td></tr>
                <tr><td><strong>${ui.rashi}</strong></td><td>${lang === 'te' ? RASHIS[brideRashi].te : RASHIS[brideRashi].en}</td><td>${lang === 'te' ? RASHIS[groomRashi].te : RASHIS[groomRashi].en}</td></tr>
                <tr><td><strong>${ui.nakshatra}</strong></td><td>${lang === 'te' ? `${engine.NAK_TE[brideNak]} ${bPadaVal ? `(పా${bPadaVal})` : ''}` : `${engine.NAK_EN[brideNak]} ${bPadaVal ? `(P${bPadaVal})` : ''}`}</td><td>${lang === 'te' ? `${engine.NAK_TE[groomNak]} ${gPadaVal ? `(పా${gPadaVal})` : ''}` : `${engine.NAK_EN[groomNak]} ${gPadaVal ? `(P${gPadaVal})` : ''}`}</td></tr>
                <tr><td><strong>${ui.gana} / ${ui.nadi}</strong></td><td>${GANA_NAMES[lang === 'te' ? 'te' : 'en'][NAK_GANA[brideNak]]} · ${NADI_NAMES[lang === 'te' ? 'te' : 'en'][NAK_NADI[brideNak]]}</td><td>${GANA_NAMES[lang === 'te' ? 'te' : 'en'][NAK_GANA[groomNak]]} · ${NADI_NAMES[lang === 'te' ? 'te' : 'en'][NAK_NADI[groomNak]]}</td></tr>
                <tr><td><strong>${lang === 'te' ? 'ప్రస్తుత మహాదశ' : 'Running Mahadasha'}</strong></td><td>${vimB?.currentMaha ? (lang === 'te' ? `${vimB.currentMaha.te} – ${vimB.currentAntar?.te || ''}` : `${vimB.currentMaha.en} – ${vimB.currentAntar?.en || ''}`) : '—'}</td><td>${vimG?.currentMaha ? (lang === 'te' ? `${vimG.currentMaha.te} – ${vimG.currentAntar?.te || ''}` : `${vimG.currentMaha.en} – ${vimG.currentAntar?.en || ''}`) : '—'}</td></tr>
                <tr><td><strong>${lang === 'te' ? 'తదుపరి దశ మార్పు' : 'Next Dasha Change'}</strong></td><td>${vimB?.currentMaha ? fmtDateShort(vimB.currentMaha.end) : '—'}</td><td>${vimG?.currentMaha ? fmtDateShort(vimG.currentMaha.end) : '—'}</td></tr>
              </tbody>
            </table>
          </div>

          <!-- 10-Year Dasha Sandhi Timeline -->
          ${(vimB?.mahadashas?.length && vimG?.mahadashas?.length) ? `
            <div class="ve-card" style="margin-top:0.85rem">
              <div class="ve-card__head">
                <h4>${lang === 'te' ? 'దశ సంధి పరిశీలన (రాబోయే 10 సంవత్సరాలు)' : 'Dasha Sandhi Check (Next 10 Years)'}</h4>
                <small>${lang === 'te' ? 'ఇద్దరి మహాదశలు ఒకే ఏడాదిలో మారితే దశ సంధి అంటారు' : 'Checks whether both partners shift Mahadasha within 12 months'}</small>
              </div>
              <div class="sandhi-cols">
                <div>
                  <strong class="sandhi-who is-bride">${brideDispName}</strong>
                  ${vimB.mahadashas.filter((x) => x.end > now && x.start.getTime() < now.getTime() + 10 * 365.24 * 86400000).map((x) => `
                    <div class="sandhi-item ${x.isCurrent ? 'is-now' : ''}"><span>${lang === 'te' ? x.te : x.en}</span><small>${fmtDateShort(x.displayStart)} → ${fmtDateShort(x.end)}</small></div>`).join('')}
                </div>
                <div>
                  <strong class="sandhi-who is-groom">${groomDispName}</strong>
                  ${vimG.mahadashas.filter((x) => x.end > now && x.start.getTime() < now.getTime() + 10 * 365.24 * 86400000).map((x) => `
                    <div class="sandhi-item ${x.isCurrent ? 'is-now' : ''}"><span>${lang === 'te' ? x.te : x.en}</span><small>${fmtDateShort(x.displayStart)} → ${fmtDateShort(x.end)}</small></div>`).join('')}
                </div>
              </div>
            </div>` : ''}

          <!-- Dual Scoring Tables: 10 Poruthams + 36 Gunas -->
          <div class="match-section-head"><h4>${lang === 'te' ? 'దక్షిణ భారత దశకూట (10 పొంతనలు)' : 'South Indian Dashakoota (10 Poruthams)'}</h4></div>
          <div class="porutham-grid">
            ${dk.items.map((it) => `
              <div class="porutham-card ${it.ok ? 'is-ok' : 'is-no'}">
                <span class="porutham-mark">${it.ok ? '✓' : '✕'}</span>
                <div>
                  <strong>${it.name}</strong>
                  <small>${it.note}</small>
                </div>
              </div>`).join('')}
          </div>

          <div class="match-section-head"><h4>${lang === 'te' ? 'అష్టకూట గుణ మేళనం (36 గుణాలు)' : 'Ashtakoota Gun Milan (36 Points)'}</h4></div>
          <div class="match-table-wrap">
            <table class="match-table">
              <thead>
                <tr><th>${ui.koota}</th><th>${ui.brideVal}</th><th>${ui.groomVal}</th><th>${ui.points}</th><th>${ui.meaning}</th></tr>
              </thead>
              <tbody>
                ${m.rows.map((r) => `
                  <tr class="${r.pts === 0 ? 'is-zero' : r.pts === r.max ? 'is-full' : ''}">
                    <td><strong>${r.name}</strong></td>
                    <td>${r.b}</td>
                    <td>${r.g}</td>
                    <td><strong>${r.pts} / ${r.max}</strong></td>
                    <td>${r.note}</td>
                  </tr>`).join('')}
              </tbody>
            </table>
          </div>

          <!-- AstroSage-Style Overall Match Making Conclusion -->
          <div class="match-conclusion ${verdict.cls}">
            <h4>${lang === 'te' ? 'తుది ఫలితం / సారాంశం' : 'Match Making Conclusion'}</h4>
            <p>${lang === 'te'
              ? `అష్టకూట గుణ మేళనంలో <strong>${m.total}/36</strong> గుణాలు మరియు దక్షిణ భారత దశకూటంలో <strong>${dk.score}/10</strong> పొంతనలు లభించాయి. ${
                  m.total >= 24 ? 'ఇది శుభప్రదమైన, బలమైన వివాహ పొంతనగా పరిగణించబడుతుంది.'
                  : m.total >= 18 ? 'ఇది ఆమోదయోగ్యమైన పొంతన; కుటుంబ సమన్వయం మరియు పెద్దల ఆశీస్సులతో ముందుకు వెళ్ళవచ్చు.'
                  : 'గుణాల సంఖ్య తక్కువగా ఉన్నందున కుటుంబ పురోహితులతో పూర్తి జాతక పరిశీలన చేయించుకోవాలి.'
                } ${
                  kujaCancelled ? 'ఇద్దరికీ కుజ దోషం సమానంగా ఉండటంతో సమన్వయం సూచించబడింది.'
                  : (!kujaB.hasDosha && !kujaG.hasDosha) ? 'ఇద్దరికీ కుజ దోషం లేదు.'
                  : 'ఒకరికి మాత్రమే కుజ దోషం సూచన ఉన్నందున పండితులతో పరిహారాలు పరిశీలించాలి.'
                }`
              : `Ashtakoota Guna Milan score is <strong>${m.total}/36</strong> and South Indian Dashakoota is <strong>${dk.score}/10</strong>. ${
                  m.total >= 32 ? 'This is an <strong>excellent match</strong> with deep cosmic harmony across nearly all parameters.'
                  : m.total >= 24 ? 'This is a <strong>very good match</strong> indicating strong emotional and family compatibility.'
                  : m.total >= 18 ? 'This is an <strong>acceptable match</strong>; mutual understanding and full chart review support a harmonious marriage.'
                  : 'Score is below the traditional 18-point threshold — consulting an experienced family purohit is strongly advised.'
                } ${
                  kujaCancelled ? 'Both profiles show Mars in Kuja houses, indicating <strong>mutual balance/cancellation</strong>.'
                  : (!kujaB.hasDosha && !kujaG.hasDosha) ? 'Neither profile shows Kuja (Mangal) Dosha from Lagna or Moon.'
                  : 'One profile shows Kuja (Mangal) Dosha from Lagna/Moon — please verify specific house strength and cancellations with a pandit.'
                } Along with points, always evaluate overall health, longevity (Ayush), and family harmony.`}</p>
          </div>

          <!-- Match Incompatibility Remedies, Temple Guide & Name Correction (Vyavaharika Nama) -->
          ${(() => {
            if (!ve?.evalMatchRemedies) return '';
            const remData = ve.evalMatchRemedies({
              brideName: bride.name,
              groomName: groom.name,
              brideNak,
              groomNak,
              bridePada: bPadaVal,
              groomPada: gPadaVal,
              milan: m,
              dk,
              kujaB,
              kujaG,
              kujaCancelled,
              nadiCancelled,
              bhakootCancelled,
              sandhi,
              papaBalanced: syn.papaBalanced,
              syn
            });
            const ng = remData.nameGuide;
            const bNumOk = ng.brideNum.valid && bride.name !== 'Bride';
            const gNumOk = ng.groomNum.valid && groom.name !== 'Groom';
            return `
              <div class="match-remedies-panel is-${remData.severity}">
                <div class="match-remedies-head">
                  <div>
                    <h4>${remData.hasMismatch
                      ? (lang === 'te' ? 'పొంతన దోష నివారణ, పరిహారాలు & నామ సూచనలు' : 'Compatibility Remedies, Pariharams & Name Harmony Guide')
                      : (lang === 'te' ? 'అద్భుత పొంతన — శుభ ఆశీస్సులు & నామ సూచనలు' : 'Strong Match — Blessings & Name Harmony Guide')}</h4>
                    <small>${remData.hasMismatch
                      ? (lang === 'te' ? 'గుర్తించిన దోషాలు / అసమతుల్యతల కోసం సంప్రదాయ దక్షిణ భారత పరిహారాలు (కుటుంబ పురోహితులతో నిర్ధారించండి)' : 'Traditional South Indian remedies tailored to the exact mismatches flagged above — confirm rituals with your family purohit')
                      : (lang === 'te' ? 'ప్రధాన దోషాలు ఏవీ లేవు — అదనపు శుభం కోసం ఆలయ దర్శనం & పిలుపు పేరు సూచనలు' : 'No major uncancelled mismatches detected — optional blessings & traditional naming letters below')}</small>
                  </div>
                  <span class="astro-pill ${remData.severity === 'high' ? 'is-caution' : remData.severity === 'mid' ? 'is-mid' : 'is-good'}">
                    ${remData.hasMismatch
                      ? (lang === 'te' ? `${remData.remedies.length} సూచనలు` : `${remData.remedies.length} Action Items`)
                      : (lang === 'te' ? 'దోషాలు లేవు ✓' : 'All Clear ✓')}
                  </span>
                </div>

                ${remData.hasMismatch ? `
                  <div class="rem-cards-grid">
                    ${remData.remedies.map((r) => `
                      <article class="rem-card is-${r.sev}">
                        <div class="rem-card__top">
                          <strong>${lang === 'te' ? r.titleTe : r.titleEn}</strong>
                          <span class="rem-when">${lang === 'te' ? r.whenTe : r.whenEn}</span>
                        </div>
                        <p>${lang === 'te' ? r.actionTe : r.actionEn}</p>
                      </article>`).join('')}
                  </div>` : `
                  <p class="rem-clear-note">${lang === 'te'
                    ? 'ఈ జతకు ప్రధాన వివాహ దోషాలు లేవు. శుభ ముహూర్తం ఎంచుకుని, పెద్దల ఆశీస్సులతో మరియు దైవారాధనతో ముందుకు సాగవచ్చు.'
                    : 'No major uncancelled doshas were flagged for this couple. Proceed happily with elders’ blessings and a well-chosen auspicious muhurtham.'}</p>`}

                <!-- Name Correction / Calling Name (Vyavaharika Nama / Pelli Peru) -->
                <div class="name-harmony-box">
                  <div class="name-harmony-head">
                    <h5>${lang === 'te' ? 'పేరు మార్పు / పిలుపు పేరు (వ్యవహారిక నామం / పెళ్లి పేరు) సూచనలు' : 'Name Correction & Calling Name (Vyavaharika Nama / Pelli Peru) Guide'}</h5>
                    ${(bNumOk && gNumOk && ng.compatible !== null)
                      ? `<span class="astro-pill ${ng.compatible ? 'is-good' : 'is-mid'}">${ng.compatible ? (lang === 'te' ? 'పేరు సంఖ్యలు మిత్రులు ✓' : 'Name Numbers Friendly ✓') : (lang === 'te' ? 'చిన్న మార్పు సూచన' : 'Optional Spelling Balance')}</span>`
                      : ''}
                  </div>
                  <div class="name-num-grid">
                    <div class="name-num-card">
                      <small>${brideDispName}</small>
                      <strong>${bNumOk ? `${ng.brideNum.root} · ${lang === 'te' ? ng.bridePlanetTe : ng.bridePlanetEn}` : (lang === 'te' ? 'పేరు నమోదు చేయండి' : 'Enter full name')}</strong>
                      <span>${lang === 'te' ? `జన్మ పాద నామాక్షరం: ${ng.brideLuckySylTe}` : `Birth Star Letter: ${ng.brideLuckySylEn}`}</span>
                    </div>
                    <div class="name-num-card">
                      <small>${groomDispName}</small>
                      <strong>${gNumOk ? `${ng.groomNum.root} · ${lang === 'te' ? ng.groomPlanetTe : ng.groomPlanetEn}` : (lang === 'te' ? 'పేరు నమోదు చేయండి' : 'Enter full name')}</strong>
                      <span>${lang === 'te' ? `జన్మ పాద నామాక్షరం: ${ng.groomLuckySylTe}` : `Birth Star Letter: ${ng.groomLuckySylEn}`}</span>
                    </div>
                    <div class="name-num-card is-highlight">
                      <small>${lang === 'te' ? 'వివాహ పిలుపు పేరు అక్షరాలు (పెళ్లి పేరు)' : 'Auspicious Calling-Name Starts'}</small>
                      <strong>${(lang === 'te' ? ng.pelliPeruLettersTe : ng.pelliPeruLettersEn).join(' · ')}</strong>
                      <span>${lang === 'te' ? `అనుకూల సంఖ్యలు: ${ng.targetLabelTe}` : `Friendly Numbers: ${ng.targetLabelEn}`}</span>
                    </div>
                  </div>
                  <p class="name-harmony-note">${lang === 'te' ? ng.adviceTe : ng.adviceEn}</p>
                  <div class="pelli-tester no-print">
                    <label>
                      <span>${lang === 'te' ? 'కొత్త పిలుపు పేరు / స్పెల్లింగ్ పరీక్షించండి (తెలుగు లేదా ఇంగ్లీష్):' : 'Try Alternate Spelling / Pelli Peru (English or Telugu):'}</span>
                      <div class="pelli-tester__row">
                        <input type="text" id="pelliNameInput" class="astro-input" placeholder="${lang === 'te' ? 'ఉదా: శ్రీలక్ష్మి లేదా Srilakshmi' : 'e.g. Srilakshmi or శ్రీలక్ష్మి'}" value="${testPelliName.replace(/"/g, '&quot;')}" maxlength="32">
                        <button type="button" id="pelliTestBtn" class="btn btn--outline saved-btn">${lang === 'te' ? 'పరీక్షించండి' : 'Check'}</button>
                      </div>
                    </label>
                    ${(() => {
                      if (!testPelliName.trim() || !ve?.calcNameNumber) return '';
                      const tn = ve.calcNameNumber(testPelliName);
                      if (!tn.valid) return '';
                      const pl = ve.NAME_PLANET?.[tn.root] || ['—', '—'];
                      const refRoot = ng.groomNum.valid ? ng.groomNum.root : (ng.brideNum.valid ? ng.brideNum.root : 0);
                      const isFr = refRoot ? (tn.root === refRoot || (ve.NAME_FRIENDS?.[refRoot] || []).includes(tn.root)) : true;
                      return `<div class="pelli-tester__res ${isFr ? 'is-ok' : 'is-warn'}">
                        <strong>${testPelliName} → ${tn.root} (${lang === 'te' ? pl[1] : pl[0]})</strong>
                        <span>${isFr ? (lang === 'te' ? '✓ అనుకూల సంఖ్య — శుభం!' : '✓ Friendly Match — Harmonious!') : (lang === 'te' ? `కొంచెం మార్పు ప్రయత్నించండి (${ng.targetLabelTe})` : `Try tweaking spelling toward ${ng.targetLabelEn}`)}</span>
                      </div>`;
                    })()}
                  </div>
                </div>

                <!-- Recommended Andhra / South Indian Temples -->
                <div class="rem-temples">
                  <strong>${lang === 'te' ? 'సూచించిన పుణ్యక్షేత్రాలు (దర్శనం & శాంతి):' : 'Recommended Temples for Blessings & Shanti:'}</strong>
                  <div class="rem-temple-pills">
                    ${remData.templeList.map((t) => `<span>${lang === 'te' ? t.te : t.en}</span>`).join('')}
                  </div>
                </div>
              </div>`;
          })()}

          <!-- Collapsible Planetary Degrees Table (Graha Sthiti — auto-expanded on print!) -->
          <details class="graha-details" id="matchGrahaDetails">
            <summary>${lang === 'te' ? 'గ్రహ స్థితి — ఖచ్చితమైన డిగ్రీలు, రాశ్యాధిపతి & నక్షత్రాధిపతి (చూడండి)' : 'View Detailed Planet Positions (Graha Sthiti — R/C, Sign Lord, Degrees, Nak Lord & D-9)'}</summary>
            <h5 style="margin:0.75rem 0 0.25rem;color:var(--maroon-800)">${brideDispName}</h5>
            ${renderPlanetPosTable(brideChart, lang)}
            <h5 style="margin:0.85rem 0 0.25rem;color:var(--green-900)">${groomDispName}</h5>
            ${renderPlanetPosTable(groomChart, lang)}
          </details>
          <div class="patrika-footer">
            ${lang === 'te' ? 'ది హుస్సేన్ — ప్రీమియం ఫుడ్, క్యాటరింగ్ & ఈవెంట్ మేనేజ్‌మెంట్ · ముదినేపల్లి, ఆంధ్రప్రదేశ్' : 'The Hussain — Premium Food, Catering & Event Management · Mudinepalli, Andhra Pradesh'}
          </div>
        </div>`;

      // Build standalone complete downloadable HTML report for BOTH Accepted AND Rejected matches!
      if (brideChart && groomChart) {
        const bMeta = { personName: brideDispName, dateLine: fmtBirthDateLine(bride.dob), timeLine: fmtBirthTimeLine(bride.tob), rashiLabel: lang === 'te' ? RASHIS[brideRashi].te : RASHIS[brideRashi].en, nakLabel: `${lang === 'te' ? engine.NAK_TE[brideNak] : engine.NAK_EN[brideNak]}${bPadaVal ? ` (${lang === 'te' ? 'పా' : 'P'}${bPadaVal})` : ''}` };
        const gMeta = { personName: groomDispName, dateLine: fmtBirthDateLine(groom.dob), timeLine: fmtBirthTimeLine(groom.tob), rashiLabel: lang === 'te' ? RASHIS[groomRashi].te : RASHIS[groomRashi].en, nakLabel: `${lang === 'te' ? engine.NAK_TE[groomNak] : engine.NAK_EN[groomNak]}${gPadaVal ? ` (${lang === 'te' ? 'పా' : 'P'}${gPadaVal})` : ''}` };
        const remD = ve?.evalMatchRemedies ? ve.evalMatchRemedies({
          brideName: bride.name, groomName: groom.name, brideNak, groomNak, bridePada: bPadaVal, groomPada: gPadaVal,
          milan: m, dk, kujaB, kujaG, kujaCancelled, nadiCancelled, bhakootCancelled, sandhi, papaBalanced: syn.papaBalanced, syn
        }) : null;
        const absBase = `${window.location.origin}${window.location.pathname.replace(/[^/]*$/, '')}`;
        const fixImg = (h) => String(h || '').replace(/src="images\//g, `src="${absBase}images/`);
        const safeSlug = (x) => String(x || 'Couple').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'Couple';
        const muhRow = (it, lbl) => `<tr><td><strong>${lbl}</strong>${it.isHigh ? ' ★' : ''}</td><td>${lang === 'te' ? it.labelTe : it.labelEn}</td><td><strong>${it.timeWindow}</strong></td><td>${lang === 'te' ? `${it.masamTe} · ${it.tithiTe} · ${it.nakTe}` : `${it.masamEn} · ${it.tithiEn} · ${it.nakEn}`}</td></tr>`;
        const repTitle = isMatchAccepted
          ? (lang === 'te' ? 'సంపూర్ణ వివాహ పొంతన పత్రిక' : 'Complete Vivaha Patrika — Marriage Report')
          : (lang === 'te' ? 'పొంతన తిరస్కరణ విశ్లేషణ రిపోర్ట్' : 'Compatibility Rejection & Analysis Report');
        const repFilePrefix = isMatchAccepted ? 'Vivaha-Patrika' : 'Match-Rejection-Report';

        lastMatchDownload = {
          filename: `${repFilePrefix}-${safeSlug(bride.name)}-${safeSlug(groom.name)}.html`,
          html: `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${repTitle} — ${brideDispName} &amp; ${groomDispName}</title>
<link rel="stylesheet" href="${absBase}styles.css?v=20270102f">
<style>
  body{background:#f8f1e4;color:#2b1b12;font-family:'DM Sans','Noto Sans Telugu',system-ui,sans-serif;margin:0;padding:18px;}
  .vp-wrap{max-width:980px;margin:0 auto;background:#fffdf8;border:2px solid ${isMatchAccepted ? '#c99d4e' : '#b91c1c'};border-radius:16px;padding:22px;box-shadow:0 8px 30px rgba(88,16,32,.1);}
  .vp-bar{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:14px;padding-bottom:10px;border-bottom:1px dashed #d6b274;}
  .vp-bar button{background:#6b1428;color:#fef3c7;border:0;border-radius:999px;padding:9px 18px;font-weight:700;cursor:pointer;}
  .vp-sec{margin:16px 0;padding:14px;border:1px solid #e5d2ad;border-radius:12px;background:#fff;break-inside:avoid;}
  .vp-sec.is-reject{border-color:#fca5a5;background:#fff8f8;}
  .vp-sec h3{margin:0 0 8px;color:#581020;font-size:1.05rem;border-bottom:1px solid #efe0c1;padding-bottom:4px;}
  .vp-sec.is-reject h3{color:#991b1b;border-bottom-color:#fecaca;}
  .vp-grid2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;}
  .vp-kpis{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:10px 0 14px;}
  .vp-kpi{background:#fff;border:1.5px solid #e0c794;border-radius:10px;padding:10px;text-align:center;}
  .vp-kpi small{display:block;font-size:.73rem;color:#6b5344;font-weight:700;}
  .vp-kpi strong{display:block;font-size:1.25rem;color:#581020;margin-top:2px;}
  .vp-tbl{width:100%;border-collapse:collapse;font-size:.82rem;}
  .vp-tbl th,.vp-tbl td{border:1px solid #e7d7b8;padding:6px 8px;text-align:left;}
  .vp-tbl th{background:#f8ecd3;color:#581020;}
  @media(max-width:720px){.vp-grid2,.vp-kpis{grid-template-columns:1fr 1fr;}}
  @media(max-width:480px){.vp-grid2,.vp-kpis{grid-template-columns:1fr;}}
  @media print{body{background:#fff;padding:0;}.vp-bar{display:none!important;}.vp-wrap{border:0;box-shadow:none;padding:0;max-width:100%;}}
</style>
</head>
<body>
<div class="vp-wrap">
  <div class="vp-bar">
    <strong>${lang === 'te' ? `ది హుస్సేన్ · ${repTitle}` : `The Hussain · ${repTitle}`}</strong>
    <button type="button" onclick="window.print()">${lang === 'te' ? 'PDF గా సేవ్ / ప్రింట్' : 'Save as PDF / Print'}</button>
  </div>
  <div class="patrika-cover" style="display:block;margin-bottom:14px;${!isMatchAccepted ? 'background:linear-gradient(135deg,#7f1d1d,#450a0a);border-color:#fca5a5;' : ''}">
    <span class="patrika-om">ॐ</span>
    <h3>${repTitle}</h3>
    <p>${brideDispName} (${fmtBirthDateLine(bride.dob)} · ${fmtBirthTimeLine(bride.tob)} · ${bride.loc.label}) ♥ ${groomDispName} (${fmtBirthDateLine(groom.dob)} · ${fmtBirthTimeLine(groom.tob)} · ${groom.loc.label})</p>
  </div>
  <div class="verdict-gate is-${decisionObj.priority}" style="margin:0 0 14px;">
    <span class="verdict-badge is-${decisionObj.priority}">${decisionObj.priority === 'rejected' ? (lang === 'te' ? '✕ అనుకూలం కాదు — తిరస్కరించబడింది' : '✕ NOT COMPATIBLE — REJECTED') : decisionObj.priority === 'high' ? (lang === 'te' ? '★ అత్యధిక ప్రాధాన్యత పొంతన' : '★ HIGH PRIORITY MATCH') : (lang === 'te' ? '✓ అనుకూల పొంతన' : '✓ COMPATIBLE MATCH')}</span>
    <h3>${lang === 'te' ? decisionObj.headlineTe : decisionObj.headlineEn}</h3>
    <p>${lang === 'te' ? decisionObj.summaryTe : decisionObj.summaryEn}</p>
  </div>
  <div class="vp-kpis">
    <div class="vp-kpi"><small>${ui.scoreLabel}</small><strong>${m.total} / 36</strong></div>
    <div class="vp-kpi"><small>${lang === 'te' ? 'దశకూట (10 పొంతనలు)' : '10 Poruthams'}</small><strong>${dk.score} / 10</strong></div>
    <div class="vp-kpi"><small>${lang === 'te' ? 'వివాహ సూచిక' : 'Vivaha Index'}</small><strong>${syn.index} / 100</strong></div>
    <div class="vp-kpi"><small>${lang === 'te' ? 'పాపసామ్యం' : 'Papashamya'}</small><strong>${papaB.total} vs ${papaG.total}</strong></div>
  </div>
  ${!isMatchAccepted ? `
  <div class="vp-sec is-reject">
    <h3>${lang === 'te' ? '✕ ఈ జత వివాహానికి ఎందుకు అనుకూలం కాదు? (స్పష్టమైన కారణాలు)' : '✕ Exact Reasons Why This Match Was Rejected'}</h3>
    <ol style="margin:0;padding-left:1.25rem;color:#7f1d1d;font-size:.88rem;line-height:1.6;">
      ${decisionObj.reasons.map((rs) => `<li style="margin-bottom:4px;"><strong>${lang === 'te' ? rs.te : rs.en}</strong></li>`).join('')}
    </ol>
    <p style="margin:10px 0 0;font-size:.8rem;color:#7f1d1d;">${lang === 'te' ? 'నిష్పక్షపాత గమనిక: ప్రధాన దోషాల కారణంగా నిశ్చితార్థం మరియు వివాహ ముహూర్త తేదీలు ఈ రిపోర్ట్‌లో ఇవ్వబడలేదు.' : 'Unbiased verdict note: Engagement & Marriage muhurtham dates are intentionally omitted because critical compatibility checks failed.'}</p>
  </div>` : ''}
  <div class="vp-sec">
    <h3>${lang === 'te' ? 'రాశి కుండలి చక్రాలు (D-1)' : 'Both Birth Kundali Charts — Rasi (D-1)'}</h3>
    <div class="vp-grid2">
      <div><div class="va-ribbon">${brideDispName} — D-1</div>${fixImg(renderKundali(brideChart, bMeta, 'd1', lang))}</div>
      <div><div class="va-ribbon is-groom">${groomDispName} — D-1</div>${fixImg(renderKundali(groomChart, gMeta, 'd1', lang))}</div>
    </div>
  </div>
  <div class="vp-sec">
    <h3>${lang === 'te' ? 'నవాంశ చక్రాలు (D-9)' : 'Both Navamsa Charts — (D-9)'}</h3>
    <div class="vp-grid2">
      <div><div class="va-ribbon">${brideDispName} — D-9</div>${fixImg(renderKundali(brideChart, bMeta, 'd9', lang))}</div>
      <div><div class="va-ribbon is-groom">${groomDispName} — D-9</div>${fixImg(renderKundali(groomChart, gMeta, 'd9', lang))}</div>
    </div>
  </div>
  <div class="vp-sec">
    <h3>${lang === 'te' ? `${brideDispName} — గ్రహ స్థితి పట్టిక` : `${brideDispName} — Planetary Positions (Graha Sthiti)`}</h3>
    ${renderPlanetPosTable(brideChart, lang)}
  </div>
  <div class="vp-sec">
    <h3>${lang === 'te' ? `${groomDispName} — గ్రహ స్థితి పట్టిక` : `${groomDispName} — Planetary Positions (Graha Sthiti)`}</h3>
    ${renderPlanetPosTable(groomChart, lang)}
  </div>
  ${(isMatchAccepted && coupleMuh) ? `
  <div class="vp-sec">
    <h3>${lang === 'te' ? '💍 నిశ్చితార్థం & వివాహ శుభ ముహూర్తాలు' : '💍 Engagement, Marriage & High-Priority Muhurthams'}</h3>
    <table class="vp-tbl">
      <thead><tr><th>${lang === 'te' ? 'కార్యక్రమం' : 'Event'}</th><th>${lang === 'te' ? 'తేదీ' : 'Date'}</th><th>${lang === 'te' ? 'శుభ సమయం' : 'Time Window'}</th><th>${lang === 'te' ? 'పంచాంగం' : 'Panchangam'}</th></tr></thead>
      <tbody>
        ${coupleMuh.engagement.map((it) => muhRow(it, lang === 'te' ? 'నిశ్చితార్థం' : 'Engagement')).join('')}
        ${coupleMuh.marriage.map((it) => muhRow(it, lang === 'te' ? 'వివాహం' : 'Marriage')).join('')}
      </tbody>
    </table>
    <p style="margin:10px 0 0;font-size:.82rem;color:#7f1d1d;"><strong>${lang === 'te' ? 'ముందస్తు బుకింగ్ హెచ్చరిక:' : 'Early Booking Notice:'}</strong> ${lang === 'te' ? `రాబోయే 12 నెలల్లో ${coupleMuh.peakCount} రద్దీ గల శుభ తేదీలు ఉన్నాయి — ఫంక్షన్ హాల్, టెంట్లు/షామియానాలు, ఈవెంట్ మేనేజ్‌మెంట్ & క్యాటరింగ్ ముందే బుక్ చేయండి. (సుభాని: 96424 25999 · షన్ను: 90525 97777)` : `${coupleMuh.peakCount} high-demand auspicious dates fall over the next 12 months — pre-book your Event Management, Function Hall, Tents/Shamianas & Catering early! (Subhani: 96424 25999 · Shannu: 90525 97777)`}</p>
  </div>` : ''}
  <div class="vp-sec">
    <h3>${lang === 'te' ? 'కుజ దోషం, పాపసామ్యం & దశకూట (10 పొంతనలు)' : 'Kuja Dosha, Papashamya & Dashakoota (10 Poruthams)'}</h3>
    <p style="margin:0 0 8px;font-size:.84rem;"><strong>${lang === 'te' ? 'కుజ దోషం:' : 'Kuja Dosha:'}</strong> ${brideDispName} (${lang === 'te' ? `లగ్న:${kujaB.hL}H చంద్ర:${kujaB.hM}H శుక్ర:${kujaB.hV}H` : `L:${kujaB.hL}H M:${kujaB.hM}H V:${kujaB.hV}H`} — ${kujaB.hasDosha ? (lang === 'te' ? 'ఉంది' : 'Present') : (lang === 'te' ? 'లేదు' : 'Clear')}) · ${groomDispName} (${lang === 'te' ? `లగ్న:${kujaG.hL}H చంద్ర:${kujaG.hM}H శుక్ర:${kujaG.hV}H` : `L:${kujaG.hL}H M:${kujaG.hM}H V:${kujaG.hV}H`} — ${kujaG.hasDosha ? (lang === 'te' ? 'ఉంది' : 'Present') : (lang === 'te' ? 'లేదు' : 'Clear')})</p>
    <p style="margin:0 0 8px;font-size:.84rem;"><strong>${lang === 'te' ? 'పాపసామ్యం:' : 'Papashamya:'}</strong> ${brideDispName}: <b>${papaB.total}</b> (L:${papaB.fromLagna} M:${papaB.fromMoon} V:${papaB.fromVenus}) · ${groomDispName}: <b>${papaG.total}</b> (L:${papaG.fromLagna} M:${papaG.fromMoon} V:${papaG.fromVenus}) — <strong>${syn.papaBalanced ? (lang === 'te' ? 'సమన్వయం ✓' : 'Balanced ✓') : (lang === 'te' ? 'అసమతుల్యత / పరిశీలన' : 'Imbalance / Review')}</strong></p>
    <table class="vp-tbl"><thead><tr><th>${lang === 'te' ? 'పొంతన' : 'Porutham'}</th><th>${lang === 'te' ? 'స్థితి' : 'Status'}</th><th>${lang === 'te' ? 'వివరం' : 'Details'}</th></tr></thead>
      <tbody>${dk.items.map((it) => `<tr><td><strong>${it.name}</strong></td><td>${it.ok ? '✓' : '✕'}</td><td>${it.note}</td></tr>`).join('')}</tbody>
    </table>
  </div>
  <div class="vp-sec">
    <h3>${lang === 'te' ? 'అష్టకూట గుణ మేళనం (36 గుణాలు)' : 'Ashtakoota Gun Milan (36 Points)'}</h3>
    <table class="vp-tbl"><thead><tr><th>${ui.koota}</th><th>${ui.brideVal}</th><th>${ui.groomVal}</th><th>${ui.points}</th><th>${ui.meaning}</th></tr></thead>
      <tbody>${m.rows.map((r) => `<tr><td><strong>${r.name}</strong></td><td>${r.b}</td><td>${r.g}</td><td><strong>${r.pts}/${r.max}</strong></td><td>${r.note}</td></tr>`).join('')}</tbody>
    </table>
  </div>
  ${remD ? `
  <div class="vp-sec">
    <h3>${isMatchAccepted ? (lang === 'te' ? 'పరిహారాలు, ఆలయ దర్శనం & నామ సూచనలు (వ్యవహారిక నామం)' : 'Pariharams, Remedies, Temples & Name Harmony Guide') : (lang === 'te' ? 'సీనియర్ పురోహితుల సమీక్షకు సూచనలు & పరిహార వివరాలు' : 'Reference Remedies & Senior Purohit Consultation Notes')}</h3>
    ${remD.remedies.length
      ? `<ul>${remD.remedies.map((r) => `<li style="margin-bottom:6px;font-size:.84rem;"><strong>${lang === 'te' ? r.titleTe : r.titleEn}</strong> (${lang === 'te' ? r.whenTe : r.whenEn}): ${lang === 'te' ? r.actionTe : r.actionEn}</li>`).join('')}</ul>`
      : `<p style="font-size:.85rem;color:#065f46;">${lang === 'te' ? 'ప్రధాన దోషాలు ఏవీ లేవు — అదనపు శుభం కోసం దిగువ నామ సూచనలు & ఆలయ దర్శనం పరిశీలించండి.' : 'No major uncancelled doshas detected — blessings & calling-name guide below.'}</p>`}
    <p style="font-size:.84rem;margin:8px 0 4px;"><strong>${lang === 'te' ? 'పెళ్లి పేరు అక్షరాలు:' : 'Calling-Name Letters (Pelli Peru):'}</strong> ${(lang === 'te' ? remD.nameGuide.pelliPeruLettersTe : remD.nameGuide.pelliPeruLettersEn).join(' · ')} — ${lang === 'te' ? remD.nameGuide.adviceTe : remD.nameGuide.adviceEn}</p>
    <p style="font-size:.84rem;margin:6px 0 0;"><strong>${lang === 'te' ? 'పుణ్యక్షేత్రాలు:' : 'Recommended Temples:'}</strong> ${remD.templeList.map((t) => lang === 'te' ? t.te : t.en).join(' · ')}</p>
  </div>` : ''}
  <div class="patrika-footer">
    ${lang === 'te' ? 'ది హుస్సేన్ — ప్రీమియం ఫుడ్, క్యాటరింగ్ & ఈవెంట్ మేనేజ్‌మెంట్ · ముదినేపల్లి, ఆంధ్రప్రదేశ్ – 521325 · సుభాని: 96424 25999 · షన్ను: 90525 97777' : 'The Hussain — Premium Food, Catering & Event Management · Mudinepalli, Andhra Pradesh – 521325 · Subhani: 96424 25999 · Shannu: 90525 97777'}
  </div>
</div>
</body>
</html>`
        };
      } else {
        lastMatchDownload = null;
      }

      return matchHtmlOut;
    };

    const renderHoraTab = (todayDay, hora, lang, ui) => {
      const curMins = now.getHours() * 60 + now.getMinutes();
      const adjNow = curMins < hora.srMins ? curMins + 1440 : curMins;
      const horaRow = (h) => {
        const isNow = adjNow >= h.startMins && adjNow < h.endMins;
        return `
          <tr class="hora-row is-${h.quality} ${isNow ? 'is-now' : ''}">
            <td class="hora-time">${h.range}${isNow ? ` <span class="hora-now">${ui.nowBadge}</span>` : ''}</td>
            <td><strong>${lang === 'te' ? h.te : h.en}</strong></td>
            <td><span class="hora-badge is-${h.quality}">${h.quality === 'good' ? ui.good : h.quality === 'caution' ? ui.avoid : ui.mixed}</span></td>
            <td class="hora-use">${lang === 'te' ? h.useTe : h.useEn}</td>
          </tr>`;
      };

      return `
        <div class="astro-panel">
          <div class="hora-summary">
            <div><small>${ui.sunrise}</small><strong>${todayDay.sr}</strong></div>
            <div><small>${ui.sunset}</small><strong>${todayDay.ss}</strong></div>
            <div class="is-warn"><small>${ui.rahu}</small><strong>${lang === 'te' ? todayDay.rhTe : todayDay.rh}</strong></div>
            <div><small>${ui.yama}</small><strong>${todayDay.ym}</strong></div>
            <div><small>${ui.gulika}</small><strong>${todayDay.gl}</strong></div>
            <div class="is-warn"><small>${ui.durm}</small><strong>${todayDay.dm}</strong></div>
          </div>
          <div class="hora-cols">
            <div>
              <h4 class="hora-head">${ui.dayHora}</h4>
              <div class="match-table-wrap"><table class="match-table"><tbody>${hora.day.map(horaRow).join('')}</tbody></table></div>
            </div>
            <div>
              <h4 class="hora-head is-night">${ui.nightHora}</h4>
              <div class="match-table-wrap"><table class="match-table"><tbody>${hora.night.map(horaRow).join('')}</tbody></table></div>
            </div>
          </div>
        </div>`;
    };

    const render = () => {
      const lang = getLang();
      const ui = getUi();
      const y = now.getFullYear();
      const m = now.getMonth() + 1;
      const d = now.getDate();
      const todayM = engine.computeMoment(y, m, d, now.getHours(), now.getMinutes(), activeLocation);
      const todayDay = engine.computeDay(y, m, d, activeLocation);
      const hora = engine.computeHora(y, m, d, activeLocation);

      let bodyHtml = '';
      if (activeTab === 'rasi') bodyHtml = renderRasiTab(todayM, lang, ui);
      else if (activeTab === 'finder') bodyHtml = renderFinderTab(lang, ui);
      else if (activeTab === 'match') bodyHtml = renderMatchTab(lang, ui);
      else bodyHtml = renderHoraTab(todayDay, hora, lang, ui);

      mount.innerHTML = `
        <div class="astro-tabs" role="tablist" aria-label="Astrology tools">
          <button type="button" role="tab" class="astro-tab ${activeTab === 'rasi' ? 'is-active' : ''}" data-tab="rasi">${ui.tabRasi}</button>
          <button type="button" role="tab" class="astro-tab ${activeTab === 'finder' ? 'is-active' : ''}" data-tab="finder">${ui.tabFinder}</button>
          <button type="button" role="tab" class="astro-tab ${activeTab === 'match' ? 'is-active' : ''}" data-tab="match">${ui.tabMatch}</button>
          <button type="button" role="tab" class="astro-tab ${activeTab === 'hora' ? 'is-active' : ''}" data-tab="hora">${ui.tabHora}</button>
        </div>

        ${bodyHtml}

        <p class="muhurtham-disclaimer">
          ${ui.disclaimer.replace('{loc}', activeTab === 'finder'
            ? `${finderLoc.label} (${finderLoc.lat.toFixed(2)}°, ${finderLoc.lon.toFixed(2)}°, ${engine.formatTz(finderLoc.tz)})`
            : `${activeLocation.label} (${activeLocation.lat.toFixed(2)}°, ${activeLocation.lon.toFixed(2)}°, ${engine.formatTz(activeLocation.tz)})`)}
        </p>`;

      mount.querySelectorAll('[data-tab]').forEach((btn) => {
        btn.addEventListener('click', () => { activeTab = btn.dataset.tab; render(); });
      });

      mount.querySelectorAll('[data-rasi]').forEach((btn) => {
        btn.addEventListener('click', () => { selectedRasiIdx = Number(btn.dataset.rasi); render(); });
      });

      mount.querySelector('#astroFindBtn')?.addEventListener('click', () => {
        finderDob = mount.querySelector('#astroDob')?.value || finderDob;
        finderTob = mount.querySelector('#astroTob')?.value || finderTob;
        render();
      });

      mount.querySelector('#astroDob')?.addEventListener('change', (e) => { finderDob = e.target.value || finderDob; render(); });
      mount.querySelector('#astroTob')?.addEventListener('change', (e) => { finderTob = e.target.value || finderTob; render(); });

      mount.querySelector('#birthLocBtn')?.addEventListener('click', () => {
        birthPickerTarget = 'finder';
        renderBirthLocDialog(ui).showModal();
      });

      mount.querySelector('#brideLocBtn')?.addEventListener('click', () => {
        birthPickerTarget = 'bride';
        renderBirthLocDialog(ui).showModal();
      });

      mount.querySelector('#groomLocBtn')?.addEventListener('click', () => {
        birthPickerTarget = 'groom';
        renderBirthLocDialog(ui).showModal();
      });

      mount.querySelector('#brideName')?.addEventListener('change', (e) => {
        bride.name = e.target.value.trim() || 'Bride';
        render();
      });
      mount.querySelector('#groomName')?.addEventListener('change', (e) => {
        groom.name = e.target.value.trim() || 'Groom';
        render();
      });

      mount.querySelector('#brideTob')?.addEventListener('change', (e) => {
        bride.tob = e.target.value || bride.tob;
        brideChart = syncFromProfile(bride);
        if (brideChart) { brideNak = brideChart.moment.ni; brideRashi = brideChart.moment.moonRashiIdx; }
        render();
      });
      mount.querySelector('#groomTob')?.addEventListener('change', (e) => {
        groom.tob = e.target.value || groom.tob;
        groomChart = syncFromProfile(groom);
        if (groomChart) { groomNak = groomChart.moment.ni; groomRashi = groomChart.moment.moonRashiIdx; }
        render();
      });

      mount.querySelectorAll('[data-chart-mode]').forEach((btn) => {
        btn.addEventListener('click', () => {
          matchChartMode = btn.dataset.chartMode;
          render();
        });
      });

      mount.querySelectorAll('[data-varga]').forEach((btn) => {
        btn.addEventListener('click', () => {
          finderVarga = Number(btn.dataset.varga) || 1;
          render();
        });
      });

      mount.querySelectorAll('[data-side]').forEach((btn) => {
        btn.addEventListener('click', () => {
          finderSide = btn.dataset.side;
          render();
        });
      });

      mount.querySelectorAll('[data-maha-idx]').forEach((btn) => {
        btn.addEventListener('click', () => {
          selectedMahaIdx = Number(btn.dataset.mahaIdx);
          selectedAntarIdx = -1;
          render();
        });
      });

      mount.querySelectorAll('[data-antar-idx]').forEach((btn) => {
        btn.addEventListener('click', () => {
          selectedAntarIdx = Number(btn.dataset.antarIdx);
          render();
        });
      });

      mount.querySelectorAll('[data-period]').forEach((btn) => {
        btn.addEventListener('click', () => {
          rasiPeriod = btn.dataset.period;
          render();
        });
      });

      mount.querySelectorAll('[data-match-pair]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const [aIdx, bIdx] = String(btn.dataset.matchPair).split(':').map(Number);
          if (Number.isFinite(aIdx) && Number.isFinite(bIdx)) {
            brideNak = aIdx;
            brideRashi = NAK_DEFAULT_RASHI[aIdx] ?? 0;
            groomNak = bIdx;
            groomRashi = NAK_DEFAULT_RASHI[bIdx] ?? 0;
            activeTab = 'match';
            render();
          }
        });
      });

      mount.querySelector('#saveProfileInput')?.addEventListener('input', (e) => {
        saveProfileName = e.target.value;
      });
      mount.querySelector('#saveProfileBtn')?.addEventListener('click', () => {
        const label = (mount.querySelector('#saveProfileInput')?.value || saveProfileName).trim()
          || (getLang() === 'te' ? `జాతకం ${savedProfiles.length + 1}` : `Profile ${savedProfiles.length + 1}`);
        savedProfiles = [{ name: label, dob: finderDob, tob: finderTob, loc: { ...finderLoc } }, ...savedProfiles.filter((p) => p.name !== label)].slice(0, 12);
        saveProfilesList(savedProfiles);
        saveProfileName = '';
        render();
      });
      mount.querySelectorAll('[data-load-profile]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const sp = savedProfiles[Number(btn.dataset.loadProfile)];
          if (sp) {
            finderDob = sp.dob;
            finderTob = sp.tob;
            if (sp.loc && typeof sp.loc.lat === 'number') saveBirthLoc(sp.loc);
            selectedMahaIdx = -1;
            selectedAntarIdx = -1;
            render();
          }
        });
      });
      mount.querySelectorAll('[data-del-profile]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset.delProfile);
          savedProfiles = savedProfiles.filter((_, i) => i !== idx);
          saveProfilesList(savedProfiles);
          render();
        });
      });

      mount.querySelector('#kandayaYearSelect')?.addEventListener('change', (e) => {
        kandayaYear = e.target.value;
        render();
      });

      mount.querySelectorAll('[data-kandaya-step]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const ve = getVedic();
          const allKeys = ve?.KANDAYA_YEARS || [];
          const idx = allKeys.indexOf(kandayaYear);
          const next = idx + Number(btn.dataset.kandayaStep);
          if (next >= 0 && next < allKeys.length) {
            kandayaYear = allKeys[next];
            render();
          }
        });
      });

      mount.querySelectorAll('[data-chart-style]').forEach((btn) => {
        btn.addEventListener('click', () => {
          chartStyle = btn.dataset.chartStyle;
          render();
        });
      });

      const triggerMatchPrint = () => {
        const det = mount.querySelector('#matchGrahaDetails');
        const wasOpen = det?.open;
        if (det) det.open = true;
        window.print();
        if (det && !wasOpen) setTimeout(() => { det.open = false; }, 600);
      };
      const triggerMatchDownload = () => {
        if (!lastMatchDownload) return;
        try {
          const blob = new Blob([lastMatchDownload.html], { type: 'text/html;charset=utf-8' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = lastMatchDownload.filename;
          document.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(() => URL.revokeObjectURL(url), 1500);
        } catch {
          triggerMatchPrint();
        }
      };
      mount.querySelector('#pelliTestBtn')?.addEventListener('click', () => {
        testPelliName = mount.querySelector('#pelliNameInput')?.value || '';
        render();
      });
      mount.querySelector('#pelliNameInput')?.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          testPelliName = e.target.value || '';
          render();
        }
      });
      mount.querySelector('#printMatchReportBtn')?.addEventListener('click', triggerMatchPrint);
      mount.querySelector('#printMatchTopBtn')?.addEventListener('click', triggerMatchPrint);
      mount.querySelector('#downloadVivahaBtn')?.addEventListener('click', triggerMatchDownload);
      mount.querySelectorAll('[data-download-vivaha]').forEach((btn) => btn.addEventListener('click', triggerMatchDownload));
      mount.querySelector('#swapCoupleBtn')?.addEventListener('click', () => {
        const tmp = bride; bride = groom; groom = tmp;
        const tmpC = brideChart; brideChart = groomChart; groomChart = tmpC;
        const tmpN = brideNak; brideNak = groomNak; groomNak = tmpN;
        const tmpR = brideRashi; brideRashi = groomRashi; groomRashi = tmpR;
        render();
      });
      mount.querySelector('#loadToBride')?.addEventListener('change', (e) => {
        const sp = savedProfiles[Number(e.target.value)];
        if (sp && e.target.value !== '') {
          bride = { name: sp.name, dob: sp.dob, tob: sp.tob, loc: sp.loc ? { ...sp.loc } : { ...bride.loc } };
          brideChart = syncFromProfile(bride);
          if (brideChart) { brideNak = brideChart.moment.ni; brideRashi = brideChart.moment.moonRashiIdx; }
          render();
        }
      });
      mount.querySelector('#loadToGroom')?.addEventListener('change', (e) => {
        const sp = savedProfiles[Number(e.target.value)];
        if (sp && e.target.value !== '') {
          groom = { name: sp.name, dob: sp.dob, tob: sp.tob, loc: sp.loc ? { ...sp.loc } : { ...groom.loc } };
          groomChart = syncFromProfile(groom);
          if (groomChart) { groomNak = groomChart.moment.ni; groomRashi = groomChart.moment.moonRashiIdx; }
          render();
        }
      });
      mount.querySelector('#copyMatchLinkBtn')?.addEventListener('click', () => {
        const p = new URLSearchParams({
          tab: 'match',
          bn: bride.name, bd: bride.dob, bt: bride.tob, blat: bride.loc.lat.toFixed(4), blon: bride.loc.lon.toFixed(4), btz: String(bride.loc.tz), bloc: bride.loc.label,
          gn: groom.name, gd: groom.dob, gt: groom.tob, glat: groom.loc.lat.toFixed(4), glon: groom.loc.lon.toFixed(4), gtz: String(groom.loc.tz), gloc: groom.loc.label
        });
        const shareUrl = `${window.location.origin}${window.location.pathname}?${p.toString()}`;
        if (navigator.clipboard?.writeText) {
          navigator.clipboard.writeText(shareUrl).catch(() => {});
        }
        try { window.history.replaceState({}, '', `?${p.toString()}`); } catch { /* ignore */ }
        matchShareCopied = true;
        render();
        setTimeout(() => { matchShareCopied = false; }, 3000);
      });
      mount.querySelector('#vaPrintBtn')?.addEventListener('click', () => {
        window.print();
      });

      mount.querySelector('#brideNak')?.addEventListener('change', (e) => {
        brideNak = Number(e.target.value);
        brideRashi = NAK_DEFAULT_RASHI[brideNak];
        render();
      });
      mount.querySelector('#brideRashi')?.addEventListener('change', (e) => { brideRashi = Number(e.target.value); render(); });
      mount.querySelector('#groomNak')?.addEventListener('change', (e) => {
        groomNak = Number(e.target.value);
        groomRashi = NAK_DEFAULT_RASHI[groomNak];
        render();
      });
      mount.querySelector('#groomRashi')?.addEventListener('change', (e) => { groomRashi = Number(e.target.value); render(); });

      mount.querySelector('#brideDob')?.addEventListener('change', (e) => {
        if (e.target.value) {
          bride.dob = e.target.value;
          brideChart = syncFromProfile(bride);
          if (brideChart) { brideNak = brideChart.moment.ni; brideRashi = brideChart.moment.moonRashiIdx; }
          render();
        }
      });
      mount.querySelector('#groomDob')?.addEventListener('change', (e) => {
        if (e.target.value) {
          groom.dob = e.target.value;
          groomChart = syncFromProfile(groom);
          if (groomChart) { groomNak = groomChart.moment.ni; groomRashi = groomChart.moment.moonRashiIdx; }
          render();
        }
      });
    };

    window.HUSSAIN_RENDER_ASTROLOGY = render;
    render();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
