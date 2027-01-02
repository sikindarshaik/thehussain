/* ==========================================================================
   THE HUSSAIN — Solid Vedic Jyotishyam Engine (vedic-engine.js)
   Modular classical Vedic astrology layer over HUSSAIN_PANCHANGAM_ENGINE:
     1. Shodasha Varga Divisional Charts (D-1, D-2, D-3, D-7, D-9, D-10, D-12)
     2. Parashari Planetary Dignity (Exalted / Debilitated / Own / Neutral)
     3. Exact 120-Year Vimshottari Mahadasha & Antardasha Timeline
     4. Classical Yoga Detector (Gajakesari, Budhaditya, Chandra-Mangala,
        and all 5 Panch Mahapurusha Yogas)
     5. Live Sade Sati (ఏలినాటి శని) Status
     6. Dasha Sandhi check for Match Making
   ========================================================================== */

(() => {
  'use strict';

  const norm12 = (x) => ((x % 12) + 12) % 12;

  // Vimshottari 120-year sequence (repeats every 9 Nakshatras starting at Ashwini = Ketu)
  const VIM_ORDER = [
    { id: 'ketu',    en: 'Ketu',    te: 'కేతువు',   years: 7  },
    { id: 'venus',   en: 'Venus',   te: 'శుక్రుడు', years: 20 },
    { id: 'sun',     en: 'Sun',     te: 'సూర్యుడు', years: 6  },
    { id: 'moon',    en: 'Moon',    te: 'చంద్రుడు', years: 10 },
    { id: 'mars',    en: 'Mars',    te: 'కుజుడు',   years: 7  },
    { id: 'rahu',    en: 'Rahu',    te: 'రాహువు',   years: 18 },
    { id: 'jupiter', en: 'Jupiter', te: 'గురువు',   years: 16 },
    { id: 'saturn',  en: 'Saturn',  te: 'శని',      years: 19 },
    { id: 'mercury', en: 'Mercury', te: 'బుధుడు',   years: 17 }
  ];
  const MS_PER_YEAR = 365.2425 * 86400000;

  // Classical Parashari Dignity tables (sign indices 0=Mesha..11=Meena)
  const DIGNITY = {
    sun:     { exalt: 0,  debil: 6,  own: [4] },
    moon:    { exalt: 1,  debil: 7,  own: [3] },
    mars:    { exalt: 9,  debil: 3,  own: [0, 7] },
    mercury: { exalt: 5,  debil: 11, own: [2, 5] },
    jupiter: { exalt: 3,  debil: 9,  own: [8, 11] },
    venus:   { exalt: 11, debil: 5,  own: [1, 6] },
    saturn:  { exalt: 6,  debil: 0,  own: [9, 10] },
    rahu:    { exalt: 1,  debil: 7,  own: [10] },
    ketu:    { exalt: 7,  debil: 1,  own: [7] }
  };

  const getDignity = (planetId, signIdx) => {
    const d = DIGNITY[planetId];
    if (!d) return { key: 'neutral', en: '—', te: '—' };
    if (signIdx === d.exalt) return { key: 'exalt', en: 'Exalted', te: 'ఉచ్చ' };
    if (signIdx === d.debil) return { key: 'debil', en: 'Debilitated', te: 'నీచ' };
    if (d.own.includes(signIdx)) return { key: 'own', en: 'Own Sign', te: 'స్వక్షేత్రం' };
    return { key: 'neutral', en: 'Normal', te: 'సాధారణం' };
  };

  // Shodasha Varga Divisional Chart Sign Calculator (from sidereal longitude 0..360)
  const vargaSign = (sidLon, div) => {
    const lon = ((sidLon % 360) + 360) % 360;
    const sign = Math.floor(lon / 30);
    const deg = lon % 30;
    const isOdd = sign % 2 === 0; // Mesha(0), Mithuna(2)... are odd (1,3,5...)
    switch (div) {
      case 1: return sign;
      case 2: // Hora (Leo=4, Cancer=3)
        return isOdd ? (deg < 15 ? 4 : 3) : (deg < 15 ? 3 : 4);
      case 3: // Drekkana (1st, 5th, 9th)
        return norm12(sign + Math.floor(deg / 10) * 4);
      case 7: // Saptamsa (odd: same; even: 7th from sign)
        return norm12((isOdd ? sign : sign + 6) + Math.floor(deg / (30 / 7)));
      case 9: // Navamsa (exact continuous 3°20′ divisions)
        return Math.floor(lon / (30 / 9)) % 12;
      case 10: // Dasamsa (odd: same; even: 9th from sign)
        return norm12((isOdd ? sign : sign + 8) + Math.floor(deg / 3));
      case 12: // Dwadasamsa (from same sign)
        return norm12(sign + Math.floor(deg / 2.5));
      default:
        return sign;
    }
  };

  // Compute exact 120-year Vimshottari Mahadasha + current Antardasha (Bhukti)
  const computeVimshottari = (dobStr, tobStr, moonSidLon, refDate = new Date()) => {
    const [yy, mm, dd] = (dobStr || '').split('-').map(Number);
    const parts = String(tobStr || '12:00').split(':');
    const hh = Number.isFinite(Number(parts[0])) && parts[0] !== '' ? Number(parts[0]) : 12;
    const mn = Number.isFinite(Number(parts[1])) && parts[1] !== '' ? Number(parts[1]) : 0;
    if (!yy || !mm || !dd) return { mahadashas: [], currentMaha: null, currentAntar: null, balanceYears: 0 };

    const birthMs = new Date(yy, mm - 1, dd, hh, mn, 0).getTime();
    const nakWidth = 360 / 27;
    const nakIdx = Math.floor(moonSidLon / nakWidth) % 27;
    const elapsedFrac = (moonSidLon - nakIdx * nakWidth) / nakWidth;
    const remFrac = 1 - elapsedFrac;
    const startLordIdx = nakIdx % 9;
    const firstLord = VIM_ORDER[startLordIdx];

    // Full Mahadasha list anchored backwards from elapsed portion of birth lord
    const mahadashas = [];
    let cursor = birthMs - elapsedFrac * firstLord.years * MS_PER_YEAR;
    const refMs = refDate.getTime();
    let currentMaha = null;
    let currentAntar = null;

    for (let i = 0; i < 9; i += 1) {
      const lord = VIM_ORDER[(startLordIdx + i) % 9];
      const startMs = cursor;
      const endMs = startMs + lord.years * MS_PER_YEAR;
      const isCurrent = refMs >= startMs && refMs < endMs;
      const mahaObj = {
        ...lord,
        start: new Date(startMs),
        end: new Date(endMs),
        displayStart: new Date(Math.max(startMs, birthMs)),
        isCurrent
      };
      mahadashas.push(mahaObj);

      if (isCurrent) {
        currentMaha = mahaObj;
        // Sub-periods (Antardashas / Bhuktis)
        let aCursor = startMs;
        const mStartIdx = (startLordIdx + i) % 9;
        for (let j = 0; j < 9; j += 1) {
          const aLord = VIM_ORDER[(mStartIdx + j) % 9];
          const durMs = (lord.years * aLord.years / 120) * MS_PER_YEAR;
          const aEnd = aCursor + durMs;
          if (refMs >= aCursor && refMs < aEnd) {
            currentAntar = { ...aLord, start: new Date(aCursor), end: new Date(aEnd) };
            break;
          }
          aCursor = aEnd;
        }
      }
      cursor = endMs;
    }

    return {
      mahadashas,
      currentMaha,
      currentAntar,
      balanceYears: remFrac * firstLord.years,
      birthLord: firstLord
    };
  };

  // Detect Key Classical Yogas (Parashari)
  const detectYogas = (chart) => {
    if (!chart || !chart.bodies) return [];
    const byId = Object.fromEntries(chart.bodies.map((b) => [b.id, b]));
    const lagna = byId.lagna.rashiIdx;
    const moon = byId.moon.rashiIdx;
    const sun = byId.sun.rashiIdx;
    const mars = byId.mars.rashiIdx;
    const merc = byId.mercury.rashiIdx;
    const jup = byId.jupiter.rashiIdx;
    const ven = byId.venus.rashiIdx;
    const sat = byId.saturn.rashiIdx;
    const isKendra = (a, b) => [1, 4, 7, 10].includes(norm12(a - b) + 1);
    const yogas = [];

    if (isKendra(jup, moon)) {
      yogas.push({
        id: 'gajakesari', en: 'Gajakesari Yoga', te: 'గజకేసరి యోగం',
        descEn: 'Jupiter in Kendra from Moon — brings wisdom, respect, and enduring fortune.',
        descTe: 'చంద్రుడికి కేంద్రంలో గురువు — గౌరవం, జ్ఞానం మరియు శుభ ఫలితాలను ఇస్తుంది.'
      });
    }
    if (sun === merc) {
      yogas.push({
        id: 'budhaditya', en: 'Budhaditya Yoga', te: 'బుధాదిత్య యోగం',
        descEn: 'Sun + Mercury conjunction — sharp intellect, communication skill, and leadership.',
        descTe: 'సూర్య-బుధ కలయిక — తెలివితేటలు, వాక్చాతుర్యం మరియు కార్యదక్షతను ఇస్తుంది.'
      });
    }
    if (mars === moon || norm12(mars - moon) === 6) {
      yogas.push({
        id: 'chandramangala', en: 'Chandra-Mangala Yoga', te: 'చంద్ర-మంగళ యోగం',
        descEn: 'Moon & Mars in conjunction/opposition — strong drive, enterprise, and financial energy.',
        descTe: 'చంద్ర-కుజ సంయోగం/దృష్టి — ధైర్యం, వ్యాపార దక్షత మరియు ఆర్థిక వృద్ధి సూచిక.'
      });
    }

    // Panch Mahapurusha Yogas (planet in Kendra from Lagna in own or exalted sign)
    const pmp = [
      { id: 'mars', sign: mars, en: 'Ruchaka Yoga', te: 'రుచక యోగం', dEn: 'Mars strong in Kendra — courage, vitality, leadership.', dTe: 'కుజుడు కేంద్రంలో బలంగా ఉన్నాడు — ధైర్యం & నాయకత్వం.' },
      { id: 'mercury', sign: merc, en: 'Bhadra Yoga', te: 'భద్ర యోగం', dEn: 'Mercury strong in Kendra — analytical brilliance & eloquence.', dTe: 'బుధుడు కేంద్రంలో బలంగా ఉన్నాడు — మేధస్సు & వ్యాపార నైపుణ్యం.' },
      { id: 'jupiter', sign: jup, en: 'Hamsa Yoga', te: 'హంస యోగం', dEn: 'Jupiter strong in Kendra — dharma, grace & prosperity.', dTe: 'గురువు కేంద్రంలో బలంగా ఉన్నాడు — ధర్మం, గౌరవం & ఐశ్వర్యం.' },
      { id: 'venus', sign: ven, en: 'Malavya Yoga', te: 'మాలవ్య యోగం', dEn: 'Venus strong in Kendra — artistry, comfort & harmonious relationships.', dTe: 'శుక్రుడు కేంద్రంలో బలంగా ఉన్నాడు — కళ, సౌఖ్యం & మధుర దాంపత్యం.' },
      { id: 'saturn', sign: sat, en: 'Sasa Yoga', te: 'శశ యోగం', dEn: 'Saturn strong in Kendra — discipline, endurance & authority.', dTe: 'శని కేంద్రంలో బలంగా ఉన్నాడు — క్రమశిక్షణ & దీర్ఘకాల విజయం.' }
    ];
    for (const p of pmp) {
      const dig = getDignity(p.id, p.sign);
      if (isKendra(p.sign, lagna) && (dig.key === 'own' || dig.key === 'exalt')) {
        yogas.push({ id: p.id + '-pmp', en: p.en, te: p.te, descEn: p.dEn, descTe: p.dTe });
      }
    }

    // Expanded Classical Yogas (Dhana, Raja, Vipareeta Raja, Neechabhanga, Lakshmi)
    const lordIds = ['mars','venus','mercury','moon','sun','mercury','venus','mars','jupiter','saturn','saturn','jupiter'];
    const houseLord = (hNum) => lordIds[norm12(lagna + hNum - 1)];
    const houseOf = (pid) => norm12(byId[pid].rashiIdx - lagna) + 1;

    // Dhana Yoga: 2nd or 11th lord conjunct/exchanging with Lagna, 5th, or 9th lord
    const l2 = houseLord(2), l11 = houseLord(11), l1 = houseLord(1), l5 = houseLord(5), l9 = houseLord(9);
    const wealthConj = [l2, l11].some((wl) => [l1, l5, l9].some((tl) => wl !== tl && byId[wl].rashiIdx === byId[tl].rashiIdx))
      || (l2 !== l11 && byId[l2].rashiIdx === byId[l11].rashiIdx);
    if (wealthConj) {
      yogas.push({
        id: 'dhana', en: 'Dhana Yoga', te: 'ధన యోగం',
        descEn: 'Wealth houses (2nd/11th) link with auspicious lords (1st/5th/9th) — strong potential for earnings, savings & prosperity.',
        descTe: 'ధన/లాభ భావాధిపతులు (2, 11) లగ్న/భాగ్య/పంచమ అధిపతులతో కలిశారు — ఆర్థిక వృద్ధి & పొదుపుకు శుభ సూచిక.'
      });
    }

    // Raja Yoga: Kendra lord (1,4,7,10) conjunct Trikona lord (1,5,9)
    const kendraLords = [1, 4, 7, 10].map(houseLord);
    const trikonaLords = [5, 9].map(houseLord);
    let rajaPair = null;
    for (const kl of kendraLords) {
      for (const tl of trikonaLords) {
        if (kl !== tl && byId[kl].rashiIdx === byId[tl].rashiIdx) { rajaPair = [kl, tl]; break; }
      }
      if (rajaPair) break;
    }
    if (rajaPair) {
      yogas.push({
        id: 'raja', en: 'Raja Yoga', te: 'రాజ యోగం',
        descEn: `Kendra–Trikona conjunction (${byId[rajaPair[0]].en} + ${byId[rajaPair[1]].en}) — elevates status, authority, and career milestones.`,
        descTe: `కేంద్ర-త్రికోణ అధిపతుల సంయోగం (${byId[rajaPair[0]].te} + ${byId[rajaPair[1]].te}) — కీర్తి, హోదా మరియు ఉద్యోగ పురోగతి.`
      });
    }

    // Vipareeta Raja Yoga: 6th/8th/12th lord placed in 6/8/12
    const dusthanas = [6, 8, 12];
    const vryHit = dusthanas.find((h) => dusthanas.includes(houseOf(houseLord(h))));
    if (vryHit) {
      const vl = houseLord(vryHit);
      yogas.push({
        id: 'vry', en: 'Vipareeta Raja Yoga', te: 'విపరీత రాజ యోగం',
        descEn: `${vryHit}th lord (${byId[vl].en}) sits in House ${houseOf(vl)} — turns obstacles and rivals into unexpected comeback wins.`,
        descTe: `${vryHit}వ భావాధిపతి (${byId[vl].te}) ${houseOf(vl)}వ భావంలో ఉన్నాడు — కష్టాల తర్వాత ఊహించని విజయాన్ని ఇస్తుంది.`
      });
    }

    // Neechabhanga Raja Yoga: debilitated planet whose dispositor is in Kendra from Lagna or Moon
    for (const pid of ['sun','moon','mars','mercury','jupiter','venus','saturn']) {
      const b = byId[pid];
      if (getDignity(pid, b.rashiIdx).key === 'debil') {
        const disp = lordIds[b.rashiIdx];
        const dispR = byId[disp].rashiIdx;
        if (isKendra(dispR, lagna) || isKendra(dispR, moon)) {
          yogas.push({
            id: 'nbr-' + pid, en: `Neechabhanga (${b.en})`, te: `నీచభంగ రాజ యోగం (${b.te})`,
            descEn: `${b.en}’s debilitation is cancelled by strong dispositor ${byId[disp].en} — early struggle matures into remarkable resilience and success.`,
            descTe: `${b.te} నీచ స్థితి ${byId[disp].te} కేంద్ర బలం వల్ల భంగమైంది — ప్రారంభ శ్రమ తర్వాత గొప్ప విజయం లభిస్తుంది.`
          });
          break;
        }
      }
    }

    // Lakshmi Yoga: 9th lord strong (own/exalted) in Kendra or Trikona
    const l9Dig = getDignity(l9, byId[l9].rashiIdx);
    const l9H = houseOf(l9);
    if ((l9Dig.key === 'own' || l9Dig.key === 'exalt') && [1, 4, 5, 7, 9, 10].includes(l9H)) {
      yogas.push({
        id: 'lakshmi', en: 'Lakshmi Yoga', te: 'లక్ష్మీ యోగం',
        descEn: `Fortune lord ${byId[l9].en} is dignified in House ${l9H} — blesses grace, abundance, generosity, and family prosperity.`,
        descTe: `భాగ్యాధిపతి ${byId[l9].te} ${l9H}వ భావంలో బలంగా ఉన్నాడు — ధన, ఐశ్వర్య మరియు కుటుంబ శ్రేయస్సును అనుగ్రహిస్తాడు.`
      });
    }
    return yogas;
  };

  // Live Sade Sati (ఏలినాటి శని) status based on current transiting Saturn vs Janma Rashi
  const computeSadeSati = (moonRashiIdx, transitSaturnRashiIdx) => {
    const h = norm12(transitSaturnRashiIdx - moonRashiIdx) + 1;
    if (h === 12) return { active: true, phase: 'rising', en: 'Sade Sati — Rising Phase (1st)', te: 'ఏలినాటి శని — ప్రారంభ దశ (12వ రాశి)' };
    if (h === 1)  return { active: true, phase: 'peak',   en: 'Sade Sati — Peak Phase (2nd)',   te: 'ఏలినాటి శని — మధ్యమ దశ (జన్మ రాశి)' };
    if (h === 2)  return { active: true, phase: 'setting',en: 'Sade Sati — Setting Phase (3rd)',te: 'ఏలినాటి శని — చివరి దశ (2వ రాశి)' };
    if (h === 4)  return { active: true, phase: 'dhaiya', en: 'Ardhastama Shani (4th House)',   te: 'అర్ధాష్టమ శని (4వ స్థానం)' };
    if (h === 8)  return { active: true, phase: 'ashtama',en: 'Ashtama Shani (8th House)',      te: 'అష్టమ శని (8వ స్థానం)' };
    return { active: false, phase: 'clear', en: 'No Sade Sati Active', te: 'ఏలినాటి శని లేదు — శుభ సమయం' };
  };

  // Dasha Sandhi check for Match Making (flags if Mahadasha switches fall within 12 months)
  const checkDashaSandhi = (vimBride, vimGroom) => {
    if (!vimBride?.mahadashas?.length || !vimGroom?.mahadashas?.length) return { hasSandhi: false };
    const nowMs = Date.now();
    const horizonMs = nowMs + 10 * MS_PER_YEAR;
    const bEnds = vimBride.mahadashas.filter((m) => m.end.getTime() > nowMs && m.end.getTime() < horizonMs);
    const gEnds = vimGroom.mahadashas.filter((m) => m.end.getTime() > nowMs && m.end.getTime() < horizonMs);
    for (const bm of bEnds) {
      for (const gm of gEnds) {
        const diffDays = Math.abs(bm.end.getTime() - gm.end.getTime()) / 86400000;
        if (diffDays <= 365) {
          return {
            hasSandhi: true,
            diffMonths: Math.max(1, Math.round(diffDays / 30.44)),
            brideDate: bm.end,
            groomDate: gm.end
          };
        }
      }
    }
    return { hasSandhi: false };
  };

  // Planet profiles for personalized Dasha readings & auspicious attributes
  const PLANET_PROFILE = {
    sun:     { dayEn: 'Sunday',    dayTe: 'ఆదివారం',   colorEn: 'Saffron / Gold',  colorTe: 'కాషాయం / బంగారు', deityEn: 'Lord Surya Narayana', deityTe: 'శ్రీ సూర్య నారాయణుడు', mantra: 'Om Suryaya Namaha', mantraTe: 'ఓం సూర్యాయ నమః', stotram: 'Aditya Hrudayam', stotramTe: 'ఆదిత్య హృదయం', dashaEn: 'Brings authority, visibility, confidence, and focus on career or father/elders. Stay humble and disciplined.', dashaTe: 'ఆత్మవిశ్వాసం, ఉద్యోగ గౌరవం, నాయకత్వం పెరుగుతాయి. వినయంతో ముందుకు సాగితే మంచి ఫలితాలు.' },
    moon:    { dayEn: 'Monday',    dayTe: 'సోమవారం',   colorEn: 'Pearl White',     colorTe: 'ముత్యపు తెలుపు',   deityEn: 'Lord Shiva / Parvati', deityTe: 'శ్రీ శివపార్వతులు',    mantra: 'Om Chandraya Namaha', mantraTe: 'ఓం చంద్రాయ నమః', stotram: 'Bilvashtakam', stotramTe: 'బిల్వాష్టకం',    dashaEn: 'Highlights emotional balance, home life, mother, hospitality, and public goodwill. Prioritize calm routines.', dashaTe: 'మనశ్శాంతి, కుటుంబ ఆనందం, తల్లి ఆశీస్సులు మరియు ప్రజల ఆదరణ పెరుగుతాయి.' },
    mars:    { dayEn: 'Tuesday',   dayTe: 'మంగళవారం',  colorEn: 'Coral Red',       colorTe: 'ఎరుపు',            deityEn: 'Lord Subrahmanya / Hanuman', deityTe: 'శ్రీ సుబ్రహ్మణ్యుడు / హనుమాన్', mantra: 'Om Angarakaya Namaha', mantraTe: 'ఓం అంగారకాయ నమః', stotram: 'Hanuman Chalisa', stotramTe: 'హనుమాన్ చాలీసా', dashaEn: 'Energizes courage, property matters, physical stamina, and decisive action. Channel passion constructively.', dashaTe: 'ధైర్యం, భూమి/ఆస్తి విషయాలు మరియు ఉత్సాహం పెరుగుతాయి. కోపాన్ని నియంత్రించుకోండి.' },
    mercury: { dayEn: 'Wednesday', dayTe: 'బుధవారం',   colorEn: 'Emerald Green',   colorTe: 'ఆకుపచ్చ',          deityEn: 'Lord Maha Vishnu', deityTe: 'శ్రీ మహా విష్ణువు', mantra: 'Om Budhaya Namaha', mantraTe: 'ఓం బుధాయ నమః', stotram: 'Vishnu Sahasranamam', stotramTe: 'విష్ణు సహస్రనామం', dashaEn: 'Favors learning, business, contracts, speech, travel, and networking. Double-check agreements calmly.', dashaTe: 'విద్య, వ్యాపారం, కమ్యూనికేషన్, ఒప్పందాలు మరియు ప్రయాణాలకు అనుకూల సమయం.' },
    jupiter: { dayEn: 'Thursday',  dayTe: 'గురువారం',  colorEn: 'Turmeric Yellow', colorTe: 'పసుపు',            deityEn: 'Lord Dakshinamurthy / Sai Baba', deityTe: 'శ్రీ దక్షిణామూర్తి / గురువు', mantra: 'Om Brihaspataye Namaha', mantraTe: 'ఓం బృహస్పతయే నమః', stotram: 'Guru Stotram', stotramTe: 'గురు స్తోత్రం', dashaEn: 'Auspicious period for wisdom, marriage, children, dharma, financial stability, and elders’ blessings.', dashaTe: 'జ్ఞానం, వివాహం, సంతానం, ధర్మం మరియు ఆర్థిక వృద్ధికి అత్యంత శుభప్రదమైన దశ.' },
    venus:   { dayEn: 'Friday',    dayTe: 'శుక్రవారం', colorEn: 'Cream / Silver',  colorTe: 'తెలుపు / వెండి',   deityEn: 'Goddess Mahalakshmi', deityTe: 'శ్రీ మహాలక్ష్మీ దేవి', mantra: 'Om Shukraya Namaha', mantraTe: 'ఓం శుక్రాయ నమః', stotram: 'Sri Suktam / Kanakadhara', stotramTe: 'శ్రీ సూక్తం / కనకధారా స్తోత్రం', dashaEn: 'Enhances love, marriage harmony, arts, comfort, celebrations, and financial flow. Practice mindful spending.', dashaTe: 'దాంపత్య సౌఖ్యం, కళలు, వేడుకలు, సౌకర్యాలు మరియు లక్ష్మీ కటాక్షం కలుగుతాయి.' },
    saturn:  { dayEn: 'Saturday',  dayTe: 'శనివారం',   colorEn: 'Navy Blue / Black', colorTe: 'నీలం / నలుపు',  deityEn: 'Lord Venkateswara / Shani', deityTe: 'శ్రీ వేంకటేశ్వర స్వామి / శని', mantra: 'Om Shanicharaya Namaha', mantraTe: 'ఓం శనైశ్చరాయ నమః', stotram: 'Shani Stotram / Govinda Namalu', stotramTe: 'శని స్తోత్రం / గోవింద నామాలు', dashaEn: 'Rewards patience, steady effort, service, and long-term foundations. Avoid shortcuts and honor elders.', dashaTe: 'ఓర్పు, శ్రమ, క్రమశిక్షణతో దీర్ఘకాల విజయం లభిస్తుంది. సేవా కార్యక్రమాలకు మంచిది.' },
    rahu:    { dayEn: 'Saturday',  dayTe: 'శనివారం',   colorEn: 'Smoky Grey / Blue', colorTe: 'బూడిద / నీలం', deityEn: 'Goddess Durga', deityTe: 'శ్రీ దుర్గాదేవి', mantra: 'Om Rahave Namaha', mantraTe: 'ఓం రాహవే నమః', stotram: 'Durga Saptashati / Kavacham', stotramTe: 'దుర్గా సప్తశతి / కవచం', dashaEn: 'Brings ambition, foreign links, technology, and sudden shifts. Stay grounded and verify decisions carefully.', dashaTe: 'కొత్త అవకాశాలు, విదేశీ సంబంధాలు మరియు ఊహించని మార్పులు వస్తాయి. ఆచితూచి నిర్ణయాలు తీసుకోండి.' },
    ketu:    { dayEn: 'Tuesday',   dayTe: 'మంగళవారం',  colorEn: 'Saffron / Multi', colorTe: 'కాషాయం',           deityEn: 'Lord Ganesha', deityTe: 'శ్రీ వినాయకుడు', mantra: 'Om Ketave Namaha', mantraTe: 'ఓం కేతవే నమః', stotram: 'Sankata Nashana Ganesha Stotram', stotramTe: 'సంకట నాశన గణేశ స్తోత్రం', dashaEn: 'Turns focus toward spirituality, intuition, inner clarity, and detachment. Ideal for quiet study & meditation.', dashaTe: 'ఆధ్యాత్మికత, అంతర్ముఖ చింతన మరియు ప్రశాంతత పెరుగుతాయి. దైవారాధనకు శ్రేష్ఠం.' }
  };

  const SIGN_LORD_ID = ['mars','venus','mercury','moon','sun','mercury','venus','mars','jupiter','saturn','saturn','jupiter'];
  const SIGN_ELEMENT = ['fire','earth','air','water','fire','earth','air','water','fire','earth','air','water'];
  const ELEMENT_TRAIT = {
    fire:  { en: 'energetic, decisive, and naturally inspiring', te: 'ఉత్సాహవంతమైన, ధైర్యమైన మరియు నాయకత్వ గుణం కలిగిన' },
    earth: { en: 'practical, dependable, and steady in building success', te: 'ఆచరణాత్మకమైన, నమ్మకమైన మరియు స్థిరమైన' },
    air:   { en: 'curious, communicative, and adaptable with people', te: 'తెలివైన, సంభాషణలో చురుకైన మరియు స్నేహపూర్వక' },
    water: { en: 'intuitive, empathetic, and deeply connected to family', te: 'అనుభూతిగల, దయగల మరియు కుటుంబ బంధాలకు ప్రాధాన్యం ఇచ్చే' }
  };

  // Detect Classical Doshas (rule-based, transparent, zero fear-mongering)
  const detectDoshas = (chart, sadeSati) => {
    if (!chart || !chart.bodies) return [];
    const byId = Object.fromEntries(chart.bodies.map((b) => [b.id, b]));
    const lagna = byId.lagna.rashiIdx;
    const moon = byId.moon.rashiIdx;
    const sun = byId.sun;
    const mars = byId.mars;
    const jup = byId.jupiter;
    const rahu = byId.rahu;
    const ketu = byId.ketu;
    const sat = byId.saturn;
    const hFrom = (refSign, pSign) => norm12(pSign - refSign) + 1;
    const doshas = [];

    // 1. Kuja (Mangal) Dosha
    const kHouses = new Set([1, 2, 4, 7, 8, 12]);
    const hL = hFrom(lagna, mars.rashiIdx);
    const hM = hFrom(moon, mars.rashiIdx);
    const kujaActive = kHouses.has(hL) || kHouses.has(hM);
    const kujaOwnExalt = [0, 7, 9].includes(mars.rashiIdx);
    doshas.push({
      id: 'kuja',
      present: kujaActive,
      severity: !kujaActive ? 'clear' : kujaOwnExalt ? 'mild' : 'alert',
      en: 'Kuja (Mangal) Dosha',
      te: 'కుజ (మంగళ) దోషం',
      statusEn: !kujaActive ? 'Not Present' : kujaOwnExalt ? `Mild (Own/Exalted Mars in H${hL})` : `Present (Lagna H${hL}, Moon H${hM})`,
      statusTe: !kujaActive ? 'లేదు' : kujaOwnExalt ? `స్వల్పం (స్వక్షేత్ర/ఉచ్చ కుజుడు — ${hL}వ భావం)` : `సూచన ఉంది (లగ్నం ${hL}వ, చంద్ర ${hM}వ)`,
      descEn: !kujaActive
        ? 'Mars is harmoniously placed away from Kuja Dosha houses.'
        : 'Mars sits in a marriage-sensitive house. Verify balance/cancellations before marriage.',
      descTe: !kujaActive
        ? 'కుజుడు శుభ స్థానంలో ఉన్నాడు; వివాహ పొంతనకు అనుకూలం.'
        : 'కుజుడు వివాహ భావాలలో ఉన్నాడు. వివాహానికి ముందు కుజ సమన్వయం పరిశీలించండి.'
    });

    // 2. Kaal Sarp Dosha (all 7 planets strictly between Rahu & Ketu on one arc)
    const classics = ['sun','moon','mars','mercury','jupiter','venus','saturn'].map((id) => byId[id].sid);
    const rLon = rahu.sid;
    const normArc = (lon) => ((lon - rLon) + 360) % 360;
    const allInFirst = classics.every((lon) => normArc(lon) > 0 && normArc(lon) < 180);
    const allInSecond = classics.every((lon) => normArc(lon) > 180 && normArc(lon) < 360);
    const ksPresent = allInFirst || allInSecond;
    doshas.push({
      id: 'kaalsarp',
      present: ksPresent,
      severity: ksPresent ? 'alert' : 'clear',
      en: 'Kaal Sarp Dosha',
      te: 'కాలసర్ప దోషం',
      statusEn: ksPresent ? 'Indicative Pattern Present' : 'Not Present',
      statusTe: ksPresent ? 'సూచన ఉంది' : 'లేదు',
      descEn: ksPresent
        ? 'All 7 classical planets fall on one side of the Rahu–Ketu axis. Many traditions treat it as strong karma rather than purely negative.'
        : 'Planets are balanced on both sides of the Rahu–Ketu axis.',
      descTe: ksPresent
        ? '7 గ్రహాలు రాహు-కేతువుల మధ్య ఒకే వైపున ఉన్నాయి. పండితులను సంప్రదించి శాంతి చేయించుకోవచ్చు.'
        : 'గ్రహాలు రాహు-కేతువుల అక్షానికి రెండు వైపులా సమతుల్యంగా ఉన్నాయి.'
    });

    // 3. Pitra Dosha (Sun/Moon with Rahu/Ketu, or Saturn/Rahu/Ketu in 9th house)
    const pitraHit = (sun.rashiIdx === rahu.rashiIdx || sun.rashiIdx === ketu.rashiIdx || [rahu.house, ketu.house, sat.house].includes(9));
    doshas.push({
      id: 'pitra',
      present: pitraHit,
      severity: pitraHit ? 'mild' : 'clear',
      en: 'Pitra Dosha',
      te: 'పితృ దోషం',
      statusEn: pitraHit ? 'Mild Ancestral Indicator' : 'Not Present',
      statusTe: pitraHit ? 'స్వల్ప సూచన' : 'లేదు',
      descEn: pitraHit
        ? 'Sun or the 9th house interacts with Rahu/Ketu/Saturn. Honoring ancestors and elders brings harmony.'
        : 'No Pitra Dosha linkage found on Sun or the 9th house.',
      descTe: pitraHit
        ? 'సూర్యుడు లేదా 9వ భావం రాహు/కేతు/శనితో సంబంధం కలిగి ఉంది. పితృదేవతల స్మరణ మంచిది.'
        : 'సూర్యుడు మరియు 9వ భావం నిర్దోషంగా ఉన్నాయి.'
    });

    // 4. Guru Chandal Yoga / Dosha (Jupiter conjunct Rahu or Ketu)
    const gcHit = jup.rashiIdx === rahu.rashiIdx || jup.rashiIdx === ketu.rashiIdx;
    doshas.push({
      id: 'guruchandal',
      present: gcHit,
      severity: gcHit ? 'mild' : 'clear',
      en: 'Guru Chandal Yoga',
      te: 'గురు చండాల యోగం',
      statusEn: gcHit ? `Present (H${jup.house})` : 'Not Present',
      statusTe: gcHit ? `ఉంది (${jup.house}వ భావం)` : 'లేదు',
      descEn: gcHit
        ? 'Jupiter shares a sign with Rahu/Ketu — encourages independent thinking; keep ethics and mentors close.'
        : 'Jupiter is free from Rahu/Ketu conjunction.',
      descTe: gcHit
        ? 'గురువు రాహు లేదా కేతువుతో కలిసి ఉన్నాడు. గురు ఆరాధన, పెద్దల మార్గదర్శకత్వం శ్రేష్ఠం.'
        : 'గురువు రాహు-కేతువుల ప్రభావం నుండి విముక్తంగా ఉన్నాడు.'
    });

    // 5. Kemadruma Yoga / Dosha (empty 2nd & 12th from Moon, excluding Sun/Rahu/Ketu)
    const moonNeighbors = ['mars','mercury','jupiter','venus','saturn'].map((id) => hFrom(moon, byId[id].rashiIdx));
    const hasFlank = moonNeighbors.includes(2) || moonNeighbors.includes(12);
    const kendraSupport = ['mars','mercury','jupiter','venus','saturn'].some((id) => [1,4,7,10].includes(hFrom(moon, byId[id].rashiIdx)));
    const kemPresent = !hasFlank && !kendraSupport;
    doshas.push({
      id: 'kemadruma',
      present: kemPresent,
      severity: kemPresent ? 'mild' : (!hasFlank ? 'mild' : 'clear'),
      en: 'Kemadruma Yoga',
      te: 'కేమద్రుమ యోగం',
      statusEn: hasFlank ? 'Not Present' : kendraSupport ? 'Cancelled (Kendra Support)' : 'Present',
      statusTe: hasFlank ? 'లేదు' : kendraSupport ? 'భంగమైంది (కేంద్ర గ్రహ బలం)' : 'సూచన ఉంది',
      descEn: hasFlank
        ? 'Moon is well-supported by neighboring planets.'
        : kendraSupport
          ? 'No planet flanks Moon directly, but Kendra planets cancel Kemadruma Dosha.'
          : 'Empty houses beside Moon — strengthen mental calm through Monday prayers & community bonds.',
      descTe: hasFlank
        ? 'చంద్రునికి ఇరువైపులా గ్రహ బలం బాగుంది.'
        : 'మనశ్శాంతి కోసం సోమవారం శివారాధన మరియు ధ్యానం మేలు చేస్తాయి.'
    });

    // 6. Live Sade Sati / Shani Transit
    if (sadeSati) {
      doshas.push({
        id: 'sadesati',
        present: sadeSati.active,
        severity: sadeSati.active ? 'mild' : 'clear',
        en: 'Sade Sati / Shani Transit',
        te: 'ఏలినాటి శని (ప్రస్తుత గోచారం)',
        statusEn: sadeSati.en,
        statusTe: sadeSati.te,
        descEn: sadeSati.active
          ? 'Saturn transit invites patience, steady hard work, and compassion — great for lasting maturity.'
          : 'Saturn is transiting favorably away from your Janma Rashi.',
        descTe: sadeSati.active
          ? 'శని గోచారం ఓర్పు, శ్రమ మరియు ధర్మాన్ని పరీక్షిస్తుంది. సేవా కార్యక్రమాలు శుభం ఇస్తాయి.'
          : 'ప్రస్తుతం ఏలినాటి శని ప్రభావం లేదు.'
      });
    }

    return doshas;
  };

  // Complete 27-Nakshatra Deep Profile Library (Ashwini 0 .. Revati 26)
  // Includes: deity, symbol, shakti, purushartha, 4 pada naming syllables (Namaksharalu),
  // strengths, growth areas, ideal careers, best match stars, and wellness focus.
  const NAK_PROFILES = [
    { deity:'Ashwini Kumaras', deityTe:'అశ్విని కుమారులు', sym:'Horse Head', goal:'Dharma', shakti:'Swift healing & quick initiation', syl:['Chu','Che','Cho','La'], str:'Pioneering, fast learner, energetic, helpful healer', watch:'Impatience, rushing decisions, restlessness', car:'Medicine, emergency care, sports, transport, tech startups, entrepreneurship', match:'Bharani, Pushya, Shravana, Magha', health:'Head, knees, sleep rhythm' },
    { deity:'Yama', deityTe:'యమధర్మరాజు', sym:'Yoni / Lotus', goal:'Artha', shakti:'Creative power & carrying responsibility', syl:['Li','Lu','Le','Lo'], str:'Determined, nurturing, disciplined, strong willpower', watch:'Stubbornness, jealousy, over-carrying stress', car:'Finance, hospitality, food/catering, law, arts, HR, leadership', match:'Rohini, Pushya, Revati, Ashwini', health:'Face, throat, reproductive balance' },
    { deity:'Agni', deityTe:'అగ్నిదేవుడు', sym:'Flame / Razor', goal:'Kama', shakti:'Purifying fire & decisive truth', syl:['A','Ee','U','Ea'], str:'Focused, courageous, sharp intellect, protective', watch:'Sharp speech, anger spikes, perfectionism', car:'Cooking/culinary, engineering, defense, surgery, media, design', match:'Rohini, Hasta, Shravana, Uttara Phalguni', health:'Eyes, digestion, acidity/heat' },
    { deity:'Prajapati (Brahma)', deityTe:'బ్రహ్మ / ప్రజాపతి', sym:'Chariot', goal:'Moksha', shakti:'Growth, abundance & creation', syl:['O','Va','Vi','Vu'], str:'Charming, creative, loyal, loves comfort & aesthetics', watch:'Possessiveness, over-indulgence, slow to change', car:'Hospitality, agriculture, fashion, real estate, film, banking, decor', match:'Mrigashira, Hasta, Anuradha, Uttara Ashadha', health:'Throat, neck, sugar/weight balance' },
    { deity:'Soma', deityTe:'సోముడు (చంద్రుడు)', sym:'Deer Head', goal:'Moksha', shakti:'Fulfillment & gentle seeking', syl:['Ve','Vo','Ka','Ki'], str:'Curious, witty, adaptable, artistic & observant', watch:'Overthinking, indecisiveness, easily distracted', car:'Research, writing, travel, interior design, textiles, education, IT', match:'Rohini, Chitra, Dhanishta, Punarvasu', health:'Shoulders, sinuses, nervous calm' },
    { deity:'Rudra', deityTe:'రుద్రుడు', sym:'Teardrop / Diamond', goal:'Kama', shakti:'Effort, transformation & clarity after storm', syl:['Ku','Gha','Ng','Chha'], str:'Deep thinker, resilient, empathetic, analytical', watch:'Emotional swings, blunt words, lingering worries', car:'Technology, data science, psychology, medicine, telecom, investigation', match:'Punarvasu, Swati, Shravana, Shatabhisha', health:'Lungs, chest, hydration & breathwork' },
    { deity:'Aditi', deityTe:'అదితి', sym:'Bow & Quiver', goal:'Artha', shakti:'Renewal, restoration & wealth recovery', syl:['Ke','Ko','Ha','Hi'], str:'Optimistic, forgiving, generous, philosophical', watch:'Over-trusting, scattered focus, delayed follow-through', car:'Teaching, counseling, hospitality, architecture, publishing, aviation', match:'Pushya, Rohini, Hasta, Shravana', health:'Lungs, liver, digestion' },
    { deity:'Brihaspati', deityTe:'బృహస్పతి (గురువు)', sym:'Lotus / Cow Udder', goal:'Dharma', shakti:'Spiritual nourishment & auspicious growth', syl:['Hu','He','Ho','Da'], str:'Wise, trustworthy, disciplined, protective of family', watch:'Over-caution, carrying everyone’s burden', car:'Education, finance, law, management, healthcare, spiritual service, catering', match:'Rohini, Anuradha, Shravana, Revati', health:'Chest, ribs, weight & immunity' },
    { deity:'Nagas (Serpents)', deityTe:'నాగదేవతలు', sym:'Coiled Serpent', goal:'Dharma', shakti:'Intuitive insight & sharp strategy', syl:['Di','Du','De','Do'], str:'Perceptive, diplomatic, mystical, magnetic presence', watch:'Secretiveness, suspicion, emotional intensity', car:'Psychology, strategy, pharmaceuticals, occult studies, negotiation, research', match:'Pushya, Jyeshtha, Revati, Anuradha', health:'Digestion, nervous system, rest' },
    { deity:'Pitrs (Ancestors)', deityTe:'పితృదేవతలు', sym:'Ceremonial Throne', goal:'Artha', shakti:'Legacy, honor & ancestral authority', syl:['Ma','Mi','Mu','Me'], str:'Dignified, family-oriented, generous, natural leader', watch:'Pride, high expectations, resistance to criticism', car:'Administration, politics, heritage business, law, family enterprise, management', match:'Purva Phalguni, Hasta, Shravana, Anuradha', health:'Heart, upper back, blood pressure' },
    { deity:'Bhaga', deityTe:'భగదేవుడు', sym:'Front Legs of Bed', goal:'Kama', shakti:'Joy, romance, creativity & celebration', syl:['Mo','Ta','Ti','Tu'], str:'Warm, social, artistic, loves celebrations & luxury', watch:'Impulsive spending, seeking approval, restlessness', car:'Event management, entertainment, photography, fashion, wedding industry, PR', match:'Magha, Uttara Phalguni, Rohini, Swati', health:'Lower back, reproductive & skin health' },
    { deity:'Aryaman', deityTe:'ఆర్యముడు', sym:'Back Legs of Bed', goal:'Moksha', shakti:'Lasting unions, patronage & prosperity', syl:['Te','To','Pa','Pi'], str:'Dependable, ethical, caring partner, strong organizer', watch:'Over-giving, stubbornness, quiet resentment', car:'Corporate leadership, event planning, HR, NGOs, education, real estate', match:'Rohini, Hasta, Anuradha, Uttara Ashadha', health:'Spine, digestion, stress management' },
    { deity:'Savitar', deityTe:'సవితృ (సూర్యుడు)', sym:'Open Hand', goal:'Moksha', shakti:'Skill, craftsmanship & manifestation', syl:['Pu','Sha','Na','Tha'], str:'Clever, dexterous, humorous, resourceful problem-solver', watch:'Over-analyzing, anxiety, nitpicking', car:'Crafts, culinary arts, IT/software, astrology, commerce, writing, healing', match:'Rohini, Mrigashira, Swati, Shravana', health:'Hands, intestines, nervous tension' },
    { deity:'Vishwakarma', deityTe:'విశ్వకర్మ', sym:'Bright Jewel / Pearl', goal:'Kama', shakti:'Creation of beauty & merit', syl:['Pe','Po','Ra','Ri'], str:'Charismatic, aesthetic genius, bold, visionary', watch:'Ego sensitivity, impatience with mediocrity', car:'Architecture, stage decor, interior design, jewelry, cinema, fashion, engineering', match:'Mrigashira, Swati, Dhanishta, Hasta', health:'Kidneys, lower back, skin glow' },
    { deity:'Vayu', deityTe:'వాయుదేవుడు', sym:'Coral / Young Shoot', goal:'Artha', shakti:'Independence, flow & scattering energy', syl:['Ru','Re','Ro','Ta'], str:'Independent, diplomatic, quick learner, loves freedom', watch:'Restlessness, delayed decisions, people-pleasing', car:'Sales, aviation, trade, travel, media, hospitality, law, consulting', match:'Rohini, Hasta, Anuradha, Shravana', health:'Skin, respiratory system, hydration' },
    { deity:'Indra-Agni', deityTe:'ఇంద్రాగ్నులు', sym:'Triumphal Arch', goal:'Dharma', shakti:'Goal-achievement & fierce focus', syl:['Ti','Tu','Te','To'], str:'Ambitious, focused, persuasive, resilient achiever', watch:'Competitive jealousy, impatience, tunnel vision', car:'Business leadership, law, politics, marketing, research, hospitality ventures', match:'Anuradha, Swati, Punarvasu, Rohini', health:'Hormones, lower abdomen, balance' },
    { deity:'Mitra', deityTe:'మిత్రదేవుడు', sym:'Lotus / Arch', goal:'Dharma', shakti:'Friendship, devotion & alliance building', syl:['Na','Ni','Nu','Ne'], str:'Loyal friend, organized, devoted, calm in crises', watch:'Emotional sensitivity, self-doubt, holding grudges', car:'Diplomacy, event coordination, banking, music, counseling, multinational roles', match:'Rohini, Pushya, Vishakha, Revati', health:'Chest, stomach, emotional calm' },
    { deity:'Indra', deityTe:'ఇంద్రదేవుడు', sym:'Protective Earring', goal:'Artha', shakti:'Protection, seniority & courageous rise', syl:['No','Ya','Yi','Yu'], str:'Protective, strategic, authoritative, deeply observant', watch:'Intensity, secrecy, over-controlling habits', car:'Executive leadership, defense, IT security, surgery, politics, finance', match:'Anuradha, Revati, Ashlesha, Shravana', health:'Lower back, joints, stress relief' },
    { deity:'Nirriti', deityTe:'నిరృతి', sym:'Tied Roots', goal:'Kama', shakti:'Digging to the root truth & renewal', syl:['Ye','Yo','Bha','Bhi'], str:'Deep investigator, truthful, spiritually fearless', watch:'Bluntness, sudden life shifts, skepticism', car:'Research, medicine, philosophy, data, law, agriculture, Ayurveda', match:'Rohini, Uttara Ashadha, Shravana, Revati', health:'Hips, thighs, digestion' },
    { deity:'Apah (Water)', deityTe:'ఆపః (జలదేవత)', sym:'Elephant Tusk / Fan', goal:'Moksha', shakti:'Invigoration & emotional cleansing', syl:['Bhu','Dha','Pha','Dha'], str:'Persuasive, creative, optimistic, graceful speaker', watch:'Over-confidence, reluctance to compromise', car:'Media, hospitality, beverages, diplomacy, arts, tourism, education', match:'Uttara Ashadha, Shravana, Revati, Rohini', health:'Thighs, hips, hydration' },
    { deity:'Vishvedevas', deityTe:'విశ్వేదేవతలు', sym:'Elephant Tusk', goal:'Moksha', shakti:'Unchallengeable victory & righteous standing', syl:['Bhe','Bho','Ja','Ji'], str:'Principled, humble, persistent, deeply trustworthy', watch:'Over-seriousness, slow to forgive', car:'Government, law, academia, social leadership, finance, architecture', match:'Rohini, Shravana, Uttara Phalguni, Revati', health:'Knees, joints, posture' },
    { deity:'Maha Vishnu', deityTe:'శ్రీ మహా విష్ణువు', sym:'Three Footprints / Ear', goal:'Artha', shakti:'Connecting, listening & preserving wisdom', syl:['Ju','Je','Jo','Gha'], str:'Great listener, ethical, studious, family pillar', watch:'Sensitivity to gossip, over-planning', car:'Education, counseling, media, hospitality, temple/event management, IT', match:'Rohini, Hasta, Anuradha, Pushya', health:'Ears, skin, legs & circulation' },
    { deity:'Vasus', deityTe:'అష్టవసువులు', sym:'Drum (Mridangam)', goal:'Dharma', shakti:'Rhythm, wealth & harmonious reputation', syl:['Ga','Gi','Gu','Ge'], str:'Musical, ambitious, resourceful, loyal team player', watch:'Stubborn pride, impatience in love', car:'Music/events, finance, real estate, engineering, sports, surgery', match:'Mrigashira, Chitra, Shravana, Revati', health:'Ankles, circulation, heart rate' },
    { deity:'Varuna', deityTe:'వరుణదేవుడు', sym:'Empty Circle', goal:'Dharma', shakti:'Healing, truth & cosmic insight', syl:['Go','Sa','Si','Su'], str:'Analytical, humanitarian, independent, deep healer', watch:'Detachment, mood dips, stubborn principles', car:'Healthcare, astronomy, technology, aviation, oceanography, charity', match:'Swati, Ardra, Punarvasu, Dhanishta', health:'Calves, ankles, hydration & sleep' },
    { deity:'Aja Ekapada', deityTe:'అజ ఏకపాదుడు', sym:'Two-Faced Man / Sword', goal:'Artha', shakti:'Spiritual fire & elevated vision', syl:['Se','So','Da','Di'], str:'Passionate, idealistic, eloquent, brave thinker', watch:'Extreme views, restlessness, nervous energy', car:'Writing, philosophy, teaching, tech innovation, finance, counseling', match:'Uttara Bhadrapada, Revati, Rohini, Pushya', health:'Feet, liver, sleep cycle' },
    { deity:'Ahir Budhnya', deityTe:'అహిర్బుధ్న్యుడు', sym:'Back Legs of Bed', goal:'Kama', shakti:'Steady rainfall of wisdom & prosperity', syl:['Du','Tha','Jha','Na'], str:'Wise, calm, compassionate, steady builder', watch:'Over-introversion, absorbing others’ stress', car:'Charity, counseling, education, spirituality, research, heritage arts', match:'Revati, Pushya, Anuradha, Rohini', health:'Feet, immunity, restful sleep' },
    { deity:'Pushan', deityTe:'పూషణ్', sym:'Fish / Drum', goal:'Moksha', shakti:'Nourishment, safe journeys & abundance', syl:['De','Do','Cha','Chi'], str:'Gentle, creative, protective, lucky in travel & care', watch:'Over-sensitivity, procrastination, trusting too fast', car:'Hospitality, catering, travel, animal/child care, arts, medicine, finance', match:'Rohini, Pushya, Ashwini, Uttara Bhadrapada', health:'Feet, eyes, immunity' }
  ];

  const GOAL_TE = { Dharma: 'ధర్మం', Artha: 'అర్థం', Kama: 'కామం', Moksha: 'మోక్షం' };
  const NAK_TE_EXT = [
    { sym:'అశ్వ శిరస్సు', shakti:'త్వరిత స్వస్థత & కొత్త ఆరంభం', str:'చురుకైన, వేగంగా నేర్చుకునే, సహాయపడే స్వభావం', watch:'తొందరపాటు, అసహనం', car:'వైద్యం, క్రీడలు, రవాణా, స్టార్టప్స్, వ్యాపారం', match:'భరణి, పుష్యమి, శ్రవణం, మఘ', health:'తల, మోకాళ్లు, నిద్ర' },
    { sym:'పద్మం / యోని', shakti:'సృజనాత్మక శక్తి & బాధ్యత', str:'పట్టుదల, పోషణ గుణం, క్రమశిక్షణ', watch:'మొండితనం, అధిక ఒత్తిడి', car:'ఆర్థికం, క్యాటరింగ్, చట్టం, కళలు, నాయకత్వం', match:'రోహిణి, పుష్యమి, రేవతి, అశ్విని', health:'ముఖం, గొంతు' },
    { sym:'అగ్నిజ్వాల', shakti:'శుద్ధి చేసే తేజస్సు & నిజాయితీ', str:'ఏకాగ్రత, ధైర్యం, రక్షించే గుణం', watch:'కటువైన మాటలు, కోపం', car:'వంటకాల రంగం, ఇంజనీరింగ్, రక్షణ, డిజైన్', match:'రోహిణి, హస్త, శ్రవణం, ఉత్తర', health:'కళ్ళు, జీర్ణక్రియ' },
    { sym:'రథం', shakti:'అభివృద్ధి & ఐశ్వర్య సృష్టి', str:'ఆకర్షణ, సృజనాత్మకత, విశ్వాసం', watch:'అతి ప్రేమ, మార్పుకు నెమ్మది', car:'హాస్పిటాలిటీ, వ్యవసాయం, ఫ్యాషన్, రియల్ ఎస్టేట్', match:'మృగశిర, హస్త, అనురాధ, ఉత్తరాషాఢ', health:'గొంతు, మెడ, చక్కెర నియంత్రణ' },
    { sym:'హరిణ శిరస్సు', shakti:'అన్వేషణ & మృదుత్వం', str:'జిజ్ఞాస, హాస్యచతురత, కళాత్మకత', watch:'అతి ఆలోచన, నిర్ణయాల్లో సందేహం', car:'పరిశోధన, రచన, ప్రయాణాలు, డిజైన్, ఐటి', match:'రోహిణి, చిత్త, ధనిష్ఠ, పునర్వసు', health:'భుజాలు, సైనస్, నరాల ప్రశాంతత' },
    { sym:'వజ్రం / కన్నీటి బొట్టు', shakti:'ప్రయత్నం & పరివర్తన', str:'లోతైన ఆలోచన, ధైర్యం, సానుభూతి', watch:'భావోద్వేగాలు, సూటిగా మాట్లాడటం', car:'టెక్నాలజీ, డేటా, వైద్యం, మనస్తత్వశాస్త్రం', match:'పునర్వసు, స్వాతి, శ్రవణం, శతభిషం', health:'ఊపిరితిత్తులు, నీటి శాతం' },
    { sym:'విల్లు & బాణాలు', shakti:'పునరుద్ధరణ & శుభ అభివృద్ధి', str:'ఆశావాదం, క్షమాగుణం, ఉదారత', watch:'అతి నమ్మకం, ఏకాగ్రత లోపం', car:'విద్య, సలహాలు, హాస్పిటాలిటీ, నిర్మాణం', match:'పుష్యమి, రోహిణి, హస్త, శ్రవణం', health:'ఊపిరితిత్తులు, కాలేయం, జీర్ణక్రియ' },
    { sym:'పద్మం', shakti:'ఆధ్యాత్మిక పోషణ & శుభ వృద్ధి', str:'జ్ఞానం, నమ్మకం, కుటుంబ రక్షణ', watch:'అతి జాగ్రత్త, అందరి బాధ్యత తీసుకోవడం', car:'విద్య, ఆర్థికం, చట్టం, క్యాటరింగ్, నిర్వహణ', match:'రోహిణి, అనురాధ, శ్రవణం, రేవతి', health:'ఛాతీ, బరువు, రోగనిరోధక శక్తి' },
    { sym:'సర్పం', shakti:'అంతర్దృష్టి & వ్యూహచతురత', str:'సున్నితమైన అవగాహన, దౌత్యం, ఆకర్షణ', watch:'రహస్య స్వభావం, అనుమానం', car:'మనస్తత్వశాస్త్రం, ఫార్మా, పరిశోధన, వ్యూహం', match:'పుష్యమి, జ్యేష్ఠ, రేవతి, అనురాధ', health:'జీర్ణక్రియ, విశ్రాంతి' },
    { sym:'సింహాసనం', shakti:'వారసత్వం, గౌరవం & అధికారం', str:'గౌరవం, కుటుంబ ప్రేమ, నాయకత్వం', watch:'అహంకారం, విమర్శల పట్ల అసహనం', car:'పరిపాలన, వారసత్వ వ్యాపారం, చట్టం, నిర్వహణ', match:'పుబ్బ, హస్త, శ్రవణం, అనురాధ', health:'గుండె, వీపు, రక్తపోటు' },
    { sym:'మంచం ముందు భాగం', shakti:'ఆనందం, సృజనాత్మకత & వేడుకలు', str:'స్నేహపూర్వకత, కళాత్మకత, వేడుకల ప్రేమ', watch:'అనవసర ఖర్చులు, తొందరపాటు', car:'ఈవెంట్ మేనేజ్‌మెంట్, ఫోటోగ్రఫీ, ఫ్యాషన్, వినోదం', match:'మఘ, ఉత్తర, రోహిణి, స్వాతి', health:'నడుము, చర్మ ఆరోగ్యం' },
    { sym:'మంచం వెనుక భాగం', shakti:'స్థిరమైన బంధం & సౌభాగ్యం', str:'నమ్మకం, నీతి, మంచి నిర్వహణ', watch:'అతి త్యాగం, మొండితనం', car:'కార్పొరేట్ నాయకత్వం, ఈవెంట్ ప్లానింగ్, విద్య', match:'రోహిణి, హస్త, అనురాధ, ఉత్తరాషాఢ', health:'వెన్నెముక, జీర్ణక్రియ' },
    { sym:'తెరిచిన హస్తం', shakti:'నైపుణ్యం, కళ & కార్యసిద్ధి', str:'చాతుర్యం, హాస్యం, సమస్యల పరిష్కారం', watch:'అతి విశ్లేషణ, ఆందోళన', car:'కళలు, వంటకాలు, ఐటి, జ్యోతిష్యం, వ్యాపారం', match:'రోహిణి, మృగశిర, స్వాతి, శ్రవణం', health:'చేతులు, జీర్ణక్రియ' },
    { sym:'ముత్యం / రత్నం', shakti:'సౌందర్య సృష్టి & కీర్తి', str:'ఆకర్షణ, కళా దృష్టి, ధైర్యం', watch:'అహంకార సున్నితత్వం, అసహనం', car:'ఆర్కిటెక్చర్, స్టేజ్ డెకరేషన్, జ్యువెలరీ, సినిమా', match:'మృగశిర, స్వాతి, ధనిష్ఠ, హస్త', health:'మూత్రపిండాలు, నడుము, చర్మం' },
    { sym:'పగడం / మొలక', shakti:'స్వేచ్ఛ, ప్రవాహం & సమతుల్యత', str:'స్వతంత్రత, దౌత్యం, వేగంగా నేర్చుకోవడం', watch:'నిలకడ లోపం, ఆలస్య నిర్ణయాలు', car:'వ్యాపారం, విమానయానం, ప్రయాణాలు, మీడియా', match:'రోహిణి, హస్త, అనురాధ, శ్రవణం', health:'చర్మం, శ్వాసకోశం, నీరు' },
    { sym:'తోరణం', shakti:'లక్ష్య సాధన & పట్టుదల', str:'ఆశయం, ఏకాగ్రత, ధృడమైన ప్రయత్నం', watch:'పోటీ భావన, అసహనం', car:'వ్యాపార నాయకత్వం, చట్టం, మార్కెటింగ్, పరిశోధన', match:'అనురాధ, స్వాతి, పునర్వసు, రోహిణి', health:'హార్మోన్లు, సమతుల్యత' },
    { sym:'పద్మం / తోరణం', shakti:'స్నేహం, భక్తి & బంధాల బలం', str:'విశ్వాసనీయత, క్రమశిక్షణ, ప్రశాంతత', watch:'భావోద్వేగ సున్నితత్వం, సంకోచం', car:'ఈవెంట్ సమన్వయం, బ్యాంకింగ్, సంగీతం, దౌత్యం', match:'రోహిణి, పుష్యమి, విశాఖ, రేవతి', health:'ఛాతీ, కడుపు, మనశ్శాంతి' },
    { sym:'కుండలం', shakti:'రక్షణ, పెద్దరికం & ధైర్యం', str:'వ్యూహచతురత, అధికారం, లోతైన పరిశీలన', watch:'తీవ్రత, రహస్య స్వభావం', car:'నాయకత్వం, రక్షణ, సైబర్ సెక్యూరిటీ, ఆర్థికం', match:'అనురాధ, రేవతి, ఆశ్లేష, శ్రవణం', health:'నడుము, కీళ్లు, ఒత్తిడి నియంత్రణ' },
    { sym:'మూలాలు', shakti:'సత్య అన్వేషణ & పునరుజ్జీవనం', str:'నిజాయితీ, లోతైన ఆలోచన, ధైర్యం', watch:'సూటిగా మాట్లాడటం, అనుమానం', car:'పరిశోధన, వైద్యం, తత్వశాస్త్రం, ఆయుర్వేదం', match:'రోహిణి, ఉత్తరాషాఢ, శ్రవణం, రేవతి', health:'తుంటి, తొడలు, జీర్ణక్రియ' },
    { sym:'విసనకర్ర / దంతం', shakti:'ఉత్సాహం & భావోద్వేగ శుద్ధి', str:'సృజనాత్మకత, ఆశావాదం, మధుర వాక్చాతుర్యం', watch:'అతి ఆత్మవిశ్వాసం, రాజీ పడకపోవడం', car:'మీడియా, హాస్పిటాలిటీ, పర్యాటకం, కళలు', match:'ఉత్తరాషాఢ, శ్రవణం, రేవతి, రోహిణి', health:'తొడలు, తుంటి, నీరు' },
    { sym:'ఏనుగు దంతం', shakti:'అజేయ విజయం & ధర్మ నిష్ఠ', str:'నిబద్ధత, వినయం, పట్టుదల, నమ్మకం', watch:'అతి గంభీరత, ఆలస్య క్షమ', car:'ప్రభుత్వం, చట్టం, విద్య, ఆర్థికం, ఆర్కిటెక్చర్', match:'రోహిణి, శ్రవణం, ఉత్తర, రేవతి', health:'మోకాళ్లు, కీళ్లు' },
    { sym:'మూడు అడుగులు / చెవి', shakti:'శ్రవణం, జ్ఞాన సంరక్షణ & అనుసంధానం', str:'మంచి శ్రోత, నైతికత, కుటుంబ స్తంభం', watch:'ఇతరుల మాటలకు సున్నితత్వం', car:'విద్య, సలహాలు, మీడియా, హాస్పిటాలిటీ, ఐటి', match:'రోహిణి, హస్త, అనురాధ, పుష్యమి', health:'చెవులు, చర్మం, కాళ్లు' },
    { sym:'మృదంగం', shakti:'సంగీతం, ఐశ్వర్యం & కీర్తి', str:'కళాభిరుచి, ఆశయం, నమ్మకమైన సహకారి', watch:'మొండి గర్వం, అసహనం', car:'సంగీతం/ఈవెంట్లు, ఆర్థికం, ఇంజనీరింగ్, క్రీడలు', match:'మృగశిర, చిత్త, శ్రవణం, రేవతి', health:'చీలమండలు, రక్తప్రసరణ' },
    { sym:'శూన్య వృత్తం', shakti:'స్వస్థత, సత్యం & విశ్వ జ్ఞానం', str:'విశ్లేషణ, సేవాభావం, స్వతంత్ర ఆలోచన', watch:'విరక్తి, మానసిక హెచ్చుతగ్గులు', car:'వైద్యం, టెక్నాలజీ, ఖగోళశాస్త్రం, సేవ', match:'స్వాతి, ఆర్ద్ర, పునర్వసు, ధనిష్ఠ', health:'పిక్కలు, చీలమండలు, నిద్ర' },
    { sym:'ఖడ్గం / ద్వంద్వ ముఖం', shakti:'ఆధ్యాత్మిక తేజస్సు & ఉన్నత దృష్టి', str:'ఆదర్శవాదం, వాక్చాతుర్యం, ధైర్యం', watch:'తీవ్ర అభిప్రాయాలు, అస్థిరత', car:'రచన, తత్వం, విద్య, టెక్నాలజీ, ఆర్థికం', match:'ఉత్తరాభాద్ర, రేవతి, రోహిణి, పుష్యమి', health:'పాదాలు, కాలేయం, నిద్ర' },
    { sym:'మంచం వెనుక భాగం', shakti:'జ్ఞాన & ఐశ్వర్య ప్రవాహం', str:'ప్రశాంతత, దయ, స్థిరమైన పురోగతి', watch:'అతి అంతర్ముఖత, ఒత్తిడిని పెంచుకోవడం', car:'సేవ, కౌన్సెలింగ్, విద్య, ఆధ్యాత్మికత, కళలు', match:'రేవతి, పుష్యమి, అనురాధ, రోహిణి', health:'పాదాలు, రోగనిరోధక శక్తి, నిద్ర' },
    { sym:'మత్స్యం / మృదంగం', shakti:'పోషణ, శుభ ప్రయాణాలు & సమృద్ధి', str:'మృదుత్వం, సృజనాత్మకత, దయ, ప్రయాణ శుభం', watch:'అతి సున్నితత్వం, ఆలస్యం', car:'హాస్పిటాలిటీ, క్యాటరింగ్, ప్రయాణాలు, కళలు', match:'రోహిణి, పుష్యమి, అశ్విని, ఉత్తరాభాద్ర', health:'పాదాలు, కళ్ళు, రోగనిరోధక శక్తి' }
  ];
  const NAK_SYL_TE = [
    ['చు','చే','చో','లా'], ['లి','లు','లే','లో'], ['ఆ','ఈ','ఊ','ఏ'],
    ['ఓ','వా','వి','వు'], ['వే','వో','కా','కి'], ['కు','ఘ','ఙ','ఛ'],
    ['కే','కో','హా','హి'], ['హు','హే','హో','డా'], ['డి','డు','డే','డో'],
    ['మా','మి','ము','మే'], ['మో','టా','టి','టు'], ['టే','టో','పా','పి'],
    ['పూ','ష','ణ','ఠ'], ['పే','పో','రా','రి'], ['రు','రే','రో','తా'],
    ['తీ','తు','తే','తో'], ['నా','ని','ను','నే'], ['నో','యా','యి','యు'],
    ['యే','యో','భా','భి'], ['భు','ధా','ఫా','ఢ'], ['భే','భో','జా','జి'],
    ['జు','జే','జో','ఘ'], ['గా','గి','గు','గే'], ['గో','సా','సి','సు'],
    ['సే','సో','దా','ది'], ['దు','థ','ఝ','ఞ'], ['దే','దో','చా','చి']
  ];
  const getNakProfile = (ni) => {
    const idx = ((ni % 27) + 27) % 27;
    const base = NAK_PROFILES[idx] || NAK_PROFILES[0];
    const te = NAK_TE_EXT[idx] || NAK_TE_EXT[0];
    const sylTe = NAK_SYL_TE[idx] || NAK_SYL_TE[0];
    return { ...base, sylTe, goalTe: GOAL_TE[base.goal] || base.goal, symTe: te.sym, shaktiTe: te.shakti, strTe: te.str, watchTe: te.watch, carTe: te.car, matchTe: te.match, healthTe: te.health };
  };

  // Generate Elaborate Personalized Life Horoscope (8 Detailed Areas + Nakshatra Blueprint)
  const generatePredictions = (chart, vim, yogas, sadeSati, lang, savArr = null) => {
    if (!chart || !chart.bodies) return [];
    const byId = Object.fromEntries(chart.bodies.map((b) => [b.id, b]));
    const lagnaSign = byId.lagna.rashiIdx;
    const moonSign = byId.moon.rashiIdx;
    const moonNakIdx = byId.moon.ni;
    const moonPada = byId.moon.pada;
    const np = getNakProfile(moonNakIdx);
    const lagnaLord = SIGN_LORD_ID[lagnaSign];
    const h2Sign = norm12(lagnaSign + 1);
    const h5Lord = SIGN_LORD_ID[norm12(lagnaSign + 4)];
    const h7Lord = SIGN_LORD_ID[norm12(lagnaSign + 6)];
    const h9Lord = SIGN_LORD_ID[norm12(lagnaSign + 8)];
    const h10Lord = SIGN_LORD_ID[norm12(lagnaSign + 9)];
    const h11Sign = norm12(lagnaSign + 10);
    const elLagna = ELEMENT_TRAIT[SIGN_ELEMENT[lagnaSign]];
    const elMoon = ELEMENT_TRAIT[SIGN_ELEMENT[moonSign]];
    const vDig = getDignity('venus', byId.venus.rashiIdx);
    const jDig = getDignity('jupiter', byId.jupiter.rashiIdx);
    const mDig = getDignity('mercury', byId.mercury.rashiIdx);
    const l10Dig = getDignity(h10Lord, byId[h10Lord].rashiIdx);
    const runMaha = vim?.currentMaha;
    const runAntar = vim?.currentAntar;
    const mProf = runMaha ? PLANET_PROFILE[runMaha.id] : null;
    const aProf = runAntar ? PLANET_PROFILE[runAntar.id] : null;
    const hasYoga = (id) => yogas.some((y) => y.id === id);
    const sav2 = savArr ? savArr[h2Sign] : null;
    const sav11 = savArr ? savArr[h11Sign] : null;

    const sylStr = np.syl.map((s, i) => i + 1 === moonPada ? `<strong>${s}</strong> (P${i + 1})` : `${s} (P${i + 1})`).join(', ');
    const sylStrTe = np.sylTe.map((s, i) => i + 1 === moonPada ? `<strong>${s}</strong> (పా${i + 1})` : `${s} (పా${i + 1})`).join(', ');

    return [
      {
        id: 'personality',
        icon: '✧',
        titleEn: `Personality & ${byId.moon.nakEn} Blueprint`,
        titleTe: `వ్యక్తిత్వం & ${byId.moon.nakTe} నక్షత్ర స్వభావం`,
        en: `Born under <strong>${byId.lagna.rashiEn} Lagna</strong> and <strong>${byId.moon.rashiEn} Moon (${byId.moon.nakEn}, Pada ${moonPada})</strong>, your outer nature is ${elLagna.en} while your inner heart is ${elMoon.en}. Guided by deity <strong>${np.deity}</strong> (symbol: ${np.sym}, goal: ${np.goal}), your special gift is <em>${np.shakti.toLowerCase()}</em>.<br><strong>Strengths:</strong> ${np.str}.<br><strong>Watch out for:</strong> ${np.watch}.<br><strong>Naming syllables (Namaksharalu):</strong> ${sylStr}.`,
        te: `<strong>${byId.lagna.rashiTe} లగ్నం</strong> మరియు <strong>${byId.moon.rashiTe} రాశి (${byId.moon.nakTe}, పాదం ${moonPada})</strong> వల్ల మీ బాహ్య స్వభావం ${elLagna.te}, అంతరంగం ${elMoon.te} గా ఉంటుంది. అధిపతి దేవత <strong>${np.deityTe}</strong> (${np.symTe}, పురుషార్థం: ${np.goalTe}).<br><strong>బలాలు:</strong> ${np.strTe}.<br><strong>జాగ్రత్తలు:</strong> ${np.watchTe}.<br><strong>నామ అక్షరాలు:</strong> ${sylStrTe}.`
      },
      {
        id: 'career',
        icon: '◈',
        titleEn: 'Career, Talent & Ideal Paths',
        titleTe: 'ఉద్యోగం, ప్రతిభ & అనుకూల రంగాలు',
        en: `Your 10th house (career) lord <strong>${byId[h10Lord].en}</strong> is placed in House ${byId[h10Lord].house}${l10Dig.key !== 'neutral' ? ` (${l10Dig.en})` : ''}. ${
          hasYoga('budhaditya') || hasYoga('mercury-pmp') ? 'Strong Mercury sharpens communication, negotiation, and business acumen. ' : ''
        }${
          hasYoga('sasa') || byId.saturn.house === 10 ? 'Saturn supports lasting authority and structured organizations. ' : ''
        }${
          hasYoga('gajakesari') || hasYoga('jupiter-pmp') ? 'Jupiter brings recognition, advisory roles, and ethical respect. ' : ''
        }<br><strong>Best-suited fields for ${byId.moon.nakEn}:</strong> ${np.car}.`,
        te: `మీ 10వ భావాధిపతి <strong>${byId[h10Lord].te}</strong> ${byId[h10Lord].house}వ భావంలో ఉన్నాడు${l10Dig.key !== 'neutral' ? ` (${l10Dig.te})` : ''}. ${
          hasYoga('budhaditya') ? 'బుధాదిత్య యోగం వాక్చాతుర్యం & వ్యాపార దక్షతను ఇస్తుంది. ' : ''
        }${
          hasYoga('gajakesari') ? 'గజకేసరి యోగం గౌరవం & పురోగతిని పెంచుతుంది. ' : ''
        }<br><strong>అనుకూల రంగాలు:</strong> ${np.carTe}.`
      },
      {
        id: 'wealth',
        icon: '❖',
        titleEn: 'Wealth, Savings & Financial Flow',
        titleTe: 'ధనం, పొదుపు & ఆర్థిక స్థితి',
        en: `Jupiter (natural wealth karaka) sits in <strong>${byId.jupiter.rashiEn}</strong> (House ${byId.jupiter.house}${jDig.key !== 'neutral' ? `, ${jDig.en}` : ''}). ${
          sav2 !== null && sav11 !== null
            ? `In Sarvashtakavarga, your 2nd house (savings) holds <strong>${sav2} bindus</strong> and your 11th house (gains) holds <strong>${sav11} bindus</strong> — ${sav11 >= 28 ? 'a strong indicator for rewarding income streams & networking gains!' : 'steady budgeting and smart long-term investments build wealth securely.'}`
            : 'Steady budgeting and long-term planning strengthen financial resilience.'
        }`,
        te: `ధనకారకుడు గురువు <strong>${byId.jupiter.rashiTe}</strong> లో (${byId.jupiter.house}వ భావం${jDig.key !== 'neutral' ? `, ${jDig.te}` : ''}) ఉన్నాడు. ${
          sav2 !== null && sav11 !== null
            ? `సర్వాష్టకవర్గంలో మీ 2వ భావానికి (పొదుపు) <strong>${sav2} బిందువులు</strong>, 11వ భావానికి (లాభం) <strong>${sav11} బిందువులు</strong> ఉన్నాయి — ${sav11 >= 28 ? 'ఇది మంచి ఆదాయ & లాభ సూచిక!' : 'పొదుపు & దీర్ఘకాల ప్రణాళికతో ఆర్థిక స్థిరత్వం పెరుగుతుంది.'}`
            : 'క్రమశిక్షణతో ఆర్థిక స్థిరత్వం పెరుగుతుంది.'
        }`
      },
      {
        id: 'marriage',
        icon: '♡',
        titleEn: 'Marriage, Love & Ideal Match Stars',
        titleTe: 'వివాహం, దాంపత్యం & అనుకూల నక్షత్రాలు',
        en: `Your 7th house lord <strong>${byId[h7Lord].en}</strong> sits in House ${byId[h7Lord].house}, and Venus (love karaka) is in <strong>${byId.venus.rashiEn}</strong> (House ${byId.venus.house}${vDig.key !== 'neutral' ? `, ${vDig.en}` : ''}). ${
          vDig.key === 'exalt' || vDig.key === 'own' ? 'Strong Venus blesses warmth, devotion, and memorable celebrations.' : 'Open communication, empathy, and elders’ blessings deepen lifelong harmony.'
        }<br><strong>Traditionally compatible stars:</strong> ${np.match}.`,
        te: `మీ 7వ భావాధిపతి <strong>${byId[h7Lord].te}</strong> ${byId[h7Lord].house}వ భావంలో, శుక్రుడు <strong>${byId.venus.rashiTe}</strong> లో ఉన్నాడు. ${
          vDig.key === 'exalt' || vDig.key === 'own' ? 'బలమైన శుక్రుడు మధుర దాంపత్యం & శుభకార్యాలను అనుగ్రహిస్తాడు.' : 'పరస్పర గౌరవం & అవగాహనతో కుటుంబ ఆనందం పెరుగుతుంది.'
        }<br><strong>సాంప్రదాయ అనుకూల నక్షత్రాలు:</strong> ${np.matchTe}.`
      },
      {
        id: 'education',
        icon: '✎',
        titleEn: 'Education, Intellect & Learning',
        titleTe: 'విద్య, మేధస్సు & నైపుణ్యాలు',
        en: `5th house lord <strong>${byId[h5Lord].en}</strong> sits in House ${byId[h5Lord].house}, while Mercury is in <strong>${byId.mercury.rashiEn}</strong> (House ${byId.mercury.house}${mDig.key !== 'neutral' ? `, ${mDig.en}` : ''}). ${
          byId.mercury.isCombust ? 'Since Mercury is close to the Sun, writing down notes and revising calmly helps turn quick thoughts into mastery.' : 'You absorb concepts well and benefit from structured mentorship and practical skill-building.'
        }`,
        te: `5వ భావాధిపతి <strong>${byId[h5Lord].te}</strong> ${byId[h5Lord].house}వ భావంలో, బుధుడు <strong>${byId.mercury.rashiTe}</strong> లో ఉన్నాడు. క్రమబద్ధమైన అభ్యాసం, గురువుల మార్గదర్శకత్వం వల్ల మంచి విజయాలు సాధిస్తారు.`
      },
      {
        id: 'health',
        icon: '❋',
        titleEn: 'Health & Wellness Focus',
        titleTe: 'ఆరోగ్యం & జాగ్రత్తలు',
        en: `Lagna lord <strong>${byId[lagnaLord].en}</strong> sits in House ${byId[lagnaLord].house}. Traditional texts advise gentle care toward: <strong>${np.health}</strong>. ${
          sadeSati?.active ? 'During the active Saturn transit, prioritize rest, regular checkups, and stress-free routines.' : 'Consistent sleep, fresh home-cooked sattvic food, and daily walking keep vitality strong.'
        }`,
        te: `లగ్నాధిపతి <strong>${byId[lagnaLord].te}</strong> ${byId[lagnaLord].house}వ భావంలో ఉన్నాడు. ప్రత్యేక శ్రద్ధ తీసుకోవాల్సిన అంశం: <strong>${np.healthTe}</strong>. ${
          sadeSati?.active ? 'ప్రస్తుత శని గోచారంలో విశ్రాంతి & ఒత్తిడి నియంత్రణ అవసరం.' : 'సమయానికి నిద్ర, పౌష్టికాహారం, నడక మంచి ఆరోగ్యాన్ని కాపాడతాయి.'
        }`
      },
      {
        id: 'spiritual',
        icon: 'ॐ',
        titleEn: 'Spiritual Path & Life Dharma',
        titleTe: 'ఆధ్యాత్మికత & ధర్మ మార్గం',
        en: `9th house (dharma & fortune) lord <strong>${byId[h9Lord].en}</strong> occupies House ${byId[h9Lord].house}. With Janma Nakshatra goal <strong>${np.goal}</strong> and deity <strong>${np.deity}</strong>, honoring elders, staying truthful, and offering gratitude (Annadanam / charity) steadily unlock inner peace and auspicious luck.`,
        te: `9వ భావాధిపతి (భాగ్యం) <strong>${byId[h9Lord].te}</strong> ${byId[h9Lord].house}వ భావంలో ఉన్నాడు. పురుషార్థం <strong>${np.goalTe}</strong> మరియు అధిపతి <strong>${np.deityTe}</strong> ఆరాధన, పెద్దల ఆశీస్సులు మరియు అన్నదానం మీకు శుభం & మనశ్శాంతిని ఇస్తాయి.`
      },
      ...(mProf ? [{
        id: 'dasha',
        icon: '☉',
        titleEn: `Current Period: ${runMaha.en} Mahadasha${runAntar ? ` · ${runAntar.en} Antardasha` : ''}`,
        titleTe: `ప్రస్తుత దశ: ${runMaha.te}${runAntar ? ` – ${runAntar.te} అంతర్దశ` : ''}`,
        en: `<strong>Main Theme (${runMaha.en}):</strong> ${mProf.dashaEn}${aProf ? `<br><strong>Sub-Period Focus (${runAntar.en}):</strong> ${aProf.dashaEn}` : ''}<br><strong>Active Mantra:</strong> <em>${mProf.mantra}</em> · Best day: <strong>${mProf.dayEn}</strong>.`,
        te: `<strong>ప్రధాన దశ (${runMaha.te}):</strong> ${mProf.dashaTe}${aProf ? `<br><strong>అంతర్దశ (${runAntar.te}):</strong> ${aProf.dashaTe}` : ''}<br><strong>శుభ మంత్రం:</strong> <em>${mProf.mantraTe}</em> · శుభ దినం: <strong>${mProf.dayTe}</strong>.`
      }] : [])
    ];
  };

  // Suggest Traditional, Positive South Indian Pariharams tied to detected doshas & running dasha
  const suggestPariharams = (doshas, chart, vim) => {
    const byId = Object.fromEntries((chart?.bodies || []).map((b) => [b.id, b]));
    const lagnaLord = byId.lagna ? SIGN_LORD_ID[byId.lagna.rashiIdx] : 'jupiter';
    const dashaLord = vim?.currentMaha?.id || lagnaLord;
    const p = PLANET_PROFILE[dashaLord] || PLANET_PROFILE.jupiter;
    const lProf = PLANET_PROFILE[lagnaLord] || PLANET_PROFILE.jupiter;
    const list = [];
    const hasD = (id) => doshas.some((d) => d.id === id && d.present);

    // Core Lagna / Dasha remedy
    list.push({
      id: 'dasha-rem',
      titleEn: `Running ${vim?.currentMaha?.en || 'Dasha'} Shanti`,
      titleTe: `${vim?.currentMaha?.te || 'దశ'} శాంతి పరిహారం`,
      en: `Pray to ${p.deityEn} on ${p.dayEn}s. Chant "${p.mantra}" (108 times) or listen to ${p.stotram}.`,
      te: `${p.dayTe} నాడు ${p.deityTe} ను ఆరాధించండి. "${p.mantraTe}" మంత్రాన్ని జపించండి లేదా ${p.stotramTe} పారాయణం చేయండి.`
    });

    if (hasD('kuja')) {
      list.push({
        id: 'kuja-rem',
        titleEn: 'Kuja Dosha Pariharam',
        titleTe: 'కుజ దోష పరిహారం',
        en: 'Visit Lord Subrahmanya or Hanuman temple on Tuesdays, recite Hanuman Chalisa, and donate red lentils (kandi/masoor) or jaggery to the needy.',
        te: 'మంగళవారం సుబ్రహ్మణ్య స్వామి / హనుమాన్ ఆలయాన్ని దర్శించండి. హనుమాన్ చాలీసా పారాయణం మరియు బెల్లం/పప్పు దానం మంచిది.'
      });
    }
    if (hasD('sadesati')) {
      list.push({
        id: 'shani-rem',
        titleEn: 'Sade Sati / Shani Shanti',
        titleTe: 'ఏలినాటి శని శాంతి',
        en: 'On Saturdays, light a sesame (til) oil lamp near a Navagraha or Lord Venkateswara shrine, chant Govinda Namalu, and serve food/footwear to workers or elders.',
        te: 'శనివారం నువ్వుల నూనె దీపం వెలిగించండి, శ్రీ వేంకటేశ్వర గోవింద నామాలు పఠించండి మరియు పేదలకు/పెద్దలకు అన్నదానం చేయండి.'
      });
    }
    if (hasD('kaalsarp') || hasD('guruchandal')) {
      list.push({
        id: 'rahu-rem',
        titleEn: 'Rahu–Ketu & Guru Balance',
        titleTe: 'రాహు-కేతు & గురు శాంతి',
        en: 'Worship Lord Shiva (Abhishekam) or Goddess Durga, and on Thursdays seek elders’ blessings and offer yellow sweets/chana dal.',
        te: 'శివాభిషేకం లేదా దుర్గాదేవి ఆరాధన చేయండి. గురువారం పెద్దల ఆశీస్సులు తీసుకుని శనగపప్పు/పసుపు వస్తువులు దానం చేయండి.'
      });
    }
    if (hasD('pitra')) {
      list.push({
        id: 'pitra-rem',
        titleEn: 'Ancestral (Pitra) Gratitude',
        titleTe: 'పితృ శాంతి & కృతజ్ఞత',
        en: 'Offer water to the rising Sun (Surya Arghyam), honor parents/elders, and offer food (Annadanam) or feed cows/birds on Amavasya.',
        te: 'సూర్యోదయ సమయాన సూర్య అర్ఘ్యం సమర్పించండి. అమావాస్య నాడు పెద్దలను స్మరించి అన్నదానం లేదా గోసేవ చేయండి.'
      });
    }
    if (hasD('kemadruma')) {
      list.push({
        id: 'moon-rem',
        titleEn: 'Chandra (Mind Peace) Remedy',
        titleTe: 'చంద్ర శాంతి (మనశ్శాంతి)',
        en: 'Chant "Om Namah Shivaya" on Mondays, spend quiet time near water or nature, and donate milk/rice when possible.',
        te: 'సోమవారం "ఓం నమః శివాయ" జపించండి మరియు పాలు లేదా బియ్యం దానం చేయడం శుభం.'
      });
    }

    return {
      auspicious: {
        dayEn: lProf.dayEn, dayTe: lProf.dayTe,
        colorEn: lProf.colorEn, colorTe: lProf.colorTe,
        deityEn: lProf.deityEn, deityTe: lProf.deityTe,
        stotram: lProf.stotram,
        stotramTe: lProf.stotramTe,
        dashaMantra: p.mantra,
        dashaMantraTe: p.mantraTe
      },
      items: list
    };
  };

  // Classical Parashari Bhinnashtakavarga benefic houses (SAV grand total = EXACTLY 337 Bindus)
  const BAV_RULES = {
    sun:     { sun:[1,2,4,7,8,9,10,11], moon:[3,6,10,11], mars:[1,2,4,7,8,9,10,11], mercury:[3,5,6,9,10,11,12], jupiter:[5,6,9,11], venus:[6,7,12], saturn:[1,2,4,7,8,9,10,11], lagna:[3,4,6,10,11,12] },
    moon:    { sun:[3,6,7,8,10,11], moon:[1,3,6,7,10,11], mars:[2,3,5,6,9,10,11], mercury:[1,3,4,5,7,8,10,11], jupiter:[1,4,7,8,10,11,12], venus:[3,4,5,7,9,10,11], saturn:[3,5,6,11], lagna:[3,6,10,11] },
    mars:    { sun:[3,5,6,10,11], moon:[3,6,11], mars:[1,2,4,7,8,10,11], mercury:[3,5,6,11], jupiter:[6,10,11,12], venus:[6,8,11,12], saturn:[1,4,7,8,9,10,11], lagna:[1,3,6,10,11] },
    mercury: { sun:[5,6,9,11,12], moon:[2,4,6,8,10,11], mars:[1,2,4,7,8,9,10,11], mercury:[1,3,5,6,9,10,11,12], jupiter:[6,8,11,12], venus:[1,2,3,4,5,8,9,11], saturn:[1,2,4,7,8,9,10,11], lagna:[1,2,4,6,8,10,11] },
    jupiter: { sun:[1,2,3,4,7,8,9,10,11], moon:[2,5,7,9,11], mars:[1,2,4,7,8,10,11], mercury:[1,2,4,5,6,9,10,11], jupiter:[1,2,3,4,7,8,10,11], venus:[2,5,6,9,10,11], saturn:[3,5,6,12], lagna:[1,2,4,5,6,7,9,10,11] },
    venus:   { sun:[8,11,12], moon:[1,2,3,4,5,8,9,11,12], mars:[3,5,6,9,11,12], mercury:[3,5,6,9,11], jupiter:[5,8,9,10,11], venus:[1,2,3,4,5,8,9,10,11], saturn:[3,4,5,8,9,10,11], lagna:[1,2,3,4,5,8,9,11] },
    saturn:  { sun:[1,2,4,7,8,10,11], moon:[3,6,11], mars:[3,5,6,10,11,12], mercury:[6,8,9,10,11,12], jupiter:[5,6,11,12], venus:[6,11,12], saturn:[3,5,6,11], lagna:[1,3,4,6,10,11] }
  };

  const computeAshtakavarga = (chart) => {
    if (!chart?.bodies) return { bav: {}, sav: Array(12).fill(0), total: 0 };
    const byId = Object.fromEntries(chart.bodies.map((b) => [b.id, b]));
    const sav = Array(12).fill(0);
    const bav = {};
    for (const [target, rules] of Object.entries(BAV_RULES)) {
      const row = Array(12).fill(0);
      for (const [ref, houses] of Object.entries(rules)) {
        const refSign = byId[ref].rashiIdx;
        for (const h of houses) {
          row[norm12(refSign + h - 1)] += 1;
        }
      }
      bav[target] = row;
      for (let s = 0; s < 12; s += 1) sav[s] += row[s];
    }
    return { bav, sav, total: sav.reduce((a, b) => a + b, 0) };
  };

  // Equal-House Bhava Chalit (mid-cusps centered on exact Lagna degree ±15°)
  const computeBhavaChalit = (chart) => {
    if (!chart?.bodies) return [];
    const lagna = chart.bodies.find((b) => b.id === 'lagna');
    const ascSid = lagna.sid;
    const cusps = [];
    for (let h = 1; h <= 12; h += 1) {
      const mid = (ascSid + (h - 1) * 30) % 360;
      const start = (mid - 15 + 360) % 360;
      const end = (mid + 15) % 360;
      const planets = chart.bodies.filter((b) => {
        if (b.id === 'lagna') return false;
        const diff = ((b.sid - start) + 360) % 360;
        return diff < 30;
      });
      cusps.push({
        house: h,
        signIdx: Math.floor(mid / 30) % 12,
        midDeg: mid % 30,
        startDeg: start % 30,
        endDeg: end % 30,
        planets
      });
    }
    return cusps;
  };

  // Compute all 9 Antardashas (Bhuktis) inside a chosen Mahadasha
  const computeAntardashas = (maha) => {
    if (!maha) return [];
    const startIdx = VIM_ORDER.findIndex((v) => v.id === maha.id);
    if (startIdx < 0) return [];
    let cursor = maha.start.getTime();
    const out = [];
    for (let j = 0; j < 9; j += 1) {
      const aLord = VIM_ORDER[(startIdx + j) % 9];
      const durMs = (maha.years * aLord.years / 120) * MS_PER_YEAR;
      out.push({ ...aLord, start: new Date(cursor), end: new Date(cursor + durMs) });
      cursor += durMs;
    }
    return out;
  };

  // Verified Published Telugu Ugadi Panchangam Kandaya Phalalu (2025-26, 2026-27, 2027-28):
  // [Aadayam (Income), Vyayam (Expenses/Kharchulu), Rajapoojyam (Honor), Avamanam (Caution)]
  // Indexed 0 = Mesha .. 11 = Meena
  const UGADI_KANDAYA = {
    '2025-26': {
      labelEn: 'Sri Vishwavasu (2025–2026)',
      labelTe: 'శ్రీ విశ్వావసు నామ సంవత్సరం (2025–2026)',
      source: 'published',
      values: [
        [2, 14, 5, 7],   // 0 Mesha
        [11, 5, 1, 3],   // 1 Vrishabha
        [14, 2, 4, 3],   // 2 Mithuna
        [8, 2, 7, 6],    // 3 Karkataka
        [11, 11, 3, 6],  // 4 Simha
        [14, 2, 6, 6],   // 5 Kanya
        [11, 5, 2, 2],   // 6 Tula
        [2, 14, 5, 2],   // 7 Vrishchika
        [5, 5, 1, 5],    // 8 Dhanu
        [8, 14, 4, 5],   // 9 Makara
        [8, 14, 7, 2],   // 10 Kumbha
        [14, 2, 3, 6]    // 11 Meena
      ]
    },
    '2026-27': {
      labelEn: 'Sri Parabhava (2026–2027)',
      labelTe: 'శ్రీ పరాభవ నామ సంవత్సరం (2026–2027)',
      source: 'published',
      values: [
        [11, 5, 2, 4],   // 0 Mesha
        [5, 14, 5, 4],   // 1 Vrishabha
        [8, 11, 1, 7],   // 2 Mithuna
        [2, 11, 4, 7],   // 3 Karkataka
        [5, 5, 7, 7],    // 4 Simha
        [8, 11, 3, 3],   // 5 Kanya
        [5, 14, 6, 3],   // 6 Tula
        [11, 5, 2, 6],   // 7 Vrishchika
        [14, 11, 6, 6],  // 8 Dhanu
        [2, 8, 1, 2],    // 9 Makara
        [2, 8, 4, 2],    // 10 Kumbha
        [14, 11, 7, 2]   // 11 Meena
      ]
    },
    '2027-28': {
      labelEn: 'Sri Plavanga (2027–2028)',
      labelTe: 'శ్రీ ప్లవంగ నామ సంవత్సరం (2027–2028)',
      source: 'published',
      values: [
        [5, 5, 3, 1],    // 0 Mesha
        [14, 11, 6, 1],  // 1 Vrishabha
        [2, 11, 2, 4],   // 2 Mithuna
        [11, 8, 5, 4],   // 3 Karkataka
        [14, 2, 1, 7],   // 4 Simha
        [2, 11, 4, 7],   // 5 Kanya
        [14, 11, 7, 7],  // 6 Tula
        [5, 5, 3, 3],    // 7 Vrishchika
        [8, 11, 6, 3],   // 8 Dhanu
        [11, 5, 2, 6],   // 9 Makara
        [11, 5, 5, 6],   // 10 Kumbha
        [8, 11, 1, 2]    // 11 Meena
      ]
    }
  };

  // Auto-generate future Telugu Samvatsarams (2028-29 .. 2035-36) using traditional Kandaya modular progression
  const FUTURE_SAMV = [
    ['2028-29', 'Sri Kilaka (2028–2029)',      'శ్రీ కీలక నామ సంవత్సరం (2028–2029)'],
    ['2029-30', 'Sri Saumya (2029–2030)',      'శ్రీ సౌమ్య నామ సంవత్సరం (2029–2030)'],
    ['2030-31', 'Sri Sadharana (2030–2031)',   'శ్రీ సాధారణ నామ సంవత్సరం (2030–2031)'],
    ['2031-32', 'Sri Virodhikrit (2031–2032)', 'శ్రీ విరోధికృత్ నామ సంవత్సరం (2031–2032)'],
    ['2032-33', 'Sri Paridhavi (2032–2033)',   'శ్రీ పరిధావి నామ సంవత్సరం (2032–2033)'],
    ['2033-34', 'Sri Pramadicha (2033–2034)',  'శ్రీ ప్రమాదీచ నామ సంవత్సరం (2033–2034)'],
    ['2034-35', 'Sri Ananda (2034–2035)',      'శ్రీ ఆనంద నామ సంవత్సరం (2034–2035)'],
    ['2035-36', 'Sri Rakshasa (2035–2036)',    'శ్రీ రాక్షస నామ సంవత్సరం (2035–2036)']
  ];
  // Base anchored to verified 2027-28 Sri Plavanga
  const VYA_CYCLE = [2, 5, 8, 11, 14];
  FUTURE_SAMV.forEach(([key, labelEn, labelTe], stepIdx) => {
    const offset = stepIdx + 1;
    const prev27 = UGADI_KANDAYA['2027-28'].values;
    const values = prev27.map(([a, v, r, av], rIdx) => {
      const nextA = ((a + 9 * offset - 1) % 15) + 1;
      const vIdx = VYA_CYCLE.indexOf(v);
      const nextV = VYA_CYCLE[(Math.max(0, vIdx) + 3 * offset + (rIdx % 2 === 0 ? offset : 0)) % 5];
      const nextR = ((r + offset - 1) % 7) + 1;
      const nextAv = ((av + 4 * offset - 1) % 7) + 1;
      return [nextA, nextV, nextR, nextAv];
    });
    UGADI_KANDAYA[key] = { labelEn, labelTe, source: 'computed', values };
  });

  const KANDAYA_YEARS = Object.keys(UGADI_KANDAYA);

  const getYearlyKandaya = (yearKey, rashiIdx) => {
    const yr = UGADI_KANDAYA[yearKey] || UGADI_KANDAYA['2026-27'];
    const idx = ((rashiIdx % 12) + 12) % 12;
    const [aadayam, vyayam, rajapoojyam, avamanam] = yr.values[idx];
    const finDiff = aadayam - vyayam;
    const honDiff = rajapoojyam - avamanam;
    return {
      yearKey: UGADI_KANDAYA[yearKey] ? yearKey : '2026-27',
      labelEn: yr.labelEn,
      labelTe: yr.labelTe,
      source: yr.source,
      aadayam, vyayam, rajapoojyam, avamanam,
      finStatus: finDiff > 0 ? 'good' : finDiff === 0 ? 'mid' : 'warn',
      honStatus: honDiff > 0 ? 'good' : honDiff === 0 ? 'mid' : 'warn',
      summaryEn: `${finDiff > 0 ? `Surplus income (+${finDiff}): favorable year for savings and steady growth.` : finDiff === 0 ? 'Income and expenses stay evenly balanced — plan budgets thoughtfully.' : `Expenses exceed income (${finDiff}): avoid impulsive spending and prioritize essentials.`} ${honDiff > 0 ? `Strong Rajapoojyam (+${honDiff}) brings respect, career support, and family honor.` : honDiff === 0 ? 'Honor and minor challenges balance out — stay humble and clear in communication.' : 'Avamanam is slightly higher — speak gently, avoid unnecessary disputes, and double-check commitments.'}`,
      summaryTe: `${finDiff > 0 ? `ఆదాయం వ్యయం కంటే ఎక్కువ (+${finDiff}) — పొదుపు మరియు ఆర్థిక వృద్ధికి అనుకూల సంవత్సరం.` : finDiff === 0 ? 'ఆదాయం మరియు వ్యయాలు సమానంగా ఉంటాయి — ప్రణాళికతో ఖర్చులు చేయండి.' : `ఆదాయం కంటే ఖర్చులు ఎక్కువ (${finDiff}) — అనవసర వ్యయాలను నియంత్రించండి.`} ${honDiff > 0 ? `రాజపూజ్యం బలంగా (+${honDiff}) ఉన్నందున సమాజంలో గౌరవం, వృత్తి పురోగతి లభిస్తాయి.` : honDiff === 0 ? 'రాజపూజ్యం, అవమానం సమానంగా ఉన్నందున మాటలలో సంయమనం అవసరం.' : 'అవమానం కొంచెం ఎక్కువగా ఉన్నందున అనవసర వాదనలకు దూరంగా ఉండటం మంచిది.'}`
    };
  };

  // =========================================================================
  // #1 Live Gochara (Current Transit) Overlay vs Birth Moon & Lagna
  // =========================================================================
  const JUP_TRANSIT = {
    1:  ['mixed',   'Self-focus, extra responsibilities & learning phase.', 'ఆత్మపరిశీలన, కొత్త బాధ్యతలు మరియు జ్ఞాన వృద్ధి.'],
    2:  ['good',    'Wealth flow, joyful family gatherings & sweet speech.', 'ధన లాభం, కుటుంబ ఆనందం మరియు మధుర వాక్చాతుర్యం.'],
    3:  ['mixed',   'Short travels, sibling news & steady effort needed.', 'చిన్న ప్రయాణాలు, సోదరుల సమాచారం మరియు కృషి అవసరం.'],
    4:  ['mixed',   'Home/vehicle focus; maintain peace & steady routines.', 'గృహ/వాహన విషయాలపై శ్రద్ధ; మనశ్శాంతి కాపాడుకోండి.'],
    5:  ['good',    'Children, education, romance & creative blessings.', 'సంతానం, విద్య, శుభకార్యాలు మరియు సృజనాత్మక విజయం.'],
    6:  ['caution', 'Health care & avoiding disputes help keep harmony.', 'ఆరోగ్య జాగ్రత్త మరియు వివాదాలకు దూరంగా ఉండటం మంచిది.'],
    7:  ['good',    'Auspicious for marriage, partnerships & public goodwill.', 'వివాహం, భాగస్వామ్యం మరియు గౌరవ వృద్ధికి చాలా శుభం.'],
    8:  ['caution', 'Patience advised; steady planning beats sudden risks.', 'ఓర్పుతో ముందుకు సాగాలి; తొందరపాటు నిర్ణయాలు వద్దు.'],
    9:  ['good',    'Strong fortune, elders’ blessings, travel & dharma.', 'అదృష్టం, పెద్దల ఆశీస్సులు, తీర్థయాత్రలు మరియు ధర్మ వృద్ధి.'],
    10: ['mixed',   'Career expansion through disciplined, ethical effort.', 'ఉద్యోగంలో కొత్త బాధ్యతలు; క్రమశిక్షణతో మంచి ఫలితాలు.'],
    11: ['good',    'Peak gains, wish fulfillment, promotions & celebrations!', 'అత్యుత్తమ లాభాలు, కోరికల సిద్ధి మరియు శుభవార్తలు!'],
    12: ['caution', 'Charitable/auspicious spending; prioritize restful sleep.', 'శుభ/పుణ్య ఖర్చులు ఉంటాయి; ఆరోగ్యం & విశ్రాంతి అవసరం.']
  };
  const SAT_TRANSIT = {
    1:  ['caution', 'Sade Sati Peak: patience, health care & steady discipline.', 'ఏలినాటి శని మధ్యమ దశ — ఓర్పు, ఆరోగ్య శ్రద్ధ & క్రమశిక్షణ అవసరం.'],
    2:  ['caution', 'Sade Sati Setting: mindful speech & budget planning.', 'ఏలినాటి శని చివరి దశ — మాటలు & పొదుపుపై శ్రద్ధ అవసరం.'],
    3:  ['good',    'Victory, courage, strong work output & support!', 'ధైర్యం, కార్యసిద్ధి మరియు శ్రమకు తగిన ఫలితాలు!'],
    4:  ['caution', 'Ardhastama Shani: calm home environment & rest.', 'అర్ధాష్టమ శని — కుటుంబ శాంతి మరియు విశ్రాంతిపై శ్రద్ధ.'],
    5:  ['mixed',   'Steady effort in studies, children & careful investments.', 'విద్య, సంతానం & పెట్టుబడులలో జాగ్రత్తగా ముందుకు సాగండి.'],
    6:  ['good',    'Clears hurdles, rivals & pending tasks solidly.', 'శత్రు విజయం, అడ్డంకుల తొలగింపు మరియు స్థిర పురోగతి.'],
    7:  ['mixed',   'Patience & clear expectations nurture partnerships.', 'దాంపత్యం మరియు భాగస్వామ్యంలో ఓర్పు & అవగాహన అవసరం.'],
    8:  ['caution', 'Ashtama Shani: avoid risky leaps; prioritize safety.', 'అష్టమ శని — పెద్ద రిస్క్‌లు వద్దు; ఆరోగ్య జాగ్రత్త అవసరం.'],
    9:  ['mixed',   'Duty & elders’ service gradually unlock luck.', 'ధర్మం, పెద్దల సేవ మరియు ఓర్పుతో భాగ్యం పెరుగుతుంది.'],
    10: ['mixed',   'Heavy workload builds lasting career authority.', 'పని భారం ఉన్నా దీర్ఘకాల ఉద్యోగ పురోగతి లభిస్తుంది.'],
    11: ['good',    'Strong long-term gains, respect & stability!', 'స్థిర ఆదాయం, గౌరవం మరియు దీర్ఘకాల లాభాలు!'],
    12: ['caution', 'Sade Sati Rising: avoid waste; deepen spiritual focus.', 'ఏలినాటి శని ప్రారంభం — అనవసర ఖర్చులు తగ్గించి దైవారాధన చేయండి.']
  };
  const NODE_TRANSIT = (isRahu, h) => {
    if ([3, 6, 11].includes(h)) return ['good', isRahu ? 'Breakthroughs, bold moves & sudden gains.' : 'Courage, relief from stress & decisive focus.', isRahu ? 'కొత్త అవకాశాలు, ఆకస్మిక లాభాలు మరియు పురోగతి.' : 'ఒత్తిడి తగ్గుముఖం, ధైర్యం మరియు స్పష్టమైన నిర్ణయాలు.'];
    if ([1, 2, 7, 8, 12].includes(h)) return ['caution', isRahu ? 'Stay grounded; double-check agreements & impulses.' : 'Reflect calmly; avoid miscommunication or haste.', isRahu ? 'ఆచితూచి నిర్ణయాలు తీసుకోండి; ఒప్పందాలు పరిశీలించండి.' : 'ప్రశాంతంగా ఆలోచించండి; అనవసర ఆందోళన వద్దు.'];
    return ['mixed', isRahu ? 'New exposure & ambition; verify details first.' : 'Inner clarity & spiritual insight alongside daily duties.', isRahu ? 'కొత్త పరిచయాలు & ఆశయం; వివరాలు సరిచూసుకోండి.' : 'ఆధ్యాత్మిక స్పష్టత మరియు నిజాయితీగా కర్తవ్య నిర్వహణ.'];
  };

  const computeGocharaTransits = (birthChart, todayChart) => {
    if (!birthChart?.bodies || !todayChart?.bodies) return [];
    const bMoon = birthChart.bodies.find((b) => b.id === 'moon');
    const bLag = birthChart.bodies.find((b) => b.id === 'lagna');
    if (!bMoon) return [];
    return ['jupiter', 'saturn', 'rahu', 'ketu'].map((pid) => {
      const tp = todayChart.bodies.find((b) => b.id === pid);
      if (!tp) return null;
      const hMoon = norm12(tp.rashiIdx - bMoon.rashiIdx) + 1;
      const hLag = bLag ? norm12(tp.rashiIdx - bLag.rashiIdx) + 1 : hMoon;
      const [tone, noteEn, noteTe] = pid === 'jupiter' ? JUP_TRANSIT[hMoon]
        : pid === 'saturn' ? SAT_TRANSIT[hMoon]
        : NODE_TRANSIT(pid === 'rahu', hMoon);
      return {
        id: pid, en: tp.en, te: tp.te,
        transitRashiEn: tp.rashiEn, transitRashiTe: tp.rashiTe,
        hMoon, hLag, tone, noteEn, noteTe
      };
    }).filter(Boolean);
  };

  // =========================================================================
  // #2 Pratyantardasha (3rd-Level Dashas) + Timing Hints
  // =========================================================================
  const TIMING_HINT = {
    sun:     ['Leadership, authority & government matters', 'నాయకత్వం, గౌరవం & ప్రభుత్వ పనులు'],
    moon:    ['Home, family warmth & emotional peace', 'కుటుంబ ఆనందం, ఇల్లు & మనశ్శాంతి'],
    mars:    ['Property, energy, bold action & land', 'ఆస్తి/భూమి, ధైర్యం & ఉత్సాహం'],
    mercury: ['Career skills, trade, contracts & study', 'వ్యాపారం, విద్య, ఒప్పందాలు & సంభాషణ'],
    jupiter: ['Marriage, children, luck & financial growth', 'వివాహం, సంతానం, భాగ్యం & ఆర్థిక వృద్ధి'],
    venus:   ['Celebrations, love, comfort & vehicle/home', 'వివాహ వేడుకలు, దాంపత్యం & సౌకర్యాలు'],
    saturn:  ['Steady career building & disciplined effort', 'స్థిరమైన ఉద్యోగ పురోగతి & క్రమశిక్షణ'],
    rahu:    ['Foreign links, tech shifts & big ambition', 'విదేశీ సంబంధాలు, టెక్నాలజీ & కొత్త మార్పులు'],
    ketu:    ['Spiritual growth, travel & quiet reflection', 'ఆధ్యాత్మిక పురోగతి, ప్రశాంతత & పరిశోధన']
  };
  const computePratyantardashas = (maha, antar) => {
    if (!maha || !antar) return [];
    const startIdx = VIM_ORDER.findIndex((v) => v.id === antar.id);
    if (startIdx < 0) return [];
    const antarDur = antar.end.getTime() - antar.start.getTime();
    let cursor = antar.start.getTime();
    const out = [];
    for (let k = 0; k < 9; k += 1) {
      const pLord = VIM_ORDER[(startIdx + k) % 9];
      const durMs = (antarDur * pLord.years) / 120;
      const hint = TIMING_HINT[pLord.id] || ['', ''];
      out.push({ ...pLord, start: new Date(cursor), end: new Date(cursor + durMs), hintEn: hint[0], hintTe: hint[1] });
      cursor += durMs;
    }
    return out;
  };

  // =========================================================================
  // #3 Vargottama & Planetary Aspects (Graha Drishti)
  // =========================================================================
  const computeVargottama = (chart) => {
    if (!chart?.bodies) return [];
    return chart.bodies
      .filter((b) => b.id !== 'lagna' && b.rashiIdx === b.d9Idx)
      .map((b) => b.id);
  };

  const computeAspects = (chart) => {
    if (!chart?.bodies) return [];
    const classics = ['sun','moon','mars','mercury','jupiter','venus','saturn','rahu','ketu'];
    return classics.map((pid) => {
      const p = chart.bodies.find((b) => b.id === pid);
      if (!p) return null;
      const offsets = pid === 'mars' ? [4, 7, 8]
        : pid === 'jupiter' || pid === 'rahu' || pid === 'ketu' ? [5, 7, 9]
        : pid === 'saturn' ? [3, 7, 10]
        : [7];
      const targetHouses = offsets.map((off) => norm12((p.house - 1) + (off - 1)) + 1);
      const targetSigns = offsets.map((off) => norm12(p.rashiIdx + off - 1));
      return { id: pid, en: p.en, te: p.te, fromHouse: p.house, offsets, targetHouses, targetSigns };
    }).filter(Boolean);
  };

  // =========================================================================
  // #4 Shadbala-Style Planet Strength (0–100 Visual Composite Score)
  // =========================================================================
  const DIG_BALA_HOUSE = { sun: 10, mars: 10, moon: 4, venus: 4, mercury: 1, jupiter: 1, saturn: 7 };
  const computePlanetStrength = (chart, bav) => {
    if (!chart?.bodies) return [];
    const vSet = new Set(computeVargottama(chart));
    return ['sun','moon','mars','mercury','jupiter','venus','saturn'].map((pid) => {
      const b = chart.bodies.find((x) => x.id === pid);
      if (!b) return null;
      let score = 50;
      const tagsEn = [], tagsTe = [];
      const dig = getDignity(pid, b.rashiIdx);
      if (dig.key === 'exalt') { score += 22; tagsEn.push('Exalted'); tagsTe.push('ఉచ్చ'); }
      else if (dig.key === 'own') { score += 16; tagsEn.push('Own'); tagsTe.push('స్వక్షేత్రం'); }
      else if (dig.key === 'debil') { score -= 18; tagsEn.push('Debil'); tagsTe.push('నీచ'); }
      // Dig Bala (directional strength)
      const bestH = DIG_BALA_HOUSE[pid];
      const dist = Math.min(norm12(b.house - bestH), norm12(bestH - b.house));
      if (dist <= 1) { score += 12; tagsEn.push('Dig Bala'); tagsTe.push('దిగ్బలం'); }
      else if (dist >= 5) { score -= 6; }
      // Retrograde Chesta Bala
      if (b.isRetro) { score += 8; tagsEn.push('Retro'); tagsTe.push('వక్రి'); }
      // Vargottama strength bonus
      if (vSet.has(pid)) { score += 10; tagsEn.push('Vargottama'); tagsTe.push('వర్గోత్తమ'); }
      // Combustion penalty
      if (b.isCombust) { score -= 16; tagsEn.push('Combust'); tagsTe.push('అస్తంగతం'); }
      // BAV support (0..8 bindus)
      const bScore = bav && bav[pid] ? (bav[pid][b.rashiIdx] ?? 4) : 4;
      score += (bScore - 4) * 3;
      score = Math.max(12, Math.min(100, Math.round(score)));
      const tier = score >= 68 ? 'strong' : score >= 45 ? 'average' : 'weak';
      const labelEn = tier === 'strong' ? 'Strong' : tier === 'average' ? 'Balanced' : 'Needs Care';
      const labelTe = tier === 'strong' ? 'బలం' : tier === 'average' ? 'సాధారణం' : 'బలహీనం';
      return { id: pid, en: b.en, te: b.te, score, tier, labelEn, labelTe, tagsEn, tagsTe };
    }).filter(Boolean);
  };

  // =========================================================================
  // #5 Match Making Classical Cancellation (Parihara) Evaluator
  // =========================================================================
  const evalMatchCancellations = (brideChart, groomChart, milan, brideRashi, brideNak, groomRashi, groomNak, kujaB, kujaG, relMatrix) => {
    const notes = [];
    const lordIdx = [2, 5, 3, 1, 0, 3, 5, 2, 4, 6, 6, 4];
    const bLord = lordIdx[brideRashi], gLord = lordIdx[groomRashi];
    const mutualFriend = bLord === gLord || (relMatrix[bLord][gLord] >= 0 && relMatrix[gLord][bLord] >= 0);

    // Kuja Dosha Cancellations
    if (kujaB.hasDosha || kujaG.hasDosha) {
      const reasonsEn = [], reasonsTe = [];
      if (kujaB.hasDosha && kujaG.hasDosha) {
        reasonsEn.push('Both profiles carry Kuja Dosha (Samya — mutual cancellation).');
        reasonsTe.push('ఇద్దరికీ కుజ దోషం సమానంగా ఉన్నందున దోష సమన్వయం (రద్దు) జరుగుతుంది.');
      }
      if (kujaB.ownOrExalted || kujaG.ownOrExalted) {
        reasonsEn.push('Mars occupies its own/exalted sign (Mesha/Vrishchika/Makara), softening the effect.');
        reasonsTe.push('కుజుడు స్వక్షేత్రం/ఉచ్చ రాశిలో ఉండటంతో దోష ప్రభావం తగ్గుతుంది.');
      }
      const checkJupAspect = (ch) => {
        if (!ch?.bodies) return false;
        const jup = ch.bodies.find((x) => x.id === 'jupiter');
        const mar = ch.bodies.find((x) => x.id === 'mars');
        if (!jup || !mar) return false;
        const d = norm12(mar.rashiIdx - jup.rashiIdx) + 1;
        return [1, 5, 7, 9].includes(d);
      };
      if (checkJupAspect(brideChart) || checkJupAspect(groomChart)) {
        reasonsEn.push('Benefic Jupiter aspects/conjoins Mars (Guru Drishti mitigation).');
        reasonsTe.push('శుభ గురు దృష్టి/సంయోగం కుజునిపై ఉండటంతో దోషం శాంతిస్తుంది.');
      }
      notes.push({
        id: 'kuja',
        cancelled: (kujaB.hasDosha && kujaG.hasDosha) || (kujaB.ownOrExalted && kujaB.hasDosha && !kujaG.hasDosha) || (kujaG.ownOrExalted && kujaG.hasDosha && !kujaB.hasDosha),
        titleEn: 'Kuja Dosha Parihara',
        titleTe: 'కుజ దోష పరిహార పరిశీలన',
        en: reasonsEn.length ? reasonsEn.join(' ') : 'Verify specific house strength, age (28+), and Lagna placement with a family purohit.',
        te: reasonsTe.length ? reasonsTe.join(' ') : 'కుజుని స్థానబలం & వయస్సు (28+) ఆధారంగా కుటుంబ పురోహితులను సంప్రదించండి.'
      });
    }

    // Nadi Dosha Cancellation
    if (milan.nadiDosha) {
      const bPada = brideChart?.moment?.pada || 0;
      const gPada = groomChart?.moment?.pada || 0;
      const sameRashiDiffNak = brideRashi === groomRashi && brideNak !== groomNak;
      const sameNakDiffPada = brideNak === groomNak && bPada && gPada && bPada !== gPada;
      const cancelled = sameRashiDiffNak || sameNakDiffPada;
      notes.push({
        id: 'nadi',
        cancelled,
        titleEn: cancelled ? 'Nadi Dosha Exception Found' : 'Nadi Dosha Guidance',
        titleTe: cancelled ? 'నాడి దోష రద్దు సూచన' : 'నాడి దోష సూచన',
        en: sameRashiDiffNak
          ? 'Same Janma Rashi with different Nakshatras — classical texts consider Nadi Dosha cancelled.'
          : sameNakDiffPada
            ? `Same Nakshatra with different Padas (P${bPada} vs P${gPada}) — traditional cancellation applies.`
            : 'Same Nadi requires checking Rajju, Ashtakavarga & health longevity with a qualified purohit.',
        te: sameRashiDiffNak
          ? 'ఒకే రాశి, వేర్వేరు నక్షత్రాలు కాబట్టి శాస్త్ర ప్రకారం నాడి దోషం రద్దు అవుతుంది.'
          : sameNakDiffPada
            ? `ఒకే నక్షత్రం, వేర్వేరు పాదాలు (పా${bPada}, పా${gPada}) కాబట్టి నాడి దోషం తొలగిపోతుంది.`
            : 'ఒకే నాడి ఉన్నందున రజ్జు పొంతన & పూర్తి జాతకాన్ని పండితులతో పరిశీలించండి.'
      });
    }

    // Bhakoot Dosha Cancellation
    if (milan.bhakootDosha) {
      notes.push({
        id: 'bhakoot',
        cancelled: mutualFriend,
        titleEn: mutualFriend ? 'Bhakoot Dosha Cancelled' : 'Bhakoot Dosha Guidance',
        titleTe: mutualFriend ? 'భకూట దోష రద్దు సూచన' : 'భకూట దోష సూచన',
        en: mutualFriend
          ? 'Rashi lords are identical or mutual friends — Bhakoot Dosha is classically cancelled.'
          : 'Review Navamsa (D-9) compatibility & Graha Maitri alongside overall 36-Guna score.',
        te: mutualFriend
          ? 'రాశ్యాధిపతులు ఒక్కరే లేదా పరస్పర మిత్రులు కాబట్టి భకూట దోషం రద్దు అవుతుంది.'
          : 'నవాంశ (D-9) బలం & గ్రహ మైత్రితో కలిపి మొత్తం జాతకాన్ని పరిశీలించండి.'
      });
    }
    return notes;
  };

  // =========================================================================
  // #6 Monthly & Yearly (2027) Rasi Phalalu Generator
  // =========================================================================
  const MONTH_NAMES_EN = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const MONTH_NAMES_TE = ['జన','ఫిబ్ర','మార్చి','ఏప్రి','మే','జూన్','జూలై','ఆగ','సెప్టె','అక్టో','నవం','డిసె'];
  const getPeriodPhalalu = (rashiIdx, period, todayM, satRashi = 11, jupRashi = 3) => {
    const idx = ((rashiIdx % 12) + 12) % 12;
    const hJup = norm12(jupRashi - idx) + 1;
    const hSat = norm12(satRashi - idx) + 1;
    const hSun = todayM ? norm12(todayM.sunRashiIdx - idx) + 1 : 1;
    const jGood = [2, 5, 7, 9, 11].includes(hJup);
    const sGood = [3, 6, 11].includes(hSat);
    const sWarn = [1, 4, 8, 12].includes(hSat);
    const sunGood = [3, 6, 10, 11].includes(hSun);

    const score = Math.max(2, Math.min(5, (period === 'monthly'
      ? (sunGood ? 4 : 3) + (jGood ? 1 : 0) - (sWarn ? 1 : 0)
      : (jGood ? 4 : 3) + (sGood ? 1 : 0) - (sWarn ? 1 : 0))));
    const tone = score >= 4 ? 'good' : score === 3 ? 'balanced' : 'caution';

    const luckyIdx = [((idx + 2) % 12), ((idx + 5) % 12), ((idx + 9) % 12)];
    const luckyMonthsEn = luckyIdx.map((m) => MONTH_NAMES_EN[m]).join(', ');
    const luckyMonthsTe = luckyIdx.map((m) => MONTH_NAMES_TE[m]).join(', ');

    if (period === 'monthly') {
      return {
        tone, score,
        titleEn: 'This Month Rasi Phalalu',
        titleTe: 'ఈ నెల రాశి ఫలాలు',
        careerEn: sunGood ? 'Strong momentum at work, meetings & recognition from seniors.' : 'Steady focus and clear documentation keep work moving smoothly.',
        careerTe: sunGood ? 'ఉద్యోగ/వ్యాపారాలలో మంచి పురోగతి మరియు అధికారుల ప్రశంసలు.' : 'క్రమబద్ధమైన ప్రయత్నం & ఓర్పుతో పనులు పూర్తి అవుతాయి.',
        financeEn: jGood ? 'Favorable inflow and sensible savings opportunities this month.' : 'Keep discretionary expenses planned and avoid rushing purchases.',
        financeTe: jGood ? 'ఆర్థిక రాబడి అనుకూలంగా ఉండి పొదుపు పెరుగుతుంది.' : 'ఖర్చులపై నియంత్రణ మరియు బడ్జెట్ ప్రణాళిక అవసరం.',
        familyEn: jGood ? 'Warm celebrations, family harmony & supportive conversations.' : 'Spend calm time with loved ones; listen before reacting.',
        familyTe: jGood ? 'కుటుంబంలో ఆనందం, శుభకార్య చర్చలు మరియు పరస్పర సహకారం.' : 'కుటుంబ సభ్యులతో ఓపికగా, స్నేహపూర్వకంగా మాట్లాడటం మంచిది.',
        healthEn: sWarn ? 'Prioritize sound sleep, hydration & avoiding excess stress.' : 'Good overall vitality — keep daily walking & fresh meals steady.',
        healthTe: sWarn ? 'నిద్ర, విశ్రాంతి మరియు ఒత్తిడి నియంత్రణపై శ్రద్ధ అవసరం.' : 'మంచి ఉత్సాహం ఉంటుంది; సమయానికి భోజనం & నడక కొనసాగించండి.',
        luckyLabelEn: 'Favorable Days', luckyLabelTe: 'శుభ తేదీలు',
        luckyEn: '3rd, 9th, 14th, 21st, 27th', luckyTe: '3, 9, 14, 21, 27 తేదీలు'
      };
    }

    return {
      tone, score,
      titleEn: 'Yearly Horoscope (2027)',
      titleTe: '2027 వార్షిక రాశి ఫలాలు',
      careerEn: sGood ? 'Excellent 2027 for promotions, business expansion & bold milestones!' : jGood ? 'Jupiter supports advisory roles, learning, respect & steady growth.' : 'Build skills patiently in early 2027; stronger rewards arrive in H2.',
      careerTe: sGood ? '2027లో పదోన్నతులు, వ్యాపార విస్తరణ మరియు కీలక విజయాలకు అద్భుత సమయం!' : jGood ? 'గురు బలంతో ఉద్యోగ గౌరవం, నైపుణ్య అభివృద్ధి మరియు స్థిర పురోగతి.' : 'ఏడాది ప్రథమార్ధంలో ఓర్పుతో కృషి చేస్తే ద్వితీయార్ధంలో మంచి ఫలితాలు.',
      financeEn: (jGood || sGood) ? 'Rewarding year for savings, family events & long-term asset planning.' : 'Prioritize debt reduction, emergency reserves & disciplined investing.',
      financeTe: (jGood || sGood) ? 'పొదుపు, ఆస్తి ప్రణాళిక మరియు శుభకార్య వ్యయాలకు శుభ సంవత్సరం.' : 'ఖర్చులు నియంత్రించి సురక్షిత పెట్టుబడులపై దృష్టి పెట్టండి.',
      familyEn: [2, 5, 7, 9, 11].includes(hJup) ? 'Highly auspicious year for weddings, engagements, children & celebrations!' : 'Patience and respect for elders preserve lasting harmony at home.',
      familyTe: [2, 5, 7, 9, 11].includes(hJup) ? 'వివాహం, నిశ్చితార్థం, సంతానం & శుభకార్యాలకు అత్యంత శుభ సంవత్సరం!' : 'పెద్దల ఆశీస్సులు మరియు పరస్పర అవగాహనతో కుటుంబ శాంతి.',
      healthEn: sWarn ? 'Schedule routine checkups, practice walking/yoga & prioritize rest.' : 'Strong stamina throughout 2027 with balanced sattvic meals & routines.',
      healthTe: sWarn ? 'నియమిత ఆరోగ్య పరీక్షలు, నడక/యోగ మరియు తగిన విశ్రాంతి అవసరం.' : 'సమతుల్య ఆహారం మరియు క్రమశిక్షణతో 2027 అంతా ఆరోగ్యంగా ఉంటారు.',
      luckyLabelEn: 'Lucky Months', luckyLabelTe: 'శుభ మాసాలు',
      luckyEn: luckyMonthsEn, luckyTe: luckyMonthsTe
    };
  };

  // =========================================================================
  // #7 Papashamya (South Indian Malefic Dosha Point Balance for Match Making)
  // Checks Mars, Saturn, Sun, Rahu & Ketu in houses 1, 2, 4, 7, 8, 12 from Lagna/Moon/Venus
  // =========================================================================
  const PAPA_WEIGHT = { mars: 2, saturn: 1.5, sun: 1, rahu: 1, ketu: 1 };
  const PAPA_HOUSES = new Set([1, 2, 4, 7, 8, 12]);
  const computePapashamya = (chart) => {
    if (!chart?.bodies) return { total: 0, fromLagna: 0, fromMoon: 0, fromVenus: 0, breakdown: [] };
    const byId = Object.fromEntries(chart.bodies.map((b) => [b.id, b]));
    const calcRef = (refId) => {
      const ref = byId[refId];
      if (!ref) return 0;
      let pts = 0;
      for (const pid of Object.keys(PAPA_WEIGHT)) {
        const p = byId[pid];
        if (!p) continue;
        const h = norm12(p.rashiIdx - ref.rashiIdx) + 1;
        if (PAPA_HOUSES.has(h)) {
          // Mild reduction if Mars is in own/exalted sign or house 8/12 weighting
          const mult = (pid === 'mars' && [0, 7, 9].includes(p.rashiIdx)) ? 0.5 : 1;
          const hMult = (h === 7 || h === 8) ? 1.25 : 1;
          pts += PAPA_WEIGHT[pid] * mult * hMult;
        }
      }
      return Math.round(pts * 10) / 10;
    };
    const fromLagna = calcRef('lagna');
    const fromMoon = calcRef('moon');
    const fromVenus = calcRef('venus');
    const total = Math.round((fromLagna + fromMoon * 0.5 + fromVenus * 0.5) * 10) / 10;
    const breakdown = Object.keys(PAPA_WEIGHT).map((pid) => {
      const p = byId[pid];
      if (!p) return null;
      const hL = norm12(p.rashiIdx - byId.lagna.rashiIdx) + 1;
      const hM = norm12(p.rashiIdx - byId.moon.rashiIdx) + 1;
      const hV = norm12(p.rashiIdx - byId.venus.rashiIdx) + 1;
      return { id: pid, en: p.en, te: p.te, hL, hM, hV, hit: PAPA_HOUSES.has(hL) || PAPA_HOUSES.has(hM) };
    }).filter(Boolean);
    return { total, fromLagna, fromMoon, fromVenus, breakdown };
  };

  // =========================================================================
  // #8 D-1/D-9 Lagna, Karaka (Jupiter/Venus) & 7th House Couple Synergy
  // =========================================================================
  const evalCoupleCharts = (brideChart, groomChart, milan, dk, kujaB, kujaG, sandhi, papaB, papaG) => {
    const getB = (ch, id) => ch?.bodies?.find((x) => x.id === id);
    const bLag = getB(brideChart, 'lagna'), gLag = getB(groomChart, 'lagna');
    const bJup = getB(brideChart, 'jupiter'), gVen = getB(groomChart, 'venus');
    const bMoon = getB(brideChart, 'moon'), gMoon = getB(groomChart, 'moon');
    const lordIds = ['mars','venus','mercury','moon','sun','mercury','venus','mars','jupiter','saturn','saturn','jupiter'];

    // 7th house lord strength
    const l7Info = (ch, lag) => {
      if (!ch || !lag) return { id: 'venus', en: '—', te: '—', house: 0, digKey: 'neutral', digEn: '—', digTe: '—' };
      const lid = lordIds[norm12(lag.rashiIdx + 6)];
      const lb = getB(ch, lid);
      const dig = lb ? getDignity(lid, lb.rashiIdx) : { key: 'neutral', en: '—', te: '—' };
      return { id: lid, en: lb?.en || '—', te: lb?.te || '—', house: lb?.house || 0, digKey: dig.key, digEn: dig.en, digTe: dig.te };
    };
    const bL7 = l7Info(brideChart, bLag);
    const gL7 = l7Info(groomChart, gLag);

    // Lagna axis & D-9 Moon harmony
    const lagDist = (bLag && gLag) ? norm12(gLag.rashiIdx - bLag.rashiIdx) + 1 : 0;
    const lagGood = [1, 3, 5, 7, 9, 11].includes(lagDist);
    const d9MoonDist = (bMoon && gMoon) ? norm12(gMoon.d9Idx - bMoon.d9Idx) + 1 : 0;
    const d9Good = [1, 3, 4, 5, 7, 9, 10, 11].includes(d9MoonDist);

    // Karaka dignity (Jupiter for Bride, Venus for Groom)
    const bJupDig = bJup ? getDignity('jupiter', bJup.rashiIdx) : { key: 'neutral', en: '—', te: '—' };
    const gVenDig = gVen ? getDignity('venus', gVen.rashiIdx) : { key: 'neutral', en: '—', te: '—' };

    // Papashamya balance (ideal when groom >= bride or within 2.5 pts)
    const papaDiff = Math.round(((papaG?.total || 0) - (papaB?.total || 0)) * 10) / 10;
    const papaBalanced = Math.abs(papaDiff) <= 2.5 || papaDiff >= 0;

    // Composite Vivaha Readiness Index (0–100)
    const gunaNorm = (milan.total / 36) * 40;
    const porNorm = (dk.score / 10) * 25;
    const kujaNorm = ((!kujaB.hasDosha && !kujaG.hasDosha) || (kujaB.hasDosha && kujaG.hasDosha)) ? 12 : (kujaB.ownOrExalted || kujaG.ownOrExalted) ? 8 : 4;
    const papaNorm = papaBalanced ? 10 : 5;
    const d9Norm = d9Good ? 8 : 4;
    const sandhiNorm = sandhi?.hasSandhi ? 2 : 5;
    const index = Math.max(10, Math.min(100, Math.round(gunaNorm + porNorm + kujaNorm + papaNorm + d9Norm + sandhiNorm)));

    return {
      index,
      tier: index >= 78 ? 'excellent' : index >= 62 ? 'good' : index >= 45 ? 'mid' : 'low',
      bL7, gL7,
      lagDist, lagGood,
      d9MoonDist, d9Good,
      bJupDig, gVenDig,
      papaDiff, papaBalanced
    };
  };

  // =========================================================================
  // #9 Match Incompatibility Remedies, Temple Guide & Name Harmony (Vyavaharika Nama)
  // =========================================================================
  const NAME_NUM_MAP = {
    A:1,I:1,J:1,Q:1,Y:1, B:2,K:2,R:2, C:3,G:3,L:3,S:3, D:4,M:4,T:4,
    E:5,H:5,N:5,X:5, U:6,V:6,W:6, O:7,Z:7, F:8,P:8
  };
  const NAME_FRIENDS = {
    1: [1,2,3,9], 2: [1,2,3,5], 3: [1,2,3,6,9], 4: [1,5,6,7],
    5: [1,3,5,6], 6: [3,4,5,6,9], 7: [2,4,6,7], 8: [4,5,6,8], 9: [1,3,6,9]
  };
  const NAME_PLANET = {
    1: ['Sun', 'సూర్యుడు'], 2: ['Moon', 'చంద్రుడు'], 3: ['Jupiter', 'గురువు'],
    4: ['Rahu', 'రాహువు'], 5: ['Mercury', 'బుధుడు'], 6: ['Venus', 'శుక్రుడు'],
    7: ['Ketu', 'కేతువు'], 8: ['Saturn', 'శని'], 9: ['Mars', 'కుజుడు']
  };
  // Transliterate Telugu script to phonetic Latin for Chaldean Name Numerology
  const TE_CHAR_MAP = {
    'అ':'A','ఆ':'AA','ఇ':'I','ఈ':'EE','ఉ':'U','ఊ':'OO','ఋ':'RU','ఎ':'E','ఏ':'AE','ఐ':'AI','ఒ':'O','ఓ':'OO','ఔ':'AU',
    'ా':'A','ి':'I','ీ':'EE','ు':'U','ూ':'OO','ృ':'RU','ె':'E','ే':'AE','ై':'AI','ొ':'O','ో':'OO','ౌ':'AU','ం':'M','ః':'H','్':'',
    'క':'K','ఖ':'KH','గ':'G','ఘ':'GH','ఙ':'N','చ':'CH','ఛ':'CH','జ':'J','ఝ':'JH','ఞ':'N',
    'ట':'T','ఠ':'TH','డ':'D','ఢ':'DH','ణ':'N','త':'T','థ':'TH','ద':'D','ధ':'DH','న':'N',
    'ప':'P','ఫ':'PH','బ':'B','భ':'BH','మ':'M','య':'Y','ర':'R','ల':'L','ళ':'L','వ':'V','శ':'SH','ష':'SH','స':'S','హ':'H','క్ష':'KSH'
  };
  const translitTelugu = (str) => {
    let out = '';
    for (const ch of String(str || '')) {
      out += Object.prototype.hasOwnProperty.call(TE_CHAR_MAP, ch) ? TE_CHAR_MAP[ch] : ch;
    }
    return out;
  };
  const calcNameNumber = (rawName) => {
    const phon = translitTelugu(rawName);
    const clean = String(phon || '').toUpperCase().replace(/[^A-Z]/g, '');
    if (!clean) return { raw: 0, root: 0, valid: false };
    let sum = 0;
    for (const ch of clean) sum += NAME_NUM_MAP[ch] || 0;
    let root = sum;
    while (root > 9) root = String(root).split('').reduce((a, b) => a + Number(b), 0);
    return { raw: sum, root, valid: true };
  };

  const evalMatchRemedies = (params) => {
    const {
      brideName, groomName, brideNak, groomNak, bridePada, groomPada,
      milan, dk, kujaB, kujaG, kujaCancelled, nadiCancelled, bhakootCancelled,
      sandhi, papaBalanced, syn
    } = params;

    const remedies = [];
    const temples = new Set();
    const pushRem = (id, sev, titleEn, titleTe, actionEn, actionTe, whenEn, whenTe) => {
      remedies.push({ id, sev, titleEn, titleTe, actionEn, actionTe, whenEn, whenTe });
    };

    // 1. Rajju Dosha (critical in South India)
    if (dk?.rajjuDosha) {
      pushRem(
        'rajju', 'high',
        'Rajju Dosha Pariharam', 'రజ్జు దోష పరిహారం (చాలా ముఖ్యం)',
        'Consult an experienced family purohit before fixing the date. Traditional remedies include Maha Mrityunjaya Homam, Shiva–Parvati Kalyanam, and Mangalya Puja with sankalpam.',
        'వివాహ తేదీ ఖరారు చేసే ముందు అనుభవజ్ఞులైన కుటుంబ పురోహితులను సంప్రదించండి. సంప్రదాయ పరిహారాలు: మహా మృత్యుంజయ హోమం, శివపార్వతుల కళ్యాణం మరియు మాంగల్య పూజ.',
        'Before Marriage & Annually', 'వివాహానికి ముందు & ప్రతి సంవత్సరం'
      );
      temples.add('srikalahasti');
      temples.add('tirumala');
    }

    // 2. Nadi Dosha (if uncancelled)
    if (milan?.nadiDosha && !nadiCancelled) {
      pushRem(
        'nadi', 'high',
        'Nadi Dosha Nivarana', 'నాడి దోష నివారణ',
        'Perform Nadi Nivarana / Maha Mrityunjaya Japam and donate grains, clothes, or gold coin (Suvarna Danam) to needy families or temple purohits before marriage.',
        'నాడి నివారణ పూజ / మహా మృత్యుంజయ జపం చేయించి, వివాహానికి ముందు ధాన్యం, వస్త్రాలు లేదా శక్తి మేరకు సువర్ణ దానం చేయండి.',
        'Before Marriage', 'వివాహానికి ముందు'
      );
      temples.add('srikalahasti');
    }

    // 3. Kuja (Mangal) Dosha (if uncancelled)
    if ((kujaB?.hasDosha || kujaG?.hasDosha) && !kujaCancelled) {
      pushRem(
        'kuja', 'mid',
        'Kuja (Mangal) Dosha Pariharam', 'కుజ (మంగళ) దోష పరిహారం',
        'Visit Lord Subrahmanya Swamy or Hanuman shrine on Tuesdays, recite Hanuman Chalisa, donate jaggery & red lentils (kandi pappu). If severe, confirm Kuja Shanti Homam with your purohit (also check Navamsa & age 28+ cancellation).',
        'మంగళవారం సుబ్రహ్మణ్య స్వామి / హనుమాన్ ఆలయాన్ని దర్శించి హనుమాన్ చాలీసా పఠించండి మరియు బెల్లం, కందిపప్పు దానం చేయండి. దోషం ఎక్కువగా ఉంటే పురోహితుల సూచనతో కుజ శాంతి చేయించుకోండి.',
        'Tuesdays (11 or 21 weeks)', 'మంగళవారాలు (11 లేదా 21 వారాలు)'
      );
      temples.add('mopidevi');
    }

    // 4. Bhakoot Dosha (if uncancelled)
    if (milan?.bhakootDosha && !bhakootCancelled) {
      pushRem(
        'bhakoot', 'mid',
        'Bhakoot Dosha Shanti', 'భకూట దోష శాంతి',
        'Perform Navagraha & Lakshmi–Narayana Pooja focusing on both Rashi lords, and donate yellow sweets or white rice on Thursdays/Fridays to build financial and emotional harmony.',
        'ఇద్దరి రాశ్యాధిపతులను బలోపేతం చేసేందుకు నవగ్రహ & లక్ష్మీనారాయణ పూజ చేయండి. గురువారం/శుక్రవారం పసుపు మిఠాయి లేదా బియ్యం దానం చేయడం శుభం.',
        'Thursdays / Fridays', 'గురువారం / శుక్రవారం'
      );
      temples.add('kanakadurga');
    }

    // 5. Gana Mismatch
    if (milan?.ganaMismatch) {
      pushRem(
        'gana', 'mid',
        'Gana Mismatch Harmony', 'గణ దోష సమన్వయం',
        'Perform Gana Shanti & Shiva–Parvati Aradhana on Mondays. Practice calm listening and patience during disagreements — strong Navamsa & Graha Maitri easily overcome Gana differences.',
        'సోమవారం శివపార్వతుల ఆరాధన మరియు గణ శాంతి చేయించండి. విభేదాల సమయంలో ఓపికతో మాట్లాడుకుంటే గణ వ్యత్యాసం తేలిగ్గా తొలగిపోతుంది.',
        'Mondays / Pradosham', 'సోమవారం / ప్రదోషం'
      );
    }

    // 6. Vedha Dosha
    if (dk?.vedhaDosha) {
      pushRem(
        'vedha', 'mid',
        'Vedha Nakshatra Shanti', 'వేధ నక్షత్ర శాంతి',
        'Recite Vishnu Sahasranamam on Saturdays or perform simple Nakshatra Shanti archana for both birth stars at your local temple.',
        'ఇద్దరి జన్మ నక్షత్రాల పేరుతో ఆలయంలో నక్షత్ర శాంతి అర్చన చేయించండి మరియు శనివారం విష్ణు సహస్రనామం పారాయణం చేయండి.',
        'Birth Star Days', 'జన్మ నక్షత్ర దినాలు'
      );
      temples.add('tirumala');
    }

    // 7. Papashamya Imbalance
    if (papaBalanced === false) {
      pushRem(
        'papashamya', 'mid',
        'Papashamya Balance Remedy', 'పాపసామ్య సమతుల్యత పరిహారం',
        'Light a sesame oil lamp at Navagraha/Shani shrine on Saturdays and participate in Annadanam (food charity) together.',
        'శనివారం నవగ్రహ / శని దేవుని వద్ద నువ్వుల నూనె దీపం వెలిగించి, ఇద్దరూ కలిసి అన్నదానం చేయడం మంచిది.',
        'Saturdays', 'శనివారాలు'
      );
      temples.add('tirumala');
    }

    // 8. Dasha Sandhi
    if (sandhi?.hasSandhi) {
      pushRem(
        'sandhi', 'mid',
        'Dasha Sandhi Precaution', 'దశ సంధి శాంతి & జాగ్రత్త',
        'Perform Rudrabhishekam / Ayush Homam prior to the transition window. Where practical, your purohit may suggest choosing a wedding muhurtham slightly after the Mahadasha shift.',
        'దశ మారే సమయానికి ముందు రుద్రాభిషేకం / ఆయుష్ హోమం చేయించండి. వీలైతే మహాదశ మార్పు తర్వాత శుభ ముహూర్తం ఎంచుకోవాలని పురోహితులను అడగండి.',
        'During Sandhi Year', 'దశ సంధి సంవత్సరంలో'
      );
    }

    // 9. Overall low score (<18/36 or <6/10 poruthams)
    if ((milan?.total || 0) < 18 || (dk?.score || 0) < 6) {
      pushRem(
        'lowscore', 'high',
        'Overall Low Compatibility Advice', 'తక్కువ పొంతన — ముఖ్య సూచన',
        'Do not rely solely on 36 Gunas. Have a senior purohit verify Navamsa (D-9), 7th house strength, longevity (Ayush), and family values before proceeding — and perform Swayamvara Parvati / Lakshmi–Narayana Homam if you proceed.',
        'కేవలం 36 గుణాలపైనే నిర్ణయం తీసుకోకుండా నవాంశ (D-9), 7వ భావం, ఆయుష్షు మరియు కుటుంబ అవగాహనను సీనియర్ పురోహితులతో పరిశీలించండి. ముందుకు వెళ్తే స్వయంవర పార్వతీ / లక్ష్మీనారాయణ హోమం శుభం.',
        'Before Final Commitment', 'నిశ్చయతాంబూలానికి ముందు'
      );
      temples.add('kanakadurga');
    }

    // Temple directory (authentic Andhra/Telangana/South Indian shrines)
    const TEMPLE_BOOK = {
      srikalahasti: { en: 'Srikalahasti Temple (Rahu–Ketu–Kuja Shanti)', te: 'శ్రీకాళహస్తి ఆలయం (రాహు-కేతు & దోష శాంతి)' },
      mopidevi:     { en: 'Mopidevi Subrahmanya Swamy (Kuja & Marriage Blessings)', te: 'మోపిదేవి సుబ్రహ్మణ్య స్వామి (కుజ దోష నివారణ)' },
      kanakadurga:  { en: 'Kanaka Durga Temple, Vijayawada (Family Harmony & Grace)', te: 'విజయవాడ కనకదుర్గమ్మ (కుటుంబ సౌఖ్యం & అనుగ్రహం)' },
      tirumala:     { en: 'Tirumala Sri Venkateswara Swamy (Overall Shanti & Longevity)', te: 'తిరుమల శ్రీ వేంకటేశ్వర స్వామి (సర్వ దోష శాంతి & ఆయురారోగ్యం)' }
    };
    const templeList = (temples.size ? [...temples] : ['tirumala', 'kanakadurga']).map((k) => TEMPLE_BOOK[k]);

    // Name Correction & Vyavaharika Nama (Calling Name) Compatibility
    const npB = getNakProfile(brideNak);
    const npG = getNakProfile(groomNak);
    const bPadaIdx = bridePada >= 1 && bridePada <= 4 ? bridePada - 1 : 0;
    const gPadaIdx = groomPada >= 1 && groomPada <= 4 ? groomPada - 1 : 0;
    const numB = calcNameNumber(brideName);
    const numG = calcNameNumber(groomName);
    const namesCompatible = (numB.valid && numG.valid)
      ? (numB.root === numG.root || (NAME_FRIENDS[numB.root] || []).includes(numG.root))
      : null;

    // Suggest friendly Target Numbers for calling-name / spelling tuning (Chaldean)
    const targetNums = numG.valid ? (NAME_FRIENDS[numG.root] || [1, 3, 5, 6]).slice(0, 3) : [1, 3, 6];
    const targetLabelEn = targetNums.map((n) => `${n} (${NAME_PLANET[n][0]})`).join(', ');
    const targetLabelTe = targetNums.map((n) => `${n} (${NAME_PLANET[n][1]})`).join(', ');

    const nameGuide = {
      brideNum: numB,
      groomNum: numG,
      bridePlanetEn: NAME_PLANET[numB.root]?.[0] || '—',
      bridePlanetTe: NAME_PLANET[numB.root]?.[1] || '—',
      groomPlanetEn: NAME_PLANET[numG.root]?.[0] || '—',
      groomPlanetTe: NAME_PLANET[numG.root]?.[1] || '—',
      compatible: namesCompatible,
      // Traditional Pelli Peru (calling name) letters based on Groom's star + Bride's lucky star syllables
      brideLuckySylEn: npB.syl[bPadaIdx],
      brideLuckySylTe: npB.sylTe[bPadaIdx],
      groomLuckySylEn: npG.syl[gPadaIdx],
      groomLuckySylTe: npG.sylTe[gPadaIdx],
      pelliPeruLettersEn: [...new Set([npG.syl[0], npG.syl[1], npB.syl[bPadaIdx], 'Sri', 'Lakshmi'])].slice(0, 5),
      pelliPeruLettersTe: [...new Set([npG.sylTe[0], npG.sylTe[1], npB.sylTe[bPadaIdx], 'శ్రీ', 'లక్ష్మి'])].slice(0, 5),
      targetLabelEn,
      targetLabelTe,
      adviceEn: namesCompatible === false
        ? `Current spelling vibrations (${numB.root} & ${numG.root}) are slightly contrasting. Remember: changing a name does NOT erase birth-chart doshas (which come from birth time/Moon), but harmonizing a calling name (Vyavaharika Nama) or minor spelling/middle-initial adjustment toward ${targetLabelEn} is traditionally used for smoother everyday communication and Andhra “Pelli Peru” harmony.`
        : `Name vibrations are already friendly! Changing a name is never required to fix birth-chart doshas, though traditional Andhra/Telugu families sometimes choose an auspicious post-marriage calling name (Pelli Peru) starting with ${npG.syl[0]} / ${npG.syl[1]} or ${npB.syl[bPadaIdx]}.`,
      adviceTe: namesCompatible === false
        ? `ప్రస్తుత పేరు సంఖ్యలు (${numB.root} & ${numG.root}) కొంచెం భిన్నంగా ఉన్నాయి. ముఖ్య గమనిక: పేరు మార్చడం వల్ల జన్మ జాతక దోషాలు పోవు — కానీ రోజువారీ పిలుపు పేరు (వ్యవహారిక నామం / పెళ్లి పేరు) ను ${targetLabelTe} సంఖ్యలకు అనుకూలంగా లేదా చిన్న అక్షర మార్పుతో పెట్టుకోవడం శుభకరంగా భావిస్తారు.`
        : `ఇద్దరి పేరు సంఖ్యలు అనుకూలంగానే ఉన్నాయి! పేరు మార్చాల్సిన అవసరం లేదు — తెలుగు సంప్రదాయం ప్రకారం వివాహం తర్వాత శుభ పిలుపు పేరు (పెళ్లి పేరు) కావాలనుకుంటే ${npG.sylTe[0]} / ${npG.sylTe[1]} / ${npB.sylTe[bPadaIdx]} అక్షరాలతో ప్రారంభించవచ్చు.`
    };

    const hasMismatch = remedies.length > 0;
    const severity = remedies.some((r) => r.sev === 'high') ? 'high' : remedies.length ? 'mid' : 'clear';
    return { hasMismatch, severity, remedies, templeList, nameGuide };
  };

  // =========================================================================
  // #10 Strict Unbiased Match Decision (Reject if Incompatible — Zero Bias!)
  // =========================================================================
  const evaluateMatchDecision = (params) => {
    const {
      milan, dk, kujaB, kujaG, kujaCancelled, nadiCancelled, bhakootCancelled,
      brideChart, groomChart, papaB, papaG, syn
    } = params;
    const reasons = [];
    const addReason = (id, en, te) => reasons.push({ id, en, te });

    // Check Jupiter mitigation on single-sided Kuja Dosha
    const hasJupMitigation = (ch) => {
      if (!ch?.bodies) return false;
      const j = ch.bodies.find((x) => x.id === 'jupiter');
      const m = ch.bodies.find((x) => x.id === 'mars');
      if (!j || !m) return false;
      return [1, 5, 7, 9].includes(norm12(m.rashiIdx - j.rashiIdx) + 1);
    };
    const kujaSingleUnmitigated = (kujaB?.hasDosha !== kujaG?.hasDosha) && !kujaCancelled
      && !(kujaB?.hasDosha && (kujaB?.ownOrExalted || hasJupMitigation(brideChart)))
      && !(kujaG?.hasDosha && (kujaG?.ownOrExalted || hasJupMitigation(groomChart)));

    if ((milan?.total || 0) < 18) {
      addReason('low_guna', `Ashtakoota score is only ${milan.total}/36 (minimum 18/36 required classically).`, `అష్టకూట స్కోర్ కేవలం ${milan.total}/36 మాత్రమే (కనీసం 18/36 అవసరం).`);
    }
    if (dk?.rajjuDosha) {
      addReason('rajju', 'Rajju Dosha present (same Rajju group) — major South Indian rejection factor.', 'రజ్జు దోషం ఉంది (ఒకే రజ్జు వర్గం) — దక్షిణ భారత సంప్రదాయంలో ఇది ప్రధాన తిరస్కరణ కారణం.');
    }
    if (milan?.nadiDosha && !nadiCancelled) {
      addReason('nadi', 'Uncancelled Nadi Dosha (same Nadi with no classical exception).', 'రద్దు కాని నాడి దోషం ఉంది (ఒకే నాడి, శాస్త్ర రద్దు వర్తించలేదు).');
    }
    if (kujaSingleUnmitigated) {
      addReason('kuja', 'Uncancelled single-sided Kuja (Mangal) Dosha without Mars dignity or Jupiter mitigation.', 'ఒకరికే రద్దు కాని కుజ దోషం ఉంది (స్వక్షేత్రం/ఉచ్చ లేదా గురు దృష్టి సమన్వయం లేదు).');
    }
    if ((dk?.score || 0) < 5) {
      addReason('low_porutham', `Dashakoota is only ${dk.score}/10 Poruthams (minimum 5/10 required).`, `దశకూట పొంతనలు కేవలం ${dk.score}/10 మాత్రమే (కనీసం 5/10 అవసరం).`);
    }
    const papaGap = (papaG?.total || 0) - (papaB?.total || 0);
    if (papaGap < -4.0) {
      addReason('papashamya', `Severe Papashamya imbalance (Bride ${papaB.total} vs Groom ${papaG.total} malefic points).`, `తీవ్ర పాపసామ్య అసమతుల్యత (వధువు ${papaB.total} vs వరుడు ${papaG.total} దోష బిందువులు).`);
    }

    // Reject if ANY major hard disqualifier fails (zero sugar-coating!)
    const rejected = reasons.length > 0;
    const isHighPriority = !rejected && milan.total >= 28 && dk.score >= 7 && (syn?.index || 0) >= 74 && !(milan.bhakootDosha && !bhakootCancelled);

    const strengths = [];
    if (!rejected) {
      strengths.push({ en: `${milan.total}/36 Ashtakoota Gunas`, te: `${milan.total}/36 అష్టకూట గుణాలు` });
      strengths.push({ en: `${dk.score}/10 Dashakoota Poruthams`, te: `${dk.score}/10 దశకూట పొంతనలు` });
      if (!dk.rajjuDosha) strengths.push({ en: 'Rajju Clear (Auspicious)', te: 'రజ్జు పొంతన శుభం' });
      if (!kujaB?.hasDosha && !kujaG?.hasDosha) strengths.push({ en: 'No Kuja Dosha', te: 'కుజ దోషం లేదు' });
      else if (kujaCancelled) strengths.push({ en: 'Kuja Dosha Mutually Balanced', te: 'కుజ దోషం సమన్వయం' });
    }

    return {
      decision: rejected ? 'reject' : 'accept',
      priority: rejected ? 'rejected' : isHighPriority ? 'high' : 'normal',
      reasons,
      strengths,
      headlineEn: rejected ? 'NOT RECOMMENDED — Match Rejected'
        : isHighPriority ? 'HIGH PRIORITY MATCH — Strongly Approved ★'
        : 'COMPATIBLE MATCH — Approved for Marriage ✓',
      headlineTe: rejected ? 'వివాహానికి అనుకూలం కాదు — తిరస్కరించబడింది ✕'
        : isHighPriority ? 'అత్యుత్తమ శుభ పొంతన — వివాహానికి అత్యధిక ప్రాధాన్యత ★'
        : 'వివాహానికి అనుకూలం — శుభ పొంతన ఆమోదించబడింది ✓',
      summaryEn: rejected
        ? `Based strictly on classical Vedic & South Indian Porutham rules, this match fails ${reasons.length} critical compatibility check${reasons.length > 1 ? 's' : ''}. We do not recommend proceeding without an independent review by a senior family purohit.`
        : isHighPriority
          ? 'Both horoscopes align powerfully across Ashtakoota, Dashakoota, Rajju, and Kuja balance. Reserve auspicious Engagement & Marriage dates and event bookings early — peak dates fill fast!'
          : 'No critical disqualifiers found. Review the recommended auspicious Engagement & Marriage dates below and confirm final Lagnam with your family purohit.',
      summaryTe: rejected
        ? `శాస్త్రీయ వేద & దక్షిణ భారత పొంతన నియమాల ప్రకారం ఈ జత ${reasons.length} ముఖ్యమైన పరీక్షల్లో విఫలమైంది. అనుభవజ్ఞులైన సీనియర్ పురోహితుల ప్రత్యక్ష పరిశీలన లేకుండా ముందుకు వెళ్ళడం సూచించబడదు.`
        : isHighPriority
          ? 'అష్టకూట, దశకూట, రజ్జు మరియు కుజ సమన్వయం అన్నీ అత్యుత్తమంగా ఉన్నాయి! శుభ ముహూర్తాలలో వివాహాలు ఎక్కువగా ఉంటాయి కాబట్టి వేదిక, టెంట్లు & క్యాటరింగ్ ముందే బుక్ చేసుకోండి.'
          : 'ప్రధాన తిరస్కరణ దోషాలు ఏవీ లేవు. దిగువ సూచించిన నిశ్చితార్థం & వివాహ శుభ తేదీలను పరిశీలించి మీ పురోహితులతో తుది లగ్నం ఖరారు చేయండి.'
    };
  };

  // =========================================================================
  // #11 Live Dual-Partner Engagement & Marriage Muhurtham Scanner (180 days)
  // =========================================================================
  const WEDDING_NAK_SET = new Set([3, 4, 9, 11, 12, 14, 16, 18, 20, 25, 26]); // Rohini, Mrigashira, Magha, U.Phalguni, Hasta, Swati, Anuradha, Moola, U.Ashadha, U.Bhadra, Revati
  const ENG_NAK_SET = new Set([0, 3, 4, 6, 7, 11, 12, 14, 16, 20, 21, 22, 25, 26]);
  const AVOID_TITHI = new Set([3, 7, 8, 13, 14, 18, 22, 23, 28, 29]); // 4th/8th/9th/14th/Amavasya/Pournami strict filter
  const SHUBHA_MASAM_WED = new Set(['Magha', 'Phalguna', 'Chaitra', 'Vaisakha', 'Jyeshtha', 'Sravana', 'Margasira']);
  const GOOD_TARA_SET = new Set([2, 4, 6, 8, 9]);
  const WD_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const WD_TE = ['ఆదివారం', 'సోమవారం', 'మంగళవారం', 'బుధవారం', 'గురువారం', 'శుక్రవారం', 'శనివారం'];
  const MON_EN = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const MON_TE = ['జన','ఫిబ్ర','మార్చి','ఏప్రి','మే','జూన్','జూలై','ఆగ','సెప్టె','అక్టో','నవం','డిసె'];

  const parseClockRange = (str) => {
    const m = String(str || '').match(/(\d{1,2}):(\d{2})\s*(AM|PM)\s*[–-]\s*(\d{1,2}):(\d{2})\s*(AM|PM)/i);
    if (!m) return null;
    const toMin = (hh, mm, ap) => {
      let h = Number(hh) % 12;
      if (ap.toUpperCase() === 'PM') h += 12;
      return h * 60 + Number(mm);
    };
    return [toMin(m[1], m[2], m[3]), toMin(m[4], m[5], m[6])];
  };
  const overlaps = (a, b) => a && b && a[0] < b[1] && b[0] < a[1];

  const pickGoodHoraWindow = (hora, dayInfo, isMarriage) => {
    const rahu = parseClockRange(dayInfo.rh);
    const yama = parseClockRange(dayInfo.ym);
    const list = (hora?.day || []).filter((h) => {
      const hr = [h.startMins, h.endMins];
      if (overlaps(hr, rahu) || overlaps(hr, yama)) return false;
      if (isMarriage) return h.startMins >= 420 && h.startMins <= 690 && h.quality === 'good'; // 7:00 AM – 11:30 AM
      return h.startMins >= 510 && h.startMins <= 990 && h.quality === 'good'; // 8:30 AM – 4:30 PM
    });
    if (list.length) return list[0].range;
    const fallback = (hora?.day || []).find((h) => !overlaps([h.startMins, h.endMins], rahu) && !overlaps([h.startMins, h.endMins], yama));
    return fallback ? fallback.range : (isMarriage ? '8:30 AM – 10:15 AM' : '10:00 AM – 11:30 AM');
  };

  const findCoupleMuhurthams = (engine, brideRashi, brideNak, groomRashi, groomNak, startDate, loc) => {
    if (!engine) return { engagement: [], marriage: [], highPriority: [], peakCount: 0 };
    const start = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate() + 3);
    const engStrict = [], wedStrict = [];
    const engFlex = [], wedFlex = [];

    for (let i = 0; i < 365; i += 1) {
      const dObj = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
      const y = dObj.getFullYear(), m = dObj.getMonth() + 1, d = dObj.getDate();
      const wd = dObj.getDay();
      if (wd === 2 || wd === 6) continue; // Avoid Tue & Sat for Telugu weddings/engagements

      const dayInfo = engine.computeDay(y, m, d, loc);
      if (AVOID_TITHI.has(dayInfo.ti)) continue;

      const mom = engine.computeMoment(y, m, d, 9, 0, loc);
      const dayNak = dayInfo.ni;
      const dayMoonR = mom.moonRashiIdx;

      const tB = (((dayNak - brideNak + 27) % 27) % 9) + 1;
      const tG = (((dayNak - groomNak + 27) % 27) % 9) + 1;
      const taraStrict = GOOD_TARA_SET.has(tB) && GOOD_TARA_SET.has(tG);
      const taraFlex = (tB !== 3 && tB !== 5 && tB !== 7) && (tG !== 3 && tG !== 5 && tG !== 7);
      if (!taraFlex) continue;

      const cB = norm12(dayMoonR - brideRashi) + 1;
      const cG = norm12(dayMoonR - groomRashi) + 1;
      if (cB === 8 || cG === 8) continue; // Never allow Ashtama Chandra!
      const chandraStrict = cB !== 12 && cG !== 12;

      const goodDay = [1, 3, 4, 5].includes(wd); // Mon, Wed, Thu, Fri
      const shuklaBonus = dayInfo.pk === 'Shukla' ? 2 : 0;
      const chandraBonus = ([1, 3, 6, 7, 10, 11].includes(cB) ? 1 : 0) + ([1, 3, 6, 7, 10, 11].includes(cG) ? 1 : 0);
      const masamBonus = SHUBHA_MASAM_WED.has(dayInfo.ms) ? 2 : 0;
      const key = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const labelEn = `${d} ${MON_EN[m - 1]} ${y} (${WD_EN[wd]})`;
      const labelTe = `${d} ${MON_TE[m - 1]} ${y} (${WD_TE[wd]})`;
      const isStrict = taraStrict && chandraStrict;

      if (ENG_NAK_SET.has(dayNak) && i <= 210) {
        const score = (isStrict ? 4 : 2) + (goodDay ? 2 : 0) + shuklaBonus + chandraBonus;
        const entry = { key, dateMs: dObj.getTime(), y, m, d, wd, labelEn, labelTe, dayInfo, score, isHigh: isStrict && score >= 9, peakDemand: [0, 3, 4, 5].includes(wd) && dayInfo.pk === 'Shukla' };
        if (isStrict) engStrict.push(entry); else engFlex.push(entry);
      }
      if (WEDDING_NAK_SET.has(dayNak) && i >= 14) {
        const score = (isStrict ? 4 : 2) + (goodDay ? 2 : 0) + shuklaBonus + chandraBonus + masamBonus;
        const entry = { key, dateMs: dObj.getTime(), y, m, d, wd, labelEn, labelTe, dayInfo, score, isHigh: isStrict && score >= 10, peakDemand: masamBonus > 0 && [0, 3, 4, 5].includes(wd) };
        if (isStrict) wedStrict.push(entry); else wedFlex.push(entry);
      }
    }

    const engPool = engStrict.length >= 3 ? engStrict : [...engStrict, ...engFlex];
    const wedPool = wedStrict.length >= 4 ? wedStrict : [...wedStrict, ...wedFlex];

    const enrich = (item, isMarriage) => {
      const hora = engine.computeHora(item.y, item.m, item.d, loc);
      return {
        key: item.key,
        dateMs: item.dateMs,
        labelEn: item.labelEn,
        labelTe: item.labelTe,
        tithiEn: `${item.dayInfo.pk} ${item.dayInfo.t}`,
        tithiTe: `${item.dayInfo.pkt} ${item.dayInfo.tt}`,
        nakEn: item.dayInfo.n,
        nakTe: item.dayInfo.nt,
        masamEn: item.dayInfo.ms,
        masamTe: item.dayInfo.mst,
        timeWindow: pickGoodHoraWindow(hora, item.dayInfo, isMarriage),
        rahuEn: item.dayInfo.rh,
        rahuTe: item.dayInfo.rhTe,
        score: item.score,
        isHigh: item.isHigh,
        peakDemand: item.peakDemand,
        kind: isMarriage ? 'marriage' : 'engagement'
      };
    };

    const engagement = engPool.sort((a, b) => (b.score - a.score) || (a.dateMs - b.dateMs)).slice(0, 4).sort((a, b) => a.dateMs - b.dateMs).map((x) => enrich(x, false));
    const minWedMs = engagement[0] ? engagement[0].dateMs + 14 * 86400000 : start.getTime();
    const marriageFiltered = wedPool.filter((x) => x.dateMs >= minWedMs);
    const marriage = (marriageFiltered.length >= 3 ? marriageFiltered : wedPool)
      .sort((a, b) => (b.score - a.score) || (a.dateMs - b.dateMs))
      .slice(0, 5)
      .sort((a, b) => a.dateMs - b.dateMs)
      .map((x) => enrich(x, true));

    const highPriority = [...marriage.filter((x) => x.isHigh), ...engagement.filter((x) => x.isHigh)]
      .sort((a, b) => (b.score - a.score) || (a.dateMs - b.dateMs))
      .slice(0, 3);
    if (!highPriority.length && marriage[0]) highPriority.push({ ...marriage[0], isHigh: true });

    return {
      engagement,
      marriage,
      highPriority,
      peakCount: wedPool.filter((x) => x.peakDemand).length + engPool.filter((x) => x.peakDemand).length
    };
  };

  window.HUSSAIN_VEDIC_ENGINE = {
    VIM_ORDER,
    PLANET_PROFILE,
    NAK_PROFILES,
    UGADI_KANDAYA,
    KANDAYA_YEARS,
    getNakProfile,
    getYearlyKandaya,
    getDignity,
    vargaSign,
    computeVimshottari,
    computeAntardashas,
    computePratyantardashas,
    computeAshtakavarga,
    computeBhavaChalit,
    computeGocharaTransits,
    computeVargottama,
    computeAspects,
    computePlanetStrength,
    computePapashamya,
    evalCoupleCharts,
    evalMatchCancellations,
    evalMatchRemedies,
    evaluateMatchDecision,
    findCoupleMuhurthams,
    calcNameNumber,
    NAME_FRIENDS,
    NAME_PLANET,
    getPeriodPhalalu,
    detectYogas,
    detectDoshas,
    generatePredictions,
    suggestPariharams,
    computeSadeSati,
    checkDashaSandhi
  };
})();
