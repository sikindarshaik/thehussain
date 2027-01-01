/* ==========================================================================
   THE HUSSAIN — Real-Time Location-Aware Telugu Panchangam Engine
   Computes exact Sunrise/Sunset, Rahu Kalam, Yamagandam, Gulika Kalam,
   Durmuhurtham, Tithi, Nakshatram, Yogam, Karanam, Masam & Paksham for
   ANY latitude, longitude, and timezone using Meeus + Lahiri Sidereal Math.
   ========================================================================== */

(() => {
  'use strict';

  const CITIES = [
    { id: 'hyderabad', label: 'Hyderabad, TS', lat: 17.385, lon: 78.4867, tz: 5.5 },
    { id: 'vijayawada', label: 'Vijayawada, AP', lat: 16.5062, lon: 80.648, tz: 5.5 },
    { id: 'visakhapatnam', label: 'Visakhapatnam, AP', lat: 17.6868, lon: 83.2185, tz: 5.5 },
    { id: 'tirupati', label: 'Tirupati, AP', lat: 13.6288, lon: 79.4192, tz: 5.5 },
    { id: 'guntur', label: 'Guntur, AP', lat: 16.3067, lon: 80.4365, tz: 5.5 },
    { id: 'rajahmundry', label: 'Rajahmundry, AP', lat: 17.0005, lon: 81.804, tz: 5.5 },
    { id: 'eluru', label: 'Eluru, AP', lat: 16.7107, lon: 81.0952, tz: 5.5 },
    { id: 'gudivada', label: 'Gudivada, AP', lat: 16.4355, lon: 80.9955, tz: 5.5 },
    { id: 'mudinepalli', label: 'Mudinepalli, AP', lat: 16.41, lon: 81.1, tz: 5.5 },
    { id: 'bengaluru', label: 'Bengaluru, KA', lat: 12.9716, lon: 77.5946, tz: 5.5 },
    { id: 'chennai', label: 'Chennai, TN', lat: 13.0827, lon: 80.2707, tz: 5.5 },
    { id: 'mumbai', label: 'Mumbai, MH', lat: 19.076, lon: 72.8777, tz: 5.5 },
    { id: 'delhi', label: 'New Delhi, DL', lat: 28.6139, lon: 77.209, tz: 5.5 },
    { id: 'dubai', label: 'Dubai, UAE', lat: 25.2048, lon: 55.2708, tz: 4 },
    { id: 'singapore', label: 'Singapore', lat: 1.3521, lon: 103.8198, tz: 8 },
    { id: 'london', label: 'London, UK', lat: 51.5072, lon: -0.1276, tz: 0 },
    { id: 'newyork', label: 'New York, USA', lat: 40.7128, lon: -74.006, tz: -5 },
    { id: 'dallas', label: 'Dallas, USA', lat: 32.7767, lon: -96.797, tz: -6 },
    { id: 'sanjose', label: 'San Jose, USA', lat: 37.3382, lon: -121.8863, tz: -8 },
    { id: 'sydney', label: 'Sydney, Australia', lat: -33.8688, lon: 151.2093, tz: 11 }
  ];

  const TITHI_EN = ['Prathama','Dwitiya','Tritiya','Chaturthi','Panchami','Shashthi','Saptami','Ashtami','Navami','Dashami','Ekadashi','Dwadashi','Trayodashi','Chaturdashi','Pournami','Prathama','Dwitiya','Tritiya','Chaturthi','Panchami','Shashthi','Saptami','Ashtami','Navami','Dashami','Ekadashi','Dwadashi','Trayodashi','Chaturdashi','Amavasya'];
  const TITHI_TE_SHORT = ['పాడ్య.','విది.','తది.','చవి.','పంచ.','షష్ఠి.','సప్త.','అష్ట.','నవ.','దశ.','ఏకా.','ద్వా.','త్రయో.','చతు.','పూర్ణి.','పాడ్య.','విది.','తది.','చవి.','పంచ.','షష్ఠి.','సప్త.','అష్ట.','నవ.','దశ.','ఏకా.','ద్వా.','త్రయో.','చతు.','అమా.'];
  const TITHI_TE = ['పాడ్యమి','విదియ','తదియ','చవితి','పంచమి','షష్ఠి','సప్తమి','అష్టమి','నవమి','దశమి','ఏకాదశి','ద్వాదశి','త్రయోదశి','చతుర్దశి','పౌర్ణమి','పాడ్యమి','విదియ','తదియ','చవితి','పంచమి','షష్ఠి','సప్తమి','అష్టమి','నవమి','దశమి','ఏకాదశి','ద్వాదశి','త్రయోదశి','చతుర్దశి','అమావాస్య'];

  const NAK_EN = ['Ashwini','Bharani','Krittika','Rohini','Mrigashira','Ardra','Punarvasu','Pushya','Ashlesha','Magha','Purva Phalguni','Uttara Phalguni','Hasta','Chitra','Swati','Vishakha','Anuradha','Jyeshtha','Mula','Purva Ashadha','Uttara Ashadha','Shravana','Dhanishta','Shatabhisha','Purva Bhadrapada','Uttara Bhadrapada','Revati'];
  const NAK_TE = ['అశ్విని','భరణి','కృత్తిక','రోహిణి','మృగశిర','ఆర్ద్ర','పునర్వసు','పుష్యమి','ఆశ్లేష','మఘ','పుబ్బ','ఉత్తర','హస్త','చిత్త','స్వాతి','విశాఖ','అనురాధ','జ్యేష్ఠ','మూల','పూర్వాషాఢ','ఉత్తరాషాఢ','శ్రవణం','ధనిష్ఠ','శతభిషం','పూర్వాభాద్ర','ఉత్తరాభాద్ర','రేవతి'];
  const NAK_TE_SHORT = ['అశ్వి.','భర.','కృత్తి.','రోహి.','మృగ.','ఆర్ద్ర.','పున.','పుష్య.','ఆశ్లే.','మఘ.','పుబ్బ.','ఉత్తర.','హస్త.','చిత్త.','స్వాతి.','విశా.','అను.','జ్యేష్ఠ.','మూల.','పూ.షా.','ఉ.షా.','శ్రవ.','ధని.','శత.','పూ.భా.','ఉ.భా.','రేవ.'];

  const YOGA_EN = ['Vishkambha','Priti','Ayushman','Saubhagya','Shobhana','Atiganda','Sukarma','Dhriti','Shula','Ganda','Vriddhi','Dhruva','Vyaghata','Harshana','Vajra','Siddhi','Vyatipata','Variyan','Parigha','Shiva','Siddha','Sadhya','Shubha','Shukla','Brahma','Indra','Vaidhriti'];
  const YOGA_TE = ['విష్కంభం','ప్రీతి','ఆయుష్మాన్','సౌభాగ్యం','శోభనం','అతిగండం','సుకర్మ','ధృతి','శూలం','గండం','వృద్ధి','ధ్రువం','వ్యాఘాతం','హర్షణం','వజ్రం','సిద్ధి','వ్యతీపాతం','వరీయాన్','పరిఘం','శివం','సిద్ధం','సాధ్యం','శుభం','శుక్లం','బ్రహ్మం','ఇంద్రం','వైధృతి'];

  const KARANA_FIXED = { 0: 'Kimstughna', 57: 'Shakuni', 58: 'Chatushpada', 59: 'Naga' };
  const KARANA_REP = ['Bava', 'Balava', 'Kaulava', 'Taitila', 'Gara', 'Vanija', 'Vishti'];
  const KARANA_TE = { Kimstughna: 'కింస్తుఘ్న', Shakuni: 'శకుని', Chatushpada: 'చతుష్పాద', Naga: 'నాగ', Bava: 'బవ', Balava: 'బాలవ', Kaulava: 'కౌలవ', Taitila: 'తైతిల', Gara: 'గర', Vanija: 'వణిజ', Vishti: 'విష్టి' };

  const MASAM_EN = ['Chaitra', 'Vaisakha', 'Jyeshtha', 'Ashadha', 'Shravana', 'Bhadrapada', 'Ashwayuja', 'Karthika', 'Margashira', 'Pushya', 'Magha', 'Phalguna'];
  const MASAM_TE = ['చైత్రం', 'వైశాఖం', 'జ్యేష్ఠం', 'ఆషాఢం', 'శ్రావణం', 'భాద్రపదం', 'ఆశ్వయుజం', 'కార్తీకం', 'మార్గశిరం', 'పుష్యం', 'మాఘం', 'ఫాల్గుణం'];

  // Complete 60-year Telugu Samvatsaram cycle (Index 0 = Prabhava -> 1987, 39 = Parabhava -> 2026, 40 = Plavanga -> 2027)
  const SAMVATSARA_EN = [
    'Prabhava','Vibhava','Shukla','Pramoduta','Prajothpatti','Angirasa','Srimukha','Bhava','Yuva','Dhatu',
    'Ishwara','Bahudhanya','Pramadhi','Vikrama','Vrisha','Chitrabhanu','Swabhanu','Tarana','Parthiva','Vyaya',
    'Sarvajittu','Sarvadhari','Virodhi','Vikruti','Khara','Nandana','Vijaya','Jaya','Manmatha','Durmukhi',
    'Hevilambi','Vilambi','Vikari','Sharvari','Plava','Shubhakrit','Shobhakrit','Krodhi','Vishwavasu','Parabhava',
    'Plavanga','Kilaka','Saumya','Sadharana','Virodhikrit','Paridhavi','Pramadicha','Ananda','Rakshasa','Nala',
    'Pingala','Kalayukti','Siddharthi','Raudri','Durmathi','Dundubhi','Rudhirodgari','Raktakshi','Krodhana','Akshaya'
  ];
  const SAMVATSARA_TE = [
    'ప్రభవ','విభవ','శుక్ల','ప్రమోదూత','ప్రజోత్పత్తి','ఆంగీరస','శ్రీముఖ','భవ','యువ','ధాతు',
    'ఈశ్వర','బహుధాన్య','ప్రమాది','విక్రమ','వృష','చిత్రభాను','స్వభాను','తారణ','పార్థివ','వ్యయ',
    'సర్వజిత్తు','సర్వధారి','విరోధి','వికృతి','ఖర','నందన','విజయ','జయ','మన్మథ','దుర్ముఖి',
    'హేవిళంబి','విళంబి','వికారి','శార్వరి','ప్లవ','శుభకృత్','శోభకృత్','క్రోధి','విశ్వావసు','పరాభవ',
    'ప్లవంగ','కీలక','సౌమ్య','సాధారణ','విరోధికృత్','పరిధావి','ప్రమాదీచ','ఆనంద','రాక్షస','నళ',
    'పింగళ','కాళయుక్తి','సిద్ధార్థి','రౌద్రి','దుర్మతి','దుందుభి','రుధిరోద్గారి','రక్తాక్షి','క్రోధన','అక్షయ'
  ];

  // Classic marriage-favorable nakshatram indices (0=Ashwini..26=Revati)
  const AUSPICIOUS_MARRIAGE_NAKS = new Set([3, 4, 9, 11, 12, 14, 16, 18, 20, 25, 26]);
  const AUSPICIOUS_HOUSE_NAKS = new Set([3, 4, 7, 11, 12, 16, 20, 21, 22, 23, 25, 26]);
  const AVOID_TITHIS = new Set([3, 7, 8, 13, 14, 18, 22, 23, 28, 29]); // Rikta, Ashtami, Pournami, Amavasya

  // Indexed by JS getDay() (0=Sun..6=Sat)
  const RAHU_IDX = [7, 1, 6, 4, 5, 3, 2];
  const YAMA_IDX = [4, 3, 2, 1, 0, 6, 5];
  const GULIKA_IDX = [6, 5, 4, 3, 2, 1, 0];
  const DURM_DAY = [[13], [8, 11], [3], [7], [5, 11], [3, 8], [0, 1]];

  const rad = Math.PI / 180;
  const norm360 = (x) => ((x % 360) + 360) % 360;

  const jdUtc = (y, m, d, hourUtc = 0) => {
    let yy = y;
    let mm = m;
    if (mm <= 2) { yy -= 1; mm += 12; }
    const A = Math.floor(yy / 100);
    const B = 2 - A + Math.floor(A / 4);
    return Math.floor(365.25 * (yy + 4716)) + Math.floor(30.6001 * (mm + 1)) + d + hourUtc / 24 + B - 1524.5;
  };

  // Nutation in longitude Δψ (degrees) — Meeus Ch. 22 principal terms
  const nutationLon = (jd) => {
    const T = (jd - 2451545.0) / 36525.0;
    const Om = (125.04452 - 1934.136261 * T) * rad;
    const Ls = (280.4665 + 36000.7698 * T) * rad;
    const Lm = (218.3165 + 481267.8813 * T) * rad;
    return (-17.20 * Math.sin(Om) - 1.32 * Math.sin(2 * Ls) - 0.23 * Math.sin(2 * Lm) + 0.21 * Math.sin(2 * Om)) / 3600;
  };

  // True apparent tropical Sun longitude — Meeus Ch. 25 (<0.01° accuracy)
  const sunLonTrop = (jd) => {
    const T = (jd - 2451545.0) / 36525.0;
    const L0 = norm360(280.46646 + 36000.76983 * T + 0.0003032 * T * T);
    const M = norm360(357.52911 + 35999.05029 * T - 0.0001537 * T * T) * rad;
    const C = (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(M)
      + (0.019993 - 0.000101 * T) * Math.sin(2 * M)
      + 0.000289 * Math.sin(3 * M);
    const omega = (125.04 - 1934.136 * T) * rad;
    return norm360(L0 + C - 0.00569 - 0.00478 * Math.sin(omega));
  };

  // True apparent tropical Moon longitude — Meeus Ch. 47 (top 36 ELP2000-82 terms, <0.01° / <1' accuracy)
  const MOON_TERMS = [
    [0,0,1,0, 6288774],[2,0,-1,0, 1274027],[2,0,0,0, 658314],[0,0,2,0, 213618],
    [0,1,0,0, -185116],[0,0,0,2, -114332],[2,0,-2,0, 58793],[2,-1,-1,0, 57066],
    [2,0,1,0, 53322],[2,-1,0,0, 45758],[0,1,-1,0, -40923],[1,0,0,0, -34720],
    [0,1,1,0, -30383],[2,0,0,-2, 15327],[0,0,1,2, -12528],[0,0,1,-2, 10980],
    [4,0,-1,0, 10675],[0,0,3,0, 10034],[4,0,-2,0, 8548],[2,1,-1,0, -7888],
    [2,1,0,0, -6766],[1,0,-1,0, -5163],[1,1,0,0, 4987],[2,-1,1,0, 4036],
    [2,0,2,0, 3994],[4,0,0,0, 3861],[2,0,-3,0, 3665],[0,1,-2,0, -2689],
    [2,0,-1,2, -2602],[2,-1,-2,0, 2390],[1,0,1,0, -2348],[2,-2,0,0, 2236],
    [0,1,2,0, -2120],[0,2,0,0, -2069],[2,-2,-1,0, 2048],[2,0,1,-2, -1773]
  ];
  const moonLonTrop = (jd) => {
    const T = (jd - 2451545.0) / 36525.0;
    const T2 = T * T;
    const T3 = T2 * T;
    const T4 = T3 * T;
    const Lp = norm360(218.3164477 + 481267.88123421 * T - 0.0015786 * T2 + T3 / 538841 - T4 / 65194000);
    const D = norm360(297.8501921 + 445267.1114034 * T - 0.0018819 * T2 + T3 / 545868 - T4 / 113065000) * rad;
    const M = norm360(357.5291092 + 35999.0502909 * T - 0.0001536 * T2 + T3 / 24490000) * rad;
    const Mp = norm360(134.9633964 + 477198.8675055 * T + 0.0087414 * T2 + T3 / 69699 - T4 / 14712000) * rad;
    const F = norm360(93.2720950 + 483202.0175233 * T - 0.0036539 * T2 - T3 / 3526000 + T4 / 863310000) * rad;
    const E = 1 - 0.002516 * T - 0.0000074 * T2;
    const E2 = E * E;
    let sumL = 0;
    for (let i = 0; i < MOON_TERMS.length; i += 1) {
      const [cD, cM, cMp, cF, coeff] = MOON_TERMS[i];
      const absM = Math.abs(cM);
      const eFac = absM === 1 ? E : absM === 2 ? E2 : 1;
      sumL += coeff * eFac * Math.sin(cD * D + cM * M + cMp * Mp + cF * F);
    }
    const A1 = norm360(119.75 + 131.849 * T) * rad;
    const A2 = norm360(53.09 + 479264.290 * T) * rad;
    sumL += 3958 * Math.sin(A1) + 1962 * Math.sin(Lp * rad - F) + 318 * Math.sin(A2);
    return norm360(Lp + sumL / 1000000 + nutationLon(jd));
  };

  // Official Chitrapaksha / Lahiri Ayanamsa polynomial (Swiss Ephemeris SIDM_LAHIRI compatible)
  const lahiri = (jd) => {
    const T = (jd - 2451545.0) / 36525.0;
    return 23.857092 + 1.396971278 * T + 0.0003086 * T * T;
  };
  const sidSun = (jd) => norm360(sunLonTrop(jd) - lahiri(jd));
  const sidMoon = (jd) => norm360(moonLonTrop(jd) - lahiri(jd));
  const tithiAngle = (jd) => norm360(sidMoon(jd) - sidSun(jd));

  const dayOfYear = (y, m, d) => {
    const start = Date.UTC(y, 0, 0);
    return Math.floor((Date.UTC(y, m - 1, d) - start) / 86400000);
  };

  const sunriseSunsetLocal = (y, m, d, lat, lon, tzHours) => {
    const n = dayOfYear(y, m, d);
    const gamma = (2 * Math.PI / 365) * (n - 1);
    const eqtime = 229.18 * (0.000075 + 0.001868 * Math.cos(gamma) - 0.032077 * Math.sin(gamma)
      - 0.014615 * Math.cos(2 * gamma) - 0.040849 * Math.sin(2 * gamma));
    const decl = 0.006918 - 0.399912 * Math.cos(gamma) + 0.070257 * Math.sin(gamma)
      - 0.006758 * Math.cos(2 * gamma) + 0.000907 * Math.sin(2 * gamma)
      - 0.002697 * Math.cos(3 * gamma) + 0.00148 * Math.sin(3 * gamma);
    const latr = lat * rad;
    let cosHa = (Math.cos(90.833 * rad) / (Math.cos(latr) * Math.cos(decl))) - Math.tan(latr) * Math.tan(decl);
    cosHa = Math.max(-1, Math.min(1, cosHa));
    const ha = Math.acos(cosHa) / rad;
    return {
      sr: 720 - 4 * (lon + ha) - eqtime + tzHours * 60,
      ss: 720 - 4 * (lon - ha) - eqtime + tzHours * 60
    };
  };

  const fmt12 = (mins) => {
    const m = ((Math.round(mins) % 1440) + 1440) % 1440;
    const h = Math.floor(m / 60);
    const mm = String(m % 60).padStart(2, '0');
    const ap = h < 12 ? 'AM' : 'PM';
    const h12 = h % 12 || 12;
    return `${h12}:${mm} ${ap}`;
  };

  const fmtTeTime = (mins) => {
    const m = ((Math.round(mins) % 1440) + 1440) % 1440;
    const h = Math.floor(m / 60);
    const mm = String(m % 60).padStart(2, '0');
    const p = h < 4 ? 'తె.' : h < 12 ? 'ఉ.' : h < 16 ? 'మ.' : h < 19 ? 'సా.' : 'రా.';
    const h12 = h % 12 || 12;
    return `${p}${h12}.${mm}`;
  };

  const findEndLocalMins = (jdSr, fn, stepDeg, idx, dayStartUtcJd, tzHours) => {
    const target = ((idx + 1) * stepDeg) % 360;
    const dist = (jd) => norm360(target - fn(jd));
    let prev = dist(jdSr);
    for (let k = 1; k <= 144; k += 1) {
      const t1 = jdSr + (k * 15) / 1440;
      const cur = dist(t1);
      if (cur > prev + 180 || cur < 0.01) {
        let lo = jdSr + ((k - 1) * 15) / 1440;
        let hi = t1;
        for (let i = 0; i < 14; i += 1) {
          const mid = (lo + hi) / 2;
          if (dist(mid) > 180) hi = mid;
          else lo = mid;
        }
        return (lo - dayStartUtcJd) * 1440 + tzHours * 60;
      }
      prev = cur;
    }
    return null;
  };

  const findMasamForJd = (jd) => {
    // Walk backwards up to 31 days to find previous New Moon (Amavasya) sun sign
    let t = jd;
    const curAng = tithiAngle(jd);
    const estDaysBack = curAng / 12.19;
    t = jd - estDaysBack;
    // Refine New Moon within ±1.5 days
    let lo = t - 1.5;
    let hi = t + 1.5;
    for (let i = 0; i < 18; i += 1) {
      const mid = (lo + hi) / 2;
      const ang = tithiAngle(mid);
      if (ang > 180) lo = mid;
      else hi = mid;
    }
    const sunSign = Math.floor(sidSun(hi) / 30) % 12;
    return (sunSign + 1) % 12;
  };

  const computeDay = (y, m, d, loc) => {
    const { lat, lon, tz } = loc;
    const { sr, ss } = sunriseSunsetLocal(y, m, d, lat, lon, tz);
    const dayStartUtc = jdUtc(y, m, d, 0);
    const jdSr = dayStartUtc + (sr - tz * 60) / 1440;

    const ang = tithiAngle(jdSr);
    const ti = Math.floor(ang / 12) % 30;
    const ml = sidMoon(jdSr);
    const sl = sidSun(jdSr);
    const ni = Math.floor(ml / (360 / 27)) % 27;
    const yi = Math.floor(norm360(sl + ml) / (360 / 27)) % 27;
    const ki = Math.floor(ang / 6) % 60;
    const kEn = KARANA_FIXED[ki] || KARANA_REP[(ki - 1) % 7];

    const tEnd = findEndLocalMins(jdSr, tithiAngle, 12, ti, dayStartUtc, tz);
    const nEnd = findEndLocalMins(jdSr, sidMoon, 360 / 27, ni, dayStartUtc, tz);
    const masamIdx = findMasamForJd(jdSr);

    const wd = new Date(y, m - 1, d).getDay();
    const dur = ss - sr;
    const seg = dur / 8;
    const mLen = dur / 15;

    const rahuStart = sr + RAHU_IDX[wd] * seg;
    const rahuEnd = sr + (RAHU_IDX[wd] + 1) * seg;
    const yama = `${fmt12(sr + YAMA_IDX[wd] * seg)} – ${fmt12(sr + (YAMA_IDX[wd] + 1) * seg)}`;
    const guli = `${fmt12(sr + GULIKA_IDX[wd] * seg)} – ${fmt12(sr + (GULIKA_IDX[wd] + 1) * seg)}`;
    const durm = DURM_DAY[wd].map((idx) => `${fmt12(sr + idx * mLen)} – ${fmt12(sr + (idx + 1) * mLen)}`).join(', ');

    const isShukla = ti < 15;
    const pakShortTe = isShukla ? 'శు.' : 'బ.';
    // Determine exact Telugu Samvatsaram index for this lunar day:
    // If we are in Pushya(9)/Magha(10)/Phalguna(11) at Jan-Mar, lunar year started in previous Gregorian year.
    const lunarStartYear = (m <= 4 && masamIdx >= 9) ? y - 1 : y;
    const samvIdx = ((lunarStartYear - 1987) % 60 + 60) % 60;

    return {
      sy: `Sri ${SAMVATSARA_EN[samvIdx]}`,
      syt: `శ్రీ ${SAMVATSARA_TE[samvIdx]}`,
      msIdx: masamIdx,
      ms: MASAM_EN[masamIdx],
      mst: MASAM_TE[masamIdx],
      pk: isShukla ? 'Shukla' : 'Krishna',
      pkt: isShukla ? 'శుక్ల పక్షం' : 'కృష్ణ పక్షం',
      ti,
      ni,
      sunSign: Math.floor(sl / 30) % 12,
      t: TITHI_EN[ti],
      tt: TITHI_TE[ti],
      te: tEnd !== null ? `${fmt12(tEnd)}${tEnd >= 1440 ? ' +1' : ''}` : '',
      vt: `${pakShortTe}${TITHI_TE_SHORT[ti]}${tEnd !== null ? fmtTeTime(tEnd) : ''}`,
      n: NAK_EN[ni],
      nt: NAK_TE[ni],
      ne: nEnd !== null ? `${fmt12(nEnd)}${nEnd >= 1440 ? ' +1' : ''}` : '',
      vn: `${NAK_TE_SHORT[ni]}${nEnd !== null ? fmtTeTime(nEnd) : ''}`,
      y: YOGA_EN[yi],
      yt: YOGA_TE[yi],
      k: kEn,
      kt: KARANA_TE[kEn],
      sr: fmt12(sr),
      ss: fmt12(ss),
      rh: `${fmt12(rahuStart)} – ${fmt12(rahuEnd)}`,
      rhTe: `${fmtTeTime(rahuStart)} – ${fmtTeTime(rahuEnd)}`,
      ym: yama,
      gl: guli,
      dm: durm,
      dmShort: durm.replace(/ AM| PM/g, ''),
      moon: ti === 14 ? 'full' : ti === 29 ? 'new' : ''
    };
  };

  // Dynamically derive Andhra Pradesh festivals + (optional) indicative muhurthams for ANY year
  const deriveMonthEvents = (year, month1Based, monthPanch, includeAutoMuhurtham = true) => {
    const events = {};
    const add = (key, ev) => {
      if (!events[key]) events[key] = [];
      if (!events[key].some((x) => x.titleEn === ev.titleEn)) events[key].push(ev);
    };

    const keys = Object.keys(monthPanch).sort();
    for (let i = 0; i < keys.length; i += 1) {
      const k = keys[i];
      const p = monthPanch[k];
      const prev = i > 0 ? monthPanch[keys[i - 1]] : null;
      const [, mm, dd] = k.split('-').map(Number);
      const wd = new Date(year, mm - 1, dd).getDay();

      // Fixed annual solar & national holidays
      if (mm === 1 && dd === 1) add(k, { type: 'festival', titleEn: 'New Year Day', titleTe: 'ఆంగ్ల సంవత్సరాది' });
      if (mm === 1 && dd === 26) add(k, { type: 'festival', titleEn: 'Republic Day', titleTe: 'గణతంత్ర దినోత్సవం' });
      if (mm === 8 && dd === 15) add(k, { type: 'festival', titleEn: 'Independence Day', titleTe: 'స్వాతంత్ర్య దినోత్సవం' });
      if (mm === 10 && dd === 2) add(k, { type: 'festival', titleEn: 'Gandhi Jayanti', titleTe: 'గాంధీ జయంతి' });

      // Exact Makara Sankranti detection (Sun crossing 270° -> sign 9 Makara)
      if (mm === 1 && prev && prev.sunSign === 8 && p.sunSign === 9) {
        const bhogiKey = keys[i - 1];
        const kanumaKey = keys[i + 1];
        const mukkaKey = keys[i + 2];
        if (bhogiKey) add(bhogiKey, { type: 'festival', titleEn: 'Bhogi', titleTe: 'భోగి' });
        add(k, { type: 'festival', titleEn: 'Makara Sankranti', titleTe: 'మకర సంక్రాంతి' });
        if (kanumaKey) add(kanumaKey, { type: 'festival', titleEn: 'Kanuma', titleTe: 'కనుమ' });
        if (mukkaKey) add(mukkaKey, { type: 'festival', titleEn: 'Mukkanuma', titleTe: 'ముక్కనుమ' });
      }

      // Automatic Telugu Lunar Festivals (works forever for any year — including short/kshaya tithis!)
      if (p.msIdx === 0 && (p.ti === 0 || (prev && prev.ti === 29 && p.ti === 1))) add(k, { type: 'festival', titleEn: `Ugadi (${p.sy})`, titleTe: `ఉగాది (${p.syt})` });
      if (p.msIdx === 0 && p.ti === 8) add(k, { type: 'festival', titleEn: 'Sri Rama Navami', titleTe: 'శ్రీరామ నవమి' });
      if (p.msIdx === 3 && p.ti === 14) add(k, { type: 'festival', titleEn: 'Guru Purnima', titleTe: 'గురు పౌర్ణమి' });
      if (p.msIdx === 4 && wd === 5 && p.ti >= 7 && p.ti <= 13) add(k, { type: 'festival', titleEn: 'Varalakshmi Vratam', titleTe: 'వరలక్ష్మీ వ్రతం' });
      if (p.msIdx === 4 && p.ti === 14) add(k, { type: 'festival', titleEn: 'Rakhi / Shravana Purnima', titleTe: 'రాఖీ / శ్రావణ పౌర్ణమి' });
      if (p.msIdx === 4 && p.ti === 22) add(k, { type: 'festival', titleEn: 'Sri Krishna Janmashtami', titleTe: 'శ్రీ కృష్ణాష్టమి' });
      if (p.msIdx === 5 && p.ti === 3) add(k, { type: 'festival', titleEn: 'Vinayaka Chavithi', titleTe: 'వినాయక చవితి' });
      if (p.msIdx === 6 && p.ti === 7) add(k, { type: 'festival', titleEn: 'Durgashtami', titleTe: 'దుర్గాష్టమి' });
      if (p.msIdx === 6 && p.ti === 8) add(k, { type: 'festival', titleEn: 'Maha Navami', titleTe: 'మహానవమి' });
      if (p.msIdx === 6 && p.ti === 9) add(k, { type: 'festival', titleEn: 'Vijayadashami (Dasara)', titleTe: 'విజయదశమి (దసరా)' });
      if (p.msIdx === 6 && p.ti === 28) add(k, { type: 'festival', titleEn: 'Naraka Chaturdashi', titleTe: 'నరక చతుర్దశి' });
      if (p.msIdx === 6 && p.ti === 29) add(k, { type: 'festival', titleEn: 'Deepavali', titleTe: 'దీపావళి' });
      if (p.msIdx === 7 && p.ti === 14) add(k, { type: 'festival', titleEn: 'Karthika Pournami', titleTe: 'కార్తీక పౌర్ణమి' });
      if (p.msIdx === 10 && p.ti === 28) add(k, { type: 'festival', titleEn: 'Maha Shivaratri', titleTe: 'మహా శివరాత్రి' });
      if (p.msIdx === 11 && p.ti === 14) add(k, { type: 'festival', titleEn: 'Holi (Kamuni Punnami)', titleTe: 'హోలీ (కాముని పున్నమి)' });

      // Indicative Muhurtham rule-based fallback for non-curated years (excludes Chaturmasyam & Dhanurmasam)
      if (includeAutoMuhurtham) {
        const inChaturmas = p.msIdx >= 3 && p.msIdx <= 6; // Ashadha–Ashwayuja
        const inDhanur = p.sunSign === 8; // Dhanu (mid-Dec to mid-Jan)
        if (!inChaturmas && !inDhanur && !AVOID_TITHIS.has(p.ti)) {
          if (AUSPICIOUS_MARRIAGE_NAKS.has(p.ni) && p.pk === 'Shukla') {
            add(k, { type: 'marriage', titleEn: 'Indicative Marriage Day', titleTe: 'శుభ వివాహ సూచిక' });
          }
          if (AUSPICIOUS_HOUSE_NAKS.has(p.ni) && wd !== 2 && wd !== 6) {
            add(k, { type: 'housewarming', titleEn: 'Indicative Gruhapravesam', titleTe: 'గృహప్రవేశ సూచిక' });
          }
        }
      }
    }
    return events;
  };

  const RASHI_EN = ['Mesha (Aries)','Vrishabha (Taurus)','Mithuna (Gemini)','Karkataka (Cancer)','Simha (Leo)','Kanya (Virgo)','Tula (Libra)','Vrishchika (Scorpio)','Dhanu (Sagittarius)','Makara (Capricorn)','Kumbha (Aquarius)','Meena (Pisces)'];
  const RASHI_SHORT_EN = ['Mesha','Vrishabha','Mithuna','Karkataka','Simha','Kanya','Tula','Vrishchika','Dhanu','Makara','Kumbha','Meena'];
  const RASHI_TE = ['మేషం','వృషభం','మిథునం','కర్కాటకం','సింహం','కన్య','తుల','వృశ్చికం','ధనుస్సు','మకరం','కుంభం','మీనం'];

  // Chaldean planetary Hora order: Saturn, Jupiter, Mars, Sun, Venus, Mercury, Moon
  const HORA_ORDER = [
    { id: 'sun', en: 'Sun (Surya)', te: 'సూర్య హోర', quality: 'mixed', useEn: 'Authority, gov work, leadership talks', useTe: 'నాయకత్వం, ప్రభుత్వ పనులు' },
    { id: 'venus', en: 'Venus (Shukra)', te: 'శుక్ర హోర', quality: 'good', useEn: 'Weddings, engagements, jewelry, celebrations', useTe: 'వివాహం, నిశ్చితార్థం, శుభకార్యాలు' },
    { id: 'mercury', en: 'Mercury (Budha)', te: 'బుధ హోర', quality: 'good', useEn: 'Contracts, invitations, education, trade', useTe: 'ఒప్పందాలు, ఆహ్వానాలు, వ్యాపారం' },
    { id: 'moon', en: 'Moon (Chandra)', te: 'చంద్ర హోర', quality: 'good', useEn: 'Family events, housewarming, catering, travel', useTe: 'కుటుంబ శుభకార్యాలు, గృహప్రవేశం' },
    { id: 'saturn', en: 'Saturn (Shani)', te: 'శని హోర', quality: 'caution', useEn: 'Avoid new auspicious starts; routine work', useTe: 'కొత్త శుభకార్యాలకు అనుకూలం కాదు' },
    { id: 'jupiter', en: 'Jupiter (Guru)', te: 'గురు హోర', quality: 'good', useEn: 'Best for marriage, pooja, naming, finance', useTe: 'వివాహం, పూజలు, శుభారంభాలకు శ్రేష్ఠం' },
    { id: 'mars', en: 'Mars (Mangala)', te: 'కుజ హోర', quality: 'caution', useEn: 'Avoid calm ceremonies; bold tasks & property', useTe: 'శాంతి కార్యాలకు మానాలి; భూమి/ధైర్య కార్యాలు' }
  ];
  // Weekday lord index inside HORA_ORDER (0=Sun..6=Sat)
  const WD_LORD_IDX = [0, 3, 6, 2, 5, 1, 4];

  const computeMoment = (y, m, d, hourLocal = 12, minLocal = 0, loc = CITIES[0]) => {
    const { lat, lon, tz } = loc;
    const utcHours = hourLocal + minLocal / 60 - tz;
    const jd = jdUtc(y, m, d, utcHours);
    const ml = sidMoon(jd);
    const sl = sidSun(jd);
    const ang = norm360(ml - sl);
    const ti = Math.floor(ang / 12) % 30;
    const ni = Math.floor(ml / (360 / 27)) % 27;
    const pada = Math.floor((ml % (360 / 27)) / (360 / 108)) + 1;
    const yi = Math.floor(norm360(sl + ml) / (360 / 27)) % 27;
    const ki = Math.floor(ang / 6) % 60;
    const kEn = KARANA_FIXED[ki] || KARANA_REP[(ki - 1) % 7];
    const moonRashiIdx = Math.floor(ml / 30) % 12;
    const sunRashiIdx = Math.floor(sl / 30) % 12;
    const masamIdx = findMasamForJd(jd);
    const lunarStartYear = (m <= 4 && masamIdx >= 9) ? y - 1 : y;
    const samvIdx = ((lunarStartYear - 1987) % 60 + 60) % 60;
    const isShukla = ti < 15;
    const { sr, ss } = sunriseSunsetLocal(y, m, d, lat, lon, tz);
    return {
      moonLon: ml,
      sunLon: sl,
      moonRashiIdx,
      moonRashiEn: RASHI_EN[moonRashiIdx],
      moonRashiShort: RASHI_SHORT_EN[moonRashiIdx],
      moonRashiTe: RASHI_TE[moonRashiIdx],
      sunRashiIdx,
      sunRashiEn: RASHI_EN[sunRashiIdx],
      sunRashiTe: RASHI_TE[sunRashiIdx],
      ni,
      nakEn: NAK_EN[ni],
      nakTe: NAK_TE[ni],
      pada,
      ti,
      tithiEn: TITHI_EN[ti],
      tithiTe: TITHI_TE[ti],
      pk: isShukla ? 'Shukla' : 'Krishna',
      pkt: isShukla ? 'శుక్ల పక్షం' : 'కృష్ణ పక్షం',
      yogaEn: YOGA_EN[yi],
      yogaTe: YOGA_TE[yi],
      karanaEn: kEn,
      karanaTe: KARANA_TE[kEn],
      msIdx: masamIdx,
      msEn: MASAM_EN[masamIdx],
      msTe: MASAM_TE[masamIdx],
      syEn: `Sri ${SAMVATSARA_EN[samvIdx]}`,
      syTe: `శ్రీ ${SAMVATSARA_TE[samvIdx]}`,
      sr: fmt12(sr),
      ss: fmt12(ss)
    };
  };

  const computeHora = (y, m, d, loc = CITIES[0]) => {
    const { lat, lon, tz } = loc;
    const { sr, ss } = sunriseSunsetLocal(y, m, d, lat, lon, tz);
    const nextSr = sunriseSunsetLocal(y, m, d + 1, lat, lon, tz).sr + 1440;
    const wd = new Date(y, m - 1, d).getDay();
    const startIdx = WD_LORD_IDX[wd];
    const dayDur = (ss - sr) / 12;
    const nightDur = (nextSr - ss) / 12;
    const day = [];
    const night = [];
    for (let i = 0; i < 12; i += 1) {
      const p = HORA_ORDER[(startIdx + i) % 7];
      const s = sr + i * dayDur;
      const e = sr + (i + 1) * dayDur;
      day.push({ index: i + 1, startMins: s, endMins: e, range: `${fmt12(s)} – ${fmt12(e)}`, ...p });
    }
    for (let i = 0; i < 12; i += 1) {
      const p = HORA_ORDER[(startIdx + 12 + i) % 7];
      const s = ss + i * nightDur;
      const e = ss + (i + 1) * nightDur;
      night.push({ index: i + 1, startMins: s, endMins: e, range: `${fmt12(s)} – ${fmt12(e)}`, ...p });
    }
    return { sr: fmt12(sr), ss: fmt12(ss), day, night, srMins: sr, ssMins: ss };
  };

  // Compute approximate heliocentric -> geocentric ecliptic longitude for classical planets (Meeus low-precision, ~0.5°–1° accuracy)
  const keplerE = (Mrad, e) => {
    let E = Mrad;
    for (let i = 0; i < 6; i += 1) E = E - (E - e * Math.sin(E) - Mrad) / (1 - e * Math.cos(E));
    return E;
  };
  const planetHelioXY = (d, N, i, w, a, e, M) => {
    const Nrad = N * rad;
    const irad = i * rad;
    const wrad = w * rad;
    const Mrad = norm360(M) * rad;
    const E = keplerE(Mrad, e);
    const xv = a * (Math.cos(E) - e);
    const yv = a * Math.sqrt(1 - e * e) * Math.sin(E);
    const v = Math.atan2(yv, xv);
    const r = Math.sqrt(xv * xv + yv * yv);
    const xh = r * (Math.cos(Nrad) * Math.cos(v + wrad) - Math.sin(Nrad) * Math.sin(v + wrad) * Math.cos(irad));
    const yh = r * (Math.sin(Nrad) * Math.cos(v + wrad) + Math.cos(Nrad) * Math.sin(v + wrad) * Math.cos(irad));
    return { xh, yh, r };
  };
  const earthHelioXY = (jd) => {
    const sl = sunLonTrop(jd) * rad;
    const T = (jd - 2451545.0) / 36525.0;
    const M = norm360(357.52911 + 35999.05029 * T) * rad;
    const R = 1.00014 - 0.01671 * Math.cos(M) - 0.00014 * Math.cos(2 * M);
    // Earth is opposite the Sun
    return { xe: -R * Math.cos(sl), ye: -R * Math.sin(sl) };
  };
  const geoPlanetTrop = (jd, p, key) => {
    const d = jd - 2451543.5;
    let { xh, yh, r } = planetHelioXY(
      d,
      p.N0 + p.Nd * d,
      p.i0 + p.id * d,
      p.w0 + p.wd * d,
      p.a,
      p.e0 + p.ed * d,
      p.M0 + p.Md * d
    );
    // Jupiter-Saturn Great Inequality perturbations (Schlyter / Meeus Ch. 31)
    if (key === 'jupiter' || key === 'saturn') {
      const Mj = norm360(19.8950 + 0.0830853001 * d) * rad;
      const Ms = norm360(316.9670 + 0.0334442282 * d) * rad;
      let dLon = 0;
      if (key === 'jupiter') {
        dLon = -0.332 * Math.sin(2 * Mj - 5 * Ms - 67.6 * rad)
          - 0.056 * Math.sin(2 * Mj - 2 * Ms + 21 * rad)
          + 0.042 * Math.sin(3 * Mj - 5 * Ms + 21 * rad)
          - 0.036 * Math.sin(Mj - 2 * Ms)
          + 0.022 * Math.cos(Mj - Ms)
          + 0.023 * Math.sin(2 * Mj - 3 * Ms + 52 * rad)
          - 0.016 * Math.sin(Mj - 5 * Ms - 69 * rad);
      } else {
        dLon = +0.812 * Math.sin(2 * Mj - 5 * Ms - 67.6 * rad)
          - 0.229 * Math.cos(2 * Mj - 4 * Ms - 2 * rad)
          + 0.119 * Math.sin(Mj - 2 * Ms - 3 * rad)
          + 0.046 * Math.sin(2 * Mj - 6 * Ms - 69 * rad)
          + 0.014 * Math.sin(Mj - 3 * Ms + 32 * rad);
      }
      const baseHelio = Math.atan2(yh, xh) + dLon * rad;
      xh = r * Math.cos(baseHelio);
      yh = r * Math.sin(baseHelio);
    }
    const { xe, ye } = earthHelioXY(jd);
    return norm360(Math.atan2(yh - ye, xh - xe) / rad + nutationLon(jd));
  };
  const PLANET_ELEMENTS = {
    mercury: { N0: 48.3313, Nd: 3.24587e-5, i0: 7.0047, id: 5.0e-8, w0: 29.1241, wd: 1.01444e-5, a: 0.387098, e0: 0.205635, ed: 5.59e-10, M0: 168.6562, Md: 4.0923344368 },
    venus:   { N0: 76.6799, Nd: 2.46590e-5, i0: 3.3946, id: 2.75e-8, w0: 54.8910, wd: 1.38374e-5, a: 0.723330, e0: 0.006773, ed: -1.302e-9, M0: 48.0052, Md: 1.6021302244 },
    mars:    { N0: 49.5574, Nd: 2.11081e-5, i0: 1.8497, id: -1.78e-8, w0: 286.5016, wd: 2.92961e-5, a: 1.523688, e0: 0.093405, ed: 2.516e-9, M0: 18.6021, Md: 0.5240207766 },
    jupiter: { N0: 100.4542, Nd: 2.76854e-5, i0: 1.3030, id: -1.557e-7, w0: 273.8777, wd: 1.64505e-5, a: 5.20256, e0: 0.048498, ed: 4.469e-9, M0: 19.8950, Md: 0.0830853001 },
    saturn:  { N0: 113.6634, Nd: 2.38980e-5, i0: 2.4886, id: -1.081e-7, w0: 339.3939, wd: 2.97661e-5, a: 9.55475, e0: 0.055546, ed: -9.499e-9, M0: 316.9670, Md: 0.0334442282 }
  };

  // Apparent Sidereal Ascendant (Lagna) via GAST (GMST + Δψ·cosε) -> LST & obliquity
  const sidAscendant = (jd, lat, lon) => {
    const T = (jd - 2451545.0) / 36525.0;
    const gmst = norm360(280.46061837 + 360.98564736629 * (jd - 2451545.0) + 0.000387933 * T * T - (T * T * T) / 38710000);
    const epsDeg = 23.439291 - 0.0130042 * T - 0.00000016 * T * T;
    const eps = epsDeg * rad;
    const gast = norm360(gmst + nutationLon(jd) * Math.cos(eps));
    const lst = norm360(gast + lon) * rad;
    const phi = lat * rad;
    const y = Math.cos(lst);
    const x = -(Math.sin(lst) * Math.cos(eps) + Math.tan(phi) * Math.sin(eps));
    const ascTrop = norm360(Math.atan2(y, x) / rad);
    return norm360(ascTrop - lahiri(jd));
  };

  // Navamsa (D-9) sign index (0..11) from sidereal longitude
  const navamsaSign = (sidLon) => Math.floor(norm360(sidLon) / (30 / 9)) % 12;

  // Rashi lords (0=Mesha..11=Meena) & Vimshottari Nakshatra lords (repeats every 9: Ketu, Venus, Sun, Moon, Mars, Rahu, Jupiter, Saturn, Mercury)
  const SIGN_LORD_EN = ['Mars','Venus','Mercury','Moon','Sun','Mercury','Venus','Mars','Jupiter','Saturn','Saturn','Jupiter'];
  const SIGN_LORD_TE = ['కుజుడు','శుక్రుడు','బుధుడు','చంద్రుడు','సూర్యుడు','బుధుడు','శుక్రుడు','కుజుడు','గురువు','శని','శని','గురువు'];
  const VIM_LORD_EN = ['Ketu','Venus','Sun','Moon','Mars','Rahu','Jupiter','Saturn','Mercury'];
  const VIM_LORD_TE = ['కేతువు','శుక్రుడు','సూర్యుడు','చంద్రుడు','కుజుడు','రాహువు','గురువు','శని','బుధుడు'];
  const COMBUST_DEG = { moon: 12, mars: 17, mercury: 14, jupiter: 11, venus: 10, saturn: 15 };

  const fmtDms = (degInSign) => {
    const d = Math.floor(degInSign);
    const mFloat = (degInSign - d) * 60;
    const m = Math.floor(mFloat);
    const s = Math.floor((mFloat - m) * 60);
    return `${d}°${String(m).padStart(2, '0')}′${String(s).padStart(2, '0')}″`;
  };
  const angDiff = (a, b) => {
    const d = Math.abs(norm360(a - b));
    return d > 180 ? 360 - d : d;
  };

  const computeChart = (y, m, d, hourLocal = 12, minLocal = 0, loc = CITIES[0]) => {
    const { lat, lon, tz } = loc;
    const utcHours = hourLocal + minLocal / 60 - tz;
    const jd = jdUtc(y, m, d, utcHours);
    const jdNext = jd + 0.5;
    const ayan = lahiri(jd);
    const ayanNext = lahiri(jdNext);
    const T = (jd - 2451545.0) / 36525.0;
    const Tnext = (jdNext - 2451545.0) / 36525.0;

    const rahuTrop = norm360(125.04452 - 1934.136261 * T + 0.0020708 * T * T);
    const sunSid = norm360(sunLonTrop(jd) - ayan);

    const rawBodies = [
      { id: 'lagna', en: 'Lagna', te: 'లగ్నం', short: 'As', shortTe: 'ల', sid: sidAscendant(jd, lat, lon), sidNext: null, retro: false },
      { id: 'sun', en: 'Sun', te: 'సూర్యుడు', short: 'Su', shortTe: 'సూ', sid: sunSid, sidNext: norm360(sunLonTrop(jdNext) - ayanNext), retro: false },
      { id: 'moon', en: 'Moon', te: 'చంద్రుడు', short: 'Mo', shortTe: 'చం', sid: norm360(moonLonTrop(jd) - ayan), sidNext: norm360(moonLonTrop(jdNext) - ayanNext), retro: false },
      { id: 'mars', en: 'Mars', te: 'కుజుడు', short: 'Ma', shortTe: 'కు', sid: norm360(geoPlanetTrop(jd, PLANET_ELEMENTS.mars, 'mars') - ayan), sidNext: norm360(geoPlanetTrop(jdNext, PLANET_ELEMENTS.mars, 'mars') - ayanNext) },
      { id: 'mercury', en: 'Mercury', te: 'బుధుడు', short: 'Me', shortTe: 'బు', sid: norm360(geoPlanetTrop(jd, PLANET_ELEMENTS.mercury, 'mercury') - ayan), sidNext: norm360(geoPlanetTrop(jdNext, PLANET_ELEMENTS.mercury, 'mercury') - ayanNext) },
      { id: 'jupiter', en: 'Jupiter', te: 'గురువు', short: 'Ju', shortTe: 'గు', sid: norm360(geoPlanetTrop(jd, PLANET_ELEMENTS.jupiter, 'jupiter') - ayan), sidNext: norm360(geoPlanetTrop(jdNext, PLANET_ELEMENTS.jupiter, 'jupiter') - ayanNext) },
      { id: 'venus', en: 'Venus', te: 'శుక్రుడు', short: 'Ve', shortTe: 'శు', sid: norm360(geoPlanetTrop(jd, PLANET_ELEMENTS.venus, 'venus') - ayan), sidNext: norm360(geoPlanetTrop(jdNext, PLANET_ELEMENTS.venus, 'venus') - ayanNext) },
      { id: 'saturn', en: 'Saturn', te: 'శని', short: 'Sa', shortTe: 'శ', sid: norm360(geoPlanetTrop(jd, PLANET_ELEMENTS.saturn, 'saturn') - ayan), sidNext: norm360(geoPlanetTrop(jdNext, PLANET_ELEMENTS.saturn, 'saturn') - ayanNext) },
      { id: 'rahu', en: 'Rahu', te: 'రాహువు', short: 'Ra', shortTe: 'రా', sid: norm360(rahuTrop - ayan), sidNext: norm360((125.04452 - 1934.136261 * Tnext + 0.0020708 * Tnext * Tnext) - ayanNext), retro: true },
      { id: 'ketu', en: 'Ketu', te: 'కేతువు', short: 'Ke', shortTe: 'కే', sid: norm360(rahuTrop + 180 - ayan), sidNext: norm360((125.04452 - 1934.136261 * Tnext + 0.0020708 * Tnext * Tnext) + 180 - ayanNext), retro: true }
    ];

    const lagnaRashi = Math.floor(rawBodies[0].sid / 30) % 12;

    const bodies = rawBodies.map((b) => {
      const rashiIdx = Math.floor(b.sid / 30) % 12;
      const degInSign = b.sid % 30;
      const ni = Math.floor(b.sid / (360 / 27)) % 27;
      const pada = Math.floor((b.sid % (360 / 27)) / (360 / 108)) + 1;
      const d9Idx = navamsaSign(b.sid);
      const isRetro = typeof b.retro === 'boolean'
        ? b.retro
        : (() => {
            const delta = ((b.sidNext - b.sid) + 540) % 360 - 180;
            return delta < 0;
          })();
      const isCombust = COMBUST_DEG[b.id] ? angDiff(b.sid, sunSid) <= COMBUST_DEG[b.id] : false;
      const house = ((rashiIdx - lagnaRashi + 12) % 12) + 1;
      return {
        ...b,
        rashiIdx,
        rashiEn: RASHI_SHORT_EN[rashiIdx],
        rashiTe: RASHI_TE[rashiIdx],
        signLordEn: SIGN_LORD_EN[rashiIdx],
        signLordTe: SIGN_LORD_TE[rashiIdx],
        nakLordEn: VIM_LORD_EN[ni % 9],
        nakLordTe: VIM_LORD_TE[ni % 9],
        d9Idx,
        d9En: RASHI_SHORT_EN[d9Idx],
        d9Te: RASHI_TE[d9Idx],
        degStr: fmtDms(degInSign),
        degShort: `${Math.floor(degInSign)}°${String(Math.floor((degInSign % 1) * 60)).padStart(2, '0')}′`,
        ni,
        nakEn: NAK_EN[ni],
        nakTe: NAK_TE[ni],
        pada,
        house,
        isRetro,
        isCombust
      };
    });

    const moment = computeMoment(y, m, d, hourLocal, minLocal, loc);
    return { bodies, moment, ayanamsa: ayan };
  };

  window.HUSSAIN_PANCHANGAM_ENGINE = {
    CITIES,
    RASHI_EN,
    RASHI_SHORT_EN,
    RASHI_TE,
    NAK_EN,
    NAK_TE,
    HORA_ORDER,
    computeDay,
    computeMoment,
    computeHora,
    computeChart,
    deriveMonthEvents,
    computeMonth(year, month1Based, loc) {
      const days = new Date(year, month1Based, 0).getDate();
      const map = {};
      for (let d = 1; d <= days; d += 1) {
        const key = `${year}-${String(month1Based).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
        map[key] = computeDay(year, month1Based, d, loc);
      }
      return map;
    },
    getBrowserTzHours() {
      return -new Date().getTimezoneOffset() / 60;
    },
    formatTz(tz) {
      const sign = tz >= 0 ? '+' : '-';
      const abs = Math.abs(tz);
      const h = Math.floor(abs);
      const m = Math.round((abs - h) * 60);
      return `UTC${sign}${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    },
    nearestCity(lat, lon) {
      let best = CITIES[0];
      let bestD = Infinity;
      for (const c of CITIES) {
        const d = (c.lat - lat) ** 2 + (c.lon - lon) ** 2;
        if (d < bestD) { bestD = d; best = c; }
      }
      return { city: best, distKm: Math.round(Math.sqrt(bestD) * 111) };
    }
  };
})();
