/* ==========================================================================
   THE HUSSAIN — 2027 South Indian Venkatrama-Style Telugu Panchangam Calendar
   Full daily Tithi, Nakshatram, Yogam, Karanam, Sunrise/Sunset (Mudinepalli),
   Rahu Kalam, Yamagandam, Gulika Kalam, Durmuhurtham, Festivals & Muhurthams.
   ========================================================================== */

(() => {
  'use strict';

  const MONTHS = [
    { en: 'JANUARY', te: 'జనవరి', shortEn: 'Jan', shortTe: 'జన' },
    { en: 'FEBRUARY', te: 'ఫిబ్రవరి', shortEn: 'Feb', shortTe: 'ఫిబ్ర' },
    { en: 'MARCH', te: 'మార్చి', shortEn: 'Mar', shortTe: 'మార్చి' },
    { en: 'APRIL', te: 'ఏప్రిల్', shortEn: 'Apr', shortTe: 'ఏప్రిల్' },
    { en: 'MAY', te: 'మే', shortEn: 'May', shortTe: 'మే' },
    { en: 'JUNE', te: 'జూన్', shortEn: 'Jun', shortTe: 'జూన్' },
    { en: 'JULY', te: 'జూలై', shortEn: 'Jul', shortTe: 'జూలై' },
    { en: 'AUGUST', te: 'ఆగస్టు', shortEn: 'Aug', shortTe: 'ఆగస్టు' },
    { en: 'SEPTEMBER', te: 'సెప్టెంబర్', shortEn: 'Sep', shortTe: 'సెప్టెం' },
    { en: 'OCTOBER', te: 'అక్టోబర్', shortEn: 'Oct', shortTe: 'అక్టో' },
    { en: 'NOVEMBER', te: 'నవంబర్', shortEn: 'Nov', shortTe: 'నవం' },
    { en: 'DECEMBER', te: 'డిసెంబర్', shortEn: 'Dec', shortTe: 'డిసె' }
  ];

  const WD_META = [
    { en: 'SUN', te: 'ఆది', color: '#dc2626', rahuTe: 'సా.4:30 – 6:00', rahuEn: '4:30 – 6:00 PM' },
    { en: 'MON', te: 'సోమ', color: '#1e3a5f', rahuTe: 'ఉ.7:30 – 9:00', rahuEn: '7:30 – 9:00 AM' },
    { en: 'TUE', te: 'మంగళ', color: '#b91c1c', rahuTe: 'మ.3:00 – 4:30', rahuEn: '3:00 – 4:30 PM' },
    { en: 'WED', te: 'బుధ', color: '#0f766e', rahuTe: 'మ.12:00 – 1:30', rahuEn: '12:00 – 1:30 PM' },
    { en: 'THU', te: 'గురు', color: '#1d4ed8', rahuTe: 'మ.1:30 – 3:00', rahuEn: '1:30 – 3:00 PM' },
    { en: 'FRI', te: 'శుక్ర', color: '#6b21a8', rahuTe: 'ఉ.10:30 – 12:00', rahuEn: '10:30 – 12:00 PM' },
    { en: 'SAT', te: 'శని', color: '#1e293b', rahuTe: 'ఉ.9:00 – 10:30', rahuEn: '9:00 – 10:30 AM' }
  ];

  const WD_FULL_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const WD_FULL_TE = ['ఆదివారం', 'సోమవారం', 'మంగళవారం', 'బుధవారం', 'గురువారం', 'శుక్రవారం', 'శనివారం'];

  // Verified 2027 Marriage Muhurthams, Gruhapravesam & Andhra Pradesh Festivals
  const BASE_EVENTS = {
    '2027-01-01': [{ type: 'housewarming', titleEn: 'Gruhapravesam', titleTe: 'గృహప్రవేశం' }, { type: 'festival', titleEn: 'New Year Day', titleTe: 'ఆంగ్ల సంవత్సరాది' }],
    '2027-01-14': [{ type: 'festival', titleEn: 'Bhogi / Makara Sankramanam', titleTe: 'భోగి' }, { type: 'housewarming', titleEn: 'Gruhapravesam', titleTe: 'గృహప్రవేశం' }],
    '2027-01-15': [{ type: 'festival', titleEn: 'Makara Sankranti', titleTe: 'మకర సంక్రాంతి' }, { type: 'housewarming', titleEn: 'Gruhapravesam', titleTe: 'గృహప్రవేశం' }],
    '2027-01-16': [{ type: 'festival', titleEn: 'Kanuma', titleTe: 'కనుమ' }],
    '2027-01-17': [{ type: 'festival', titleEn: 'Mukkanuma', titleTe: 'ముక్కనుమ' }],
    '2027-01-19': [{ type: 'housewarming', titleEn: 'Gruhapravesam', titleTe: 'గృహప్రవేశం' }],
    '2027-01-20': [{ type: 'housewarming', titleEn: 'Gruhapravesam', titleTe: 'గృహప్రవేశం' }],
    '2027-01-26': [{ type: 'festival', titleEn: 'Republic Day', titleTe: 'గణతంత్ర దినోత్సవం' }],

    '2027-02-09': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }],
    '2027-02-10': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }, { type: 'housewarming', titleEn: 'Gruhapravesam', titleTe: 'గృహప్రవేశం' }],
    '2027-02-11': [{ type: 'housewarming', titleEn: 'Gruhapravesam', titleTe: 'గృహప్రవేశం' }],
    '2027-02-14': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }],
    '2027-02-15': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }, { type: 'housewarming', titleEn: 'Gruhapravesam', titleTe: 'గృహప్రవేశం' }],
    '2027-02-22': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }, { type: 'housewarming', titleEn: 'Gruhapravesam', titleTe: 'గృహప్రవేశం' }],
    '2027-02-24': [{ type: 'housewarming', titleEn: 'Gruhapravesam', titleTe: 'గృహప్రవేశం' }],
    '2027-02-25': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }, { type: 'housewarming', titleEn: 'Gruhapravesam', titleTe: 'గృహప్రవేశం' }],
    '2027-02-26': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }],
    '2027-02-27': [{ type: 'housewarming', titleEn: 'Gruhapravesam', titleTe: 'గృహప్రవేశం' }],

    '2027-03-01': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }],
    '2027-03-02': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }],
    '2027-03-03': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }, { type: 'housewarming', titleEn: 'Gruhapravesam', titleTe: 'గృహప్రవేశం' }],
    '2027-03-04': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }, { type: 'housewarming', titleEn: 'Gruhapravesam', titleTe: 'గృహప్రవేశం' }],
    '2027-03-06': [{ type: 'festival', titleEn: 'Maha Shivaratri', titleTe: 'మహా శివరాత్రి' }],
    '2027-03-10': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }, { type: 'housewarming', titleEn: 'Gruhapravesam', titleTe: 'గృహప్రవేశం', time: '03:53 PM – 12:50 AM' }],
    '2027-03-11': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }, { type: 'housewarming', titleEn: 'Gruhapravesam', titleTe: 'గృహప్రవేశం' }],
    '2027-03-15': [{ type: 'housewarming', titleEn: 'Gruhapravesam', titleTe: 'గృహప్రవేశం' }],
    '2027-03-22': [{ type: 'festival', titleEn: 'Holi (Kamuni Punnami)', titleTe: 'హోలీ (కాముని పున్నమి)' }, { type: 'housewarming', titleEn: 'Gruhapravesam', titleTe: 'గృహప్రవేశం', time: '04:14 PM – 08:46 PM' }],
    '2027-03-24': [{ type: 'housewarming', titleEn: 'Gruhapravesam', titleTe: 'గృహప్రవేశం', time: '06:17 AM – 09:15 AM' }],
    '2027-03-26': [{ type: 'housewarming', titleEn: 'Gruhapravesam', titleTe: 'గృహప్రవేశం' }],
    '2027-03-27': [{ type: 'housewarming', titleEn: 'Gruhapravesam', titleTe: 'గృహప్రవేశం' }],
    '2027-03-31': [{ type: 'housewarming', titleEn: 'Gruhapravesam', titleTe: 'గృహప్రవేశం', time: '10:17 PM onwards' }],

    '2027-04-01': [{ type: 'housewarming', titleEn: 'Gruhapravesam', titleTe: 'గృహప్రవేశం', time: '06:11 AM – 09:26 AM' }],
    '2027-04-07': [{ type: 'festival', titleEn: 'Ugadi (Telugu New Year)', titleTe: 'ఉగాది (ప్లవంగ నామ)' }],
    '2027-04-15': [{ type: 'festival', titleEn: 'Sri Rama Navami', titleTe: 'శ్రీరామ నవమి' }],
    '2027-04-18': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }],
    '2027-04-21': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }],
    '2027-04-23': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }],
    '2027-04-24': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }],
    '2027-04-25': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }],
    '2027-04-26': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }],
    '2027-04-27': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }],
    '2027-04-28': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }],

    '2027-05-02': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }],
    '2027-05-03': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }],
    '2027-05-04': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }],
    '2027-05-07': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }, { type: 'housewarming', titleEn: 'Gruhapravesam', titleTe: 'గృహప్రవేశం' }],
    '2027-05-08': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }, { type: 'housewarming', titleEn: 'Gruhapravesam', titleTe: 'గృహప్రవేశం' }],
    '2027-05-09': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }],
    '2027-05-13': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }],
    '2027-05-14': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }],
    '2027-05-15': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }, { type: 'housewarming', titleEn: 'Gruhapravesam', titleTe: 'గృహప్రవేశం', time: '12:00 PM onwards' }],
    '2027-05-16': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }],
    '2027-05-17': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }, { type: 'housewarming', titleEn: 'Gruhapravesam', titleTe: 'గృహప్రవేశం', time: '04:29 PM onwards' }],
    '2027-05-18': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }],
    '2027-05-19': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }],
    '2027-05-20': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }, { type: 'housewarming', titleEn: 'Gruhapravesam', titleTe: 'గృహప్రవేశం', time: '04:29 PM onwards' }],
    '2027-05-21': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }, { type: 'housewarming', titleEn: 'Gruhapravesam', titleTe: 'గృహప్రవేశం', time: '05:43 AM – 02:51 PM' }],
    '2027-05-22': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }],
    '2027-05-23': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }],
    '2027-05-24': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }, { type: 'housewarming', titleEn: 'Gruhapravesam', titleTe: 'గృహప్రవేశం' }],
    '2027-05-25': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }],
    '2027-05-29': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }],
    '2027-05-31': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }, { type: 'housewarming', titleEn: 'Gruhapravesam', titleTe: 'గృహప్రవేశం' }],

    '2027-06-01': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }],
    '2027-06-05': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }, { type: 'housewarming', titleEn: 'Gruhapravesam', titleTe: 'గృహప్రవేశం' }],
    '2027-06-06': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }],
    '2027-06-09': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }],
    '2027-06-10': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }],
    '2027-06-11': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }],
    '2027-06-12': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }],
    '2027-06-13': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }],
    '2027-06-14': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }, { type: 'housewarming', titleEn: 'Gruhapravesam', titleTe: 'గృహప్రవేశం', time: '05:41 AM – 05:28 PM' }],
    '2027-06-15': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }],
    '2027-06-16': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }, { type: 'housewarming', titleEn: 'Gruhapravesam', titleTe: 'గృహప్రవేశం', time: '07:44 PM onwards' }],
    '2027-06-17': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }],
    '2027-06-18': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }],
    '2027-06-19': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }],
    '2027-06-20': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }],
    '2027-06-21': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }, { type: 'housewarming', titleEn: 'Gruhapravesam', titleTe: 'గృహప్రవేశం', time: '07:52 AM onwards' }],
    '2027-06-22': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }],
    '2027-06-26': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }, { type: 'housewarming', titleEn: 'Gruhapravesam', titleTe: 'గృహప్రవేశం', time: '07:23 PM – 09:52 PM' }],
    '2027-06-27': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }],
    '2027-06-28': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }],

    '2027-07-01': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }],
    '2027-07-07': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }],
    '2027-07-08': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }],
    '2027-07-09': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }],
    '2027-07-10': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }],
    '2027-07-11': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }],
    '2027-07-12': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }],
    '2027-07-13': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }],

    '2027-08-13': [{ type: 'festival', titleEn: 'Varalakshmi Vratam', titleTe: 'వరలక్ష్మీ వ్రతం' }],
    '2027-08-15': [{ type: 'festival', titleEn: 'Independence Day', titleTe: 'స్వాతంత్ర్య దినోత్సవం' }],

    '2027-09-04': [{ type: 'festival', titleEn: 'Vinayaka Chavithi', titleTe: 'వినాయక చవితి' }],

    '2027-10-02': [{ type: 'festival', titleEn: 'Gandhi Jayanti', titleTe: 'గాంధీ జయంతి' }],
    '2027-10-07': [{ type: 'festival', titleEn: 'Durgashtami', titleTe: 'దుర్గాష్టమి' }],
    '2027-10-09': [{ type: 'festival', titleEn: 'Vijayadashami (Dasara)', titleTe: 'విజయదశమి (దసరా)' }],
    '2027-10-28': [{ type: 'festival', titleEn: 'Naraka Chaturdashi', titleTe: 'నరక చతుర్దశి' }],
    '2027-10-29': [{ type: 'festival', titleEn: 'Deepavali', titleTe: 'దీపావళి' }],

    '2027-11-01': [{ type: 'housewarming', titleEn: 'Gruhapravesam', titleTe: 'గృహప్రవేశం', time: '06:14 AM – 09:58 AM' }],
    '2027-11-10': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }, { type: 'housewarming', titleEn: 'Gruhapravesam', titleTe: 'గృహప్రవేశం', time: '06:18 AM – 09:12 AM' }],
    '2027-11-11': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }, { type: 'housewarming', titleEn: 'Gruhapravesam', titleTe: 'గృహప్రవేశం', time: '10:08 AM onwards' }],
    '2027-11-12': [{ type: 'housewarming', titleEn: 'Gruhapravesam', titleTe: 'గృహప్రవేశం', time: '06:19 AM – 07:56 AM' }],
    '2027-11-15': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }, { type: 'housewarming', titleEn: 'Gruhapravesam', titleTe: 'గృహప్రవేశం' }],
    '2027-11-16': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }],
    '2027-11-20': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }],
    '2027-11-21': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }],
    '2027-11-22': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }, { type: 'housewarming', titleEn: 'Gruhapravesam', titleTe: 'గృహప్రవేశం', time: '08:44 PM onwards' }],
    '2027-11-23': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }],
    '2027-11-24': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }],
    '2027-11-25': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }],
    '2027-11-26': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }],
    '2027-11-29': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }],
    '2027-11-30': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }],

    '2027-12-01': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }],
    '2027-12-02': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }, { type: 'housewarming', titleEn: 'Gruhapravesam', titleTe: 'గృహప్రవేశం' }],
    '2027-12-07': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }],
    '2027-12-08': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }],
    '2027-12-09': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }],
    '2027-12-12': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }],
    '2027-12-13': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }],
    '2027-12-14': [{ type: 'marriage', titleEn: 'Marriage Muhurtham', titleTe: 'వివాహ ముహూర్తం' }]
  };

  const LANG_UI = {
    en: {
      all: 'All Days', marriage: 'Marriage', house: 'Gruhapravesam', fest: 'Festivals',
      pournami: 'Pournami', amavasya: 'Amavasya', rahuTitle: 'Rahu Kalam :',
      festHead: 'Festivals & Key Dates', muhHead: 'Auspicious Dates', none: 'None this month',
      tapHint: 'Tap any date for full Panchangam & booking', day: 'Day', rise: 'Rise', set: 'Set',
      weddings: 'Marriage', gruha: 'Gruhapravesam', booked: 'Booked', open: 'Available for Booking',
      bookBtn: 'Book This Date', waBtn: 'Ask / Share on WhatsApp', dur: 'Dur:',
      ekadashi: 'Ekadashi', pournamiFull: 'Pournami', amavasyaFull: 'Amavasya',
      locTitle: 'Choose Your Location', useGps: 'Use My Live GPS Location',
      samvSuffix: '',
      months: ['JANUARY','FEBRUARY','MARCH','APRIL','MAY','JUNE','JULY','AUGUST','SEPTEMBER','OCTOBER','NOVEMBER','DECEMBER'],
      monthsShort: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],
      wd: ['SUN','MON','TUE','WED','THU','FRI','SAT'],
      wdFull: ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']
    },
    te: {
      all: 'అన్నీ', marriage: 'వివాహం', house: 'గృహప్రవేశం', fest: 'పండుగలు',
      pournami: 'పౌర్ణమి', amavasya: 'అమావాస్య', rahuTitle: 'రాహుకాలం :',
      festHead: 'పండుగలు & ముఖ్య తేదీలు', muhHead: 'శుభ ముహూర్తాలు', none: 'ఈ నెలలో లేవు',
      tapHint: 'పూర్తి పంచాంగం కోసం తేదీపై క్లిక్ చేయండి', day: 'తేదీ', rise: 'సూ.ఉ.', set: 'అస్త.',
      weddings: 'వివాహం', gruha: 'గృహప్రవేశం', booked: 'బుక్', open: 'బుకింగ్‌కు అందుబాటులో ఉంది',
      bookBtn: 'ఈ తేదీని బుక్ చేయండి', waBtn: 'వాట్సాప్‌లో షేర్ చేయండి', dur: 'దు:',
      ekadashi: 'ఏకాదశి', pournamiFull: 'పౌర్ణమి', amavasyaFull: 'అమావాస్య',
      locTitle: 'మీ లొకేషన్ ఎంచుకోండి', useGps: 'నా లైవ్ GPS లొకేషన్ వాడండి',
      samvSuffix: ' నామ సంవత్సరం',
      months: ['జనవరి','ఫిబ్రవరి','మార్చి','ఏప్రిల్','మే','జూన్','జూలై','ఆగస్టు','సెప్టెంబర్','అక్టోబర్','నవంబర్','డిసెంబర్'],
      monthsShort: ['జన','ఫిబ్ర','మార్చి','ఏప్రిల్','మే','జూన్','జూలై','ఆగస్టు','సెప్టెం','అక్టో','నవం','డిసె'],
      wd: ['ఆది','సోమ','మంగళ','బుధ','గురు','శుక్ర','శని'],
      wdFull: ['ఆదివారం','సోమవారం','మంగళవారం','బుధవారం','గురువారం','శుక్రవారం','శనివారం']
    },
    hi: {
      all: 'सभी दिन', marriage: 'विवाह', house: 'गृहप्रवेश', fest: 'त्यौहार',
      pournami: 'पूर्णिमा', amavasya: 'अमावस्या', rahuTitle: 'राहुकाल :',
      festHead: 'त्यौहार और प्रमुख तिथियाँ', muhHead: 'शुभ मुहूर्त', none: 'इस माह नहीं',
      tapHint: 'पूर्ण पंचांग और बुकिंग के लिए तिथि पर क्लिक करें', day: 'तिथि', rise: 'उदय', set: 'अस्त',
      weddings: 'विवाह', gruha: 'गृहप्रवेश', booked: 'बुक', open: 'बुकिंग हेतु उपलब्ध',
      bookBtn: 'यह तिथि बुक करें', waBtn: 'व्हाट्सएप पर पूछें', dur: 'दुर्मु:',
      ekadashi: 'एकादशी', pournamiFull: 'पूर्णिमा', amavasyaFull: 'अमावस्या',
      locTitle: 'अपना स्थान चुनें', useGps: 'मेरा लाइव GPS स्थान उपयोग करें',
      samvSuffix: '',
      months: ['जनवरी','फ़रवरी','मार्च','अप्रैल','मई','जून','जुलाई','अगस्त','सितंबर','अक्टूबर','नवंबर','दिसंबर'],
      monthsShort: ['जन','फ़र','मार्च','अप्र','मई','जून','जुल','अग','सित','अक्टू','नव','दिस'],
      wd: ['रवि','सोम','मंगल','बुध','गुरु','शुक्र','शनि'],
      wdFull: ['रविवार','सोमवार','मंगलवार','बुधवार','गुरुवार','शुक्रवार','शनिवार']
    },
    ta: {
      all: 'அனைத்தும்', marriage: 'திருமணம்', house: 'கிரஹப்பிரவேசம்', fest: 'பண்டிகைகள்',
      pournami: 'பௌர்ணமி', amavasya: 'அமாவாசை', rahuTitle: 'ராகு காலம் :',
      festHead: 'பண்டிகைகள் & முக்கிய நாட்கள்', muhHead: 'சுப முகூர்த்தங்கள்', none: 'இம்மாதம் இல்லை',
      tapHint: 'முழு பஞ்சாங்கம் & முன்பதிவுக்கு தேதியைத் தொடவும்', day: 'தேதி', rise: 'உதயம்', set: 'மறைவு',
      weddings: 'திருமணம்', gruha: 'கிரஹப்பிரவேசம்', booked: 'முன்பதிவு', open: 'முன்பதிவுக்கு உள்ளது',
      bookBtn: 'இந்த தேதியை பதிவு செய்க', waBtn: 'வாட்ஸ்அப்', dur: 'து:',
      ekadashi: 'ஏகாதசி', pournamiFull: 'பௌர்ணமி', amavasyaFull: 'அமாவாசை',
      locTitle: 'இடத்தைத் தேர்ந்தெடுக்கவும்', useGps: 'என் நேரடி GPS இடத்தைப் பயன்படுத்து',
      samvSuffix: '',
      months: ['ஜனவரி','பிப்ரவரி','மார்ச்','ஏப்ரல்','மே','ஜூன்','ஜூலை','ஆகஸ்ட்','செப்டம்பர்','அக்டோபர்','நவம்பர்','டிசம்பர்'],
      monthsShort: ['ஜன','பிப்','மார்','ஏப்','மே','ஜூன்','ஜூலை','ஆக','செப்','அக்','நவ','டிச'],
      wd: ['ஞாயி','திங்','செவ்','புத','வியா','வெள்','சனி'],
      wdFull: ['ஞாயிறு','திங்கள்','செவ்வாய்','புதன்','வியாழன்','வெள்ளி','சனி']
    },
    kn: {
      all: 'ಎಲ್ಲಾ ದಿನ', marriage: 'ಮದುವೆ', house: 'ಗೃಹಪ್ರವೇಶ', fest: 'ಹಬ್ಬಗಳು',
      pournami: 'ಹುಣ್ಣಿಮೆ', amavasya: 'ಅಮಾವಾಸ್ಯೆ', rahuTitle: 'ರಾಹುಕಾಲ :',
      festHead: 'ಹಬ್ಬಗಳು & ಪ್ರಮುಖ ದಿನಗಳು', muhHead: 'ಶುಭ ಮುಹೂರ್ತಗಳು', none: 'ಈ ತಿಂಗಳು ಇಲ್ಲ',
      tapHint: 'ಪೂರ್ಣ ಪಂಚಾಂಗಕ್ಕಾಗಿ ದಿನಾಂಕ ಕ್ಲಿಕ್ ಮಾಡಿ', day: 'ದಿನ', rise: 'ಉದಯ', set: 'ಅಸ್ತ',
      weddings: 'ಮದುವೆ', gruha: 'ಗೃಹಪ್ರವೇಶ', booked: 'ಬುಕ್', open: 'ಬುಕಿಂಗ್‌ಗೆ ಲಭ್ಯ',
      bookBtn: 'ಈ ದಿನಾಂಕ ಬುಕ್ ಮಾಡಿ', waBtn: 'ವಾಟ್ಸಾಪ್', dur: 'ದು:',
      ekadashi: 'ಏಕಾದಶಿ', pournamiFull: 'ಹುಣ್ಣಿಮೆ', amavasyaFull: 'ಅಮಾವಾಸ್ಯೆ',
      locTitle: 'ನಿಮ್ಮ ಸ್ಥಳ ಆಯ್ಕೆಮಾಡಿ', useGps: 'ನನ್ನ ಲೈವ್ GPS ಸ್ಥಳ ಬಳಸಿ',
      samvSuffix: '',
      months: ['ಜನವರಿ','ಫೆಬ್ರವರಿ','ಮಾರ್ಚ್','ಏಪ್ರಿಲ್','ಮೇ','ಜೂನ್','ಜೂಲೈ','ಆಗಸ್ಟ್','ಸೆಪ್ಟೆಂಬರ್','ಅಕ್ಟೋಬರ್','ನವೆಂಬರ್','ಡಿಸೆಂಬರ್'],
      monthsShort: ['ಜನ','ಫೆಬ್ರ','ಮಾರ್ಚ್','ಏಪ್ರಿ','ಮೇ','ಜೂನ್','ಜೂಲೈ','ಆಗ','ಸೆಪ್ಟೆ','ಅಕ್ಟೋ','ನವೆ','ಡಿಸೆ'],
      wd: ['ಭಾನು','ಸೋಮ','ಮಂಗಳ','ಬುಧ','ಗುರು','ಶುಕ್ರ','ಶನಿ'],
      wdFull: ['ಭಾನುವಾರ','ಸೋಮವಾರ','ಮಂಗಳವಾರ','ಬುಧವಾರ','ಗುರುವಾರ','ಶುಕ್ರವಾರ','ಶನಿವಾರ']
    },
    ml: {
      all: 'എല്ലാ ദിനം', marriage: 'വിവാഹം', house: 'ഗൃഹപ്രവേശം', fest: 'ഉത്സവങ്ങൾ',
      pournami: 'പൗർണ്ണമി', amavasya: 'അമാവാസി', rahuTitle: 'രാഹുകാലം :',
      festHead: 'ഉത്സവങ്ങളും പ്രധാന ദിനങ്ങളും', muhHead: 'ശുഭ മുഹൂർത്തങ്ങൾ', none: 'ഈ മാസം ഇല്ല',
      tapHint: 'പൂർണ്ണ പഞ്ചാംഗത്തിന് തീയതിയിൽ ക്ലിക്ക് ചെയ്യുക', day: 'ദിനം', rise: 'ഉദയം', set: 'അസ്ത',
      weddings: 'വിവാഹം', gruha: 'ഗൃഹപ്രവേശം', booked: 'ബുക്ക്', open: 'ബുക്കിംഗിന് ലഭ്യം',
      bookBtn: 'ഈ തീയതി ബുക്ക് ചെയ്യുക', waBtn: 'വാട്ട്‌സ്ആപ്പ്', dur: 'ദു:',
      ekadashi: 'ഏകാദശി', pournamiFull: 'പൗർണ്ണമി', amavasyaFull: 'അമാവാസി',
      locTitle: 'സ്ഥലം തിരഞ്ഞെടുക്കുക', useGps: 'എന്റെ ലൈവ് GPS സ്ഥലം ഉപയോഗിക്കുക',
      samvSuffix: '',
      months: ['ജനുവരി','ഫെബ്രുവരി','മാർച്ച്','ഏപ്രിൽ','മേയ്','ജൂൺ','ജൂലൈ','ഓഗസ്റ്റ്','സെപ്റ്റംബർ','ഒക്ടോബർ','നവംബർ','ഡിസംബർ'],
      monthsShort: ['ജനു','ഫെബ്രു','മാർ','ഏപ്രി','മേയ്','ജൂൺ','ജൂലൈ','ഓഗ','സെപ്','ഒക്ടോ','നവം','ഡിസ'],
      wd: ['ഞായ','തിങ്ക','ചൊവ്വ','ബുധ','വ്യാഴ','വെള്ളി','ശനി'],
      wdFull: ['ഞായറാഴ്ച','തിങ്കളാഴ്ച','ചൊവ്വാഴ്ച','ബുധനാഴ്ച','വ്യാഴാഴ്ച','വെള്ളിയാഴ്ച','ശനിയാഴ്ച']
    }
  };

  // Crisp Inline Vector SVG Icons
  const SVG_ICONS = {
    fullMoon: '<svg class="vk-svg-icon" width="15" height="15" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="#fef08a" stroke="#b45309" stroke-width="2.2"/></svg>',
    newMoon: '<svg class="vk-svg-icon" width="15" height="15" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="#1e293b" stroke="#64748b" stroke-width="1.5"/></svg>',
    marriage: '<svg class="vk-svg-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#b45309" stroke-width="2.2" aria-hidden="true"><circle cx="9" cy="14" r="5" fill="#fde68a"/><circle cx="15" cy="14" r="5" fill="#fde68a" fill-opacity="0.7"/><path d="M12 4l1.4 2.6L12 9.2 10.6 6.6 12 4z" fill="#dc2626" stroke="none"/></svg>',
    house: '<svg class="vk-svg-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#047857" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11l9-8 9 8" fill="#a7f3d0"/><path d="M5 10v10h14V10"/><path d="M10 20v-5h4v5" fill="#047857"/></svg>',
    fest: '<svg class="vk-svg-icon" width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3c2 3.2 4 5.2 4 8a4 4 0 1 1-8 0c0-2.8 2-4.8 4-8z" fill="#fbbf24" stroke="#b45309" stroke-width="1.4"/><path d="M4 16c2 4 14 4 16 0H4z" fill="#991b1b"/></svg>',
    spark: '<svg class="vk-svg-icon" width="15" height="15" viewBox="0 0 24 24" fill="#fde047" aria-hidden="true"><path d="M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4L12 2z"/></svg>',
    pin: '<svg class="vk-svg-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>'
  };

  const LOC_STORAGE_KEY = 'thehussain_panch_loc_v1';
  const getEngine = () => window.HUSSAIN_PANCHANGAM_ENGINE;
  const pad = (n) => String(n).padStart(2, '0');
  const getLang = () => {
    const l = document.documentElement.lang || 'en';
    return LANG_UI[l] ? l : 'en';
  };
  const getUi = () => LANG_UI[getLang()];
  const fmtKey = (y, m, d) => `${y}-${pad(m + 1)}-${pad(d)}`;

  const loadSavedLocation = () => {
    const engine = getEngine();
    try {
      const raw = localStorage.getItem(LOC_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (typeof parsed.lat === 'number' && typeof parsed.lon === 'number' && typeof parsed.tz === 'number') {
          return parsed;
        }
      }
    } catch { /* ignore */ }
    // Smart default matching browser timezone (never silently forced to Mudinepalli)
    const browserTz = engine.getBrowserTzHours();
    const match = engine.CITIES.find((c) => Math.abs(c.tz - browserTz) < 0.1) || engine.CITIES[0];
    return { ...match, source: 'auto-tz' };
  };

  let activeLocation = null;
  let locStatusMsg = '';
  let monthPanchCache = {};

  const saveLocation = (loc) => {
    activeLocation = loc;
    try { localStorage.setItem(LOC_STORAGE_KEY, JSON.stringify(loc)); } catch { /* ignore */ }
    const headerLbl = document.getElementById('headerLocLabel');
    if (headerLbl) headerLbl.textContent = loc.label;
  };

  const reverseGeocodeLabel = async (lat, lon, lang) => {
    const engine = getEngine();
    const nearest = engine.nearestCity(lat, lon);
    const fallback = nearest.distKm <= 35 ? nearest.city.label : `${lang === 'te' ? 'మీ ప్రాంతం' : 'Near'} ${nearest.city.label}`;
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 4000);
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}&zoom=10&accept-language=en`,
        { signal: ctrl.signal }
      );
      clearTimeout(timer);
      if (!res.ok) return fallback;
      const data = await res.json();
      const addr = data?.address || {};
      const town = addr.town || addr.city || addr.village || addr.county || addr.state_district || '';
      const state = addr.state || '';
      if (town && state) return `${town}, ${state}`;
      if (town) return town;
    } catch { /* offline / rate-limited fallback */ }
    return fallback;
  };

  const detectByIp = async () => {
    const engine = getEngine();
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 3500);
      const res = await fetch('https://ipwho.is/', { signal: ctrl.signal });
      clearTimeout(timer);
      if (!res.ok) return null;
      const data = await res.json();
      if (!data?.success || typeof data.latitude !== 'number' || typeof data.longitude !== 'number') return null;
      const tz = engine.getBrowserTzHours();
      const label = [data.city, data.region].filter(Boolean).join(', ') || engine.nearestCity(data.latitude, data.longitude).city.label;
      return { id: 'ip', label, lat: data.latitude, lon: data.longitude, tz, source: 'ip', ts: Date.now() };
    } catch {
      return null;
    }
  };

  const requestLiveGps = (onSuccess, onStatus) => {
    const engine = getEngine();
    const lang = getLang();

    const fallbackToIp = async () => {
      const ipLoc = await detectByIp();
      if (ipLoc) {
        saveLocation(ipLoc);
        onSuccess?.();
        return true;
      }
      return false;
    };

    if (!navigator.geolocation) {
      fallbackToIp().then((ok) => {
        if (!ok) onStatus?.(lang === 'te' ? 'మీ బ్రౌజర్ GPS లొకేషన్‌కు సపోర్ట్ చేయదు.' : 'Geolocation is not supported in this browser.');
      });
      return;
    }
    onStatus?.(lang === 'te' ? 'మీ లైవ్ లొకేషన్ గుర్తిస్తున్నాము…' : 'Detecting your live location…');
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        const tz = engine.getBrowserTzHours();
        const label = await reverseGeocodeLabel(lat, lon, lang);
        saveLocation({ id: 'gps', label, lat, lon, tz, source: 'gps', ts: Date.now() });
        onSuccess?.();
      },
      async () => {
        const ok = await fallbackToIp();
        if (!ok) {
          onStatus?.(lang === 'te' ? 'లొకేషన్ అనుమతి నిరాకరించబడింది. నగరాన్ని ఎంచుకోండి.' : 'Location permission denied. Please choose a city.');
        }
      },
      { enableHighAccuracy: false, timeout: 6000, maximumAge: 300000 }
    );
  };

  const ensureLocationDialog = (onChange) => {
    let dlg = document.getElementById('locPickerDialog');
    if (!dlg) {
      dlg = document.createElement('dialog');
      dlg.id = 'locPickerDialog';
      dlg.className = 'loc-dialog';
      dlg.setAttribute('closedby', 'any');
      dlg.setAttribute('aria-labelledby', 'locDialogTitle');
      document.body.appendChild(dlg);
      if (!('closedBy' in HTMLDialogElement.prototype)) {
        dlg.addEventListener('click', (event) => {
          if (event.target !== dlg) return;
          const r = dlg.getBoundingClientRect();
          if (event.clientY < r.top || event.clientY > r.top + r.height || event.clientX < r.left || event.clientX > r.left + r.width) {
            dlg.close();
          }
        });
      }
    }
    const engine = getEngine();
    const lang = getLang();
    dlg.innerHTML = `
      <div class="loc-dialog__head">
        <h3 id="locDialogTitle">${lang === 'te' ? 'మీ లొకేషన్ ఎంచుకోండి' : 'Choose Your Location'}</h3>
        <button type="button" class="panch-sheet__close" id="closeLocDlg" aria-label="Close">×</button>
      </div>
      <div class="loc-dialog__body">
        <div class="loc-dialog__current">
          <strong>📍 ${activeLocation.label}</strong>
          <span>${activeLocation.lat.toFixed(2)}°, ${activeLocation.lon.toFixed(2)}° · ${engine.formatTz(activeLocation.tz)}${activeLocation.source === 'gps' ? (lang === 'te' ? ' · లైవ్ GPS' : ' · Live GPS') : activeLocation.source === 'ip' ? (lang === 'te' ? ' · నెట్‌వర్క్ లొకేషన్' : ' · Approx. Network Location') : ''}</span>
        </div>
        <button type="button" class="btn btn--gold btn--full" id="modalGpsBtn">
          ${lang === 'te' ? '📍 నా లైవ్ GPS లొకేషన్ వాడండి' : '📍 Use My Live GPS Location'}
        </button>
        <div id="modalLocStatus" style="font-size:0.78rem;color:var(--green-800);font-weight:600;min-height:0;">${locStatusMsg}</div>
        <div class="loc-dialog__grid">
          ${engine.CITIES.map((c) => `
            <button type="button" class="loc-city-btn ${activeLocation.id === c.id ? 'is-active' : ''}" data-pick-city="${c.id}">
              ${c.label}
            </button>`).join('')}
        </div>
      </div>`;

    dlg.querySelector('#closeLocDlg')?.addEventListener('click', () => dlg.close());
    dlg.querySelectorAll('[data-pick-city]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const picked = engine.CITIES.find((c) => c.id === btn.dataset.pickCity);
        if (!picked) return;
        locStatusMsg = '';
        saveLocation({ ...picked, source: 'city' });
        dlg.close();
        onChange();
      });
    });
    dlg.querySelector('#modalGpsBtn')?.addEventListener('click', () => {
      const st = dlg.querySelector('#modalLocStatus');
      requestLiveGps(
        () => {
          locStatusMsg = '';
          dlg.close();
          onChange();
        },
        (msg) => {
          if (st) st.textContent = msg;
        }
      );
    });
    return dlg;
  };

  const getPanch = (key) => monthPanchCache[key] || null;

  const getCustomOverrides = () => {
    let cfg = window.HUSSAIN_ACTIVE_CONFIG || window.HUSSAIN_SITE_DATA || {};
    if (!window.HUSSAIN_ACTIVE_CONFIG) {
      try {
        const saved = localStorage.getItem('thehussain_site_config_v1');
        if (saved) cfg = JSON.parse(saved);
      } catch { /* ignore */ }
    }
    return {
      bookedDates: Array.isArray(cfg.muhurtham?.bookedDates) ? cfg.muhurtham.bookedDates : [],
      customDates: Array.isArray(cfg.muhurtham?.customDates) ? cfg.muhurtham.customDates : []
    };
  };

  const buildEventMap = (year, month1Based, monthPanch) => {
    const engine = getEngine();
    // For 2027, use verified curated Marriage & Gruhapravesam list + auto festivals.
    // For EVERY other year (forever!), auto-derive festivals + indicative muhurthams live.
    const includeAutoMuh = year !== 2027;
    const map = engine.deriveMonthEvents(year, month1Based, monthPanch, includeAutoMuh);
    if (year === 2027) {
      const prefix = `2027-${pad(month1Based)}-`;
      Object.entries(BASE_EVENTS).forEach(([k, list]) => {
        if (!k.startsWith(prefix)) return;
        if (!map[k]) map[k] = [];
        list.forEach((e) => {
          if (e.type !== 'festival' && !map[k].some((x) => x.titleEn === e.titleEn)) {
            map[k].push({ ...e });
          }
        });
      });
    }
    const { customDates } = getCustomOverrides();
    customDates.forEach((c) => {
      if (!c?.date || !c?.title) return;
      if (!map[c.date]) map[c.date] = [];
      map[c.date].push({
        type: c.type || 'marriage',
        titleEn: c.title,
        titleTe: c.titleTe || c.title,
        time: c.time || ''
      });
    });
    return map;
  };

  const ensureDayDialog = () => {
    let dlg = document.getElementById('panchDayDialog');
    if (!dlg) {
      dlg = document.createElement('dialog');
      dlg.id = 'panchDayDialog';
      dlg.className = 'panch-dialog';
      dlg.setAttribute('closedby', 'any');
      dlg.setAttribute('aria-labelledby', 'panchDialogTitle');
      document.body.appendChild(dlg);
      if (!('closedBy' in HTMLDialogElement.prototype)) {
        dlg.addEventListener('click', (event) => {
          if (event.target !== dlg) return;
          const r = dlg.getBoundingClientRect();
          if (event.clientY < r.top || event.clientY > r.top + r.height || event.clientX < r.left || event.clientX > r.left + r.width) {
            dlg.close();
          }
        });
      }
    }
    return dlg;
  };

  const openDayModal = (key, eventMap, bookedSet) => {
    const lang = getLang();
    const ui = getUi();
    const p = getPanch(key);
    if (!p) return;
    const [y, m, d] = key.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    const wd = dt.getDay();
    const wdLabel = lang === 'te' ? WD_FULL_TE[wd] : WD_FULL_EN[wd];
    const mName = lang === 'te' ? MONTHS[m - 1].te : MONTHS[m - 1].en;
    const evs = eventMap[key] || [];
    const isBooked = bookedSet.has(key);

    const autoObs = [];
    if (p.ti === 14) autoObs.push({ type: 'festival', titleEn: 'Pournami (Full Moon)', titleTe: 'పౌర్ణమి (○ పూర్ణిమ)' });
    if (p.ti === 29) autoObs.push({ type: 'festival', titleEn: 'Amavasya (New Moon)', titleTe: 'అమావాస్య (● అమా)' });
    if (p.ti === 10 || p.ti === 25) autoObs.push({ type: 'festival', titleEn: `${p.pk} Ekadashi`, titleTe: `${p.pkt === 'శుక్ల పక్షం' ? 'శు.' : 'బ.'} ఏకాదశి` });
    if (p.ti === 12 || p.ti === 27) autoObs.push({ type: 'festival', titleEn: 'Pradosham', titleTe: 'ప్రదోషం' });
    if (p.ti === 28) autoObs.push({ type: 'festival', titleEn: 'Masa Shivaratri', titleTe: 'మాస శివరాత్రి' });
    if (p.ti === 18) autoObs.push({ type: 'festival', titleEn: 'Sankashti Chaturthi', titleTe: 'సంకష్టహర చతుర్థి' });

    const allObs = [...evs, ...autoObs];
    const b = (window.HUSSAIN_ACTIVE_CONFIG || window.HUSSAIN_SITE_DATA || {}).brand || {};
    const waDigits = b.owner1Digits || '919642425999';
    const waText = [
      `Namaskaram! Checking availability at *The Hussain* for:`,
      `*Date:* ${wdLabel}, ${d} ${MONTHS[m - 1].en} ${y}`,
      `*Panchangam:* ${p.ms} ${p.pk} ${p.t} · ${p.n}`,
      evs.length ? `*Occasion:* ${evs.map((e) => e.titleEn).join(', ')}` : null,
      '',
      'Please share availability & package quote!'
    ].filter(Boolean).join('\n');

    const dlg = ensureDayDialog();
    dlg.innerHTML = `
      <div class="panch-sheet">
        <div class="panch-sheet__head" style="background: ${WD_META[wd].color}">
          <div>
            <span class="panch-sheet__samv">${p.syt} · ${p.sy} | ${p.mst} (${p.ms})</span>
            <h3 id="panchDialogTitle">${d} ${mName} ${y} — ${wdLabel}</h3>
          </div>
          <button type="button" class="panch-sheet__close" id="closePanchDlg" aria-label="Close">×</button>
        </div>

        <div class="panch-sheet__body">
          <div class="panch-status-row">
            <span class="panch-pill ${isBooked ? 'is-booked' : 'is-open'}">
              ${isBooked ? (lang === 'te' ? 'బుక్ అయింది' : ui.booked) : (lang === 'te' ? 'బుకింగ్‌కు అందుబాటులో ఉంది' : ui.open)}
            </span>
            ${p.moon === 'full' ? `<span class="panch-pill is-moon">${SVG_ICONS.fullMoon} ${ui.pournami}</span>` : ''}
            ${p.moon === 'new' ? `<span class="panch-pill is-moon">${SVG_ICONS.newMoon} ${ui.amavasya}</span>` : ''}
          </div>

          <div class="panch-sheet__actions" style="margin-bottom: 0.95rem;">
            <button type="button" class="btn btn--maroon" id="panchBookBtn">
              ${isBooked ? (lang === 'te' ? 'వేరే స్లాట్ కోసం అడగండి' : 'Request Alternate Slot') : ui.bookBtn}
            </button>
            <a href="https://wa.me/${encodeURIComponent(waDigits)}?text=${encodeURIComponent(waText)}" target="_blank" rel="noopener noreferrer" class="btn btn--whatsapp">
              ${ui.waBtn}
            </a>
          </div>

          ${allObs.length ? `
            <div class="panch-tags">
              ${allObs.map((o) => `<span class="panch-tag panch-tag--${o.type}">${lang === 'te' ? o.titleTe : o.titleEn}${o.time ? ` · ${o.time}` : ''}</span>`).join('')}
            </div>` : ''}

          <div class="panch-table">
            <div class="panch-row"><span>${lang === 'te' ? 'తెలుగు మాసం / పక్షం' : 'Masam / Paksham'}</span><strong>${p.mst} (${p.ms}) — ${p.pkt} (${p.pk})</strong></div>
            <div class="panch-row"><span>${lang === 'te' ? 'తిథి' : 'Tithi'}</span><strong>${p.tt} (${p.t})${p.te ? ` — till ${p.te}` : ''}</strong></div>
            <div class="panch-row"><span>${lang === 'te' ? 'నక్షత్రం' : 'Nakshatram'}</span><strong>${p.nt} (${p.n})${p.ne ? ` — till ${p.ne}` : ''}</strong></div>
            <div class="panch-row"><span>${lang === 'te' ? 'యోగం' : 'Yogam'}</span><strong>${p.yt} (${p.y})</strong></div>
            <div class="panch-row"><span>${lang === 'te' ? 'కరణం' : 'Karanam'}</span><strong>${p.kt} (${p.k})</strong></div>
          </div>

          <div class="panch-timings">
            <div><small>${lang === 'te' ? 'సూర్యోదయం' : 'Sunrise'}</small><strong>${p.sr}</strong></div>
            <div><small>${lang === 'te' ? 'సూర్యాస్తమయం' : 'Sunset'}</small><strong>${p.ss}</strong></div>
            <div class="is-warn"><small>${lang === 'te' ? 'రాహుకాలం' : 'Rahu Kalam'}</small><strong>${p.rh}</strong></div>
            <div><small>${lang === 'te' ? 'యమగండం' : 'Yamagandam'}</small><strong>${p.ym}</strong></div>
            <div><small>${lang === 'te' ? 'గుళిక కాలం' : 'Gulika Kalam'}</small><strong>${p.gl}</strong></div>
            <div class="is-warn"><small>${lang === 'te' ? 'దుర్ముహూర్తం' : 'Durmuhurtham'}</small><strong>${p.dm}</strong></div>
          </div>
          <p class="panch-sheet__note">${lang === 'te'
            ? `${activeLocation.label} (${activeLocation.lat.toFixed(2)}°, ${activeLocation.lon.toFixed(2)}°, ${getEngine().formatTz(activeLocation.tz)}) ఆధారంగా గణించబడింది. ఖచ్చితమైన లగ్నం కోసం మీ పురోహితులను సంప్రదించండి.`
            : `Calculated live for ${activeLocation.label} (${activeLocation.lat.toFixed(2)}°, ${activeLocation.lon.toFixed(2)}°, ${getEngine().formatTz(activeLocation.tz)}). Confirm exact Lagnam & timing with your family purohit.`}</p>
        </div>
      </div>`;

    dlg.querySelector('#closePanchDlg')?.addEventListener('click', () => dlg.close());
    dlg.querySelector('#panchBookBtn')?.addEventListener('click', () => {
      dlg.close();
      const dateInput = document.getElementById('d2Date');
      const eventSel = document.getElementById('d2Event');
      const msgInput = document.getElementById('d2Message');
      const eventTypeVal = evs.some((e) => e.type === 'marriage')
        ? 'Wedding'
        : evs.some((e) => e.type === 'housewarming')
          ? 'Family Function'
          : 'Wedding';
      const noteText = `Checking availability for ${key} (${p.ms} ${p.pk} ${p.t})${evs.length ? ' — ' + evs.map((e) => e.titleEn).join(', ') : ''}. Please share catering, tent & stage package details.`;

      if (dateInput && eventSel && msgInput) {
        dateInput.value = key;
        eventSel.value = eventTypeVal;
        msgInput.value = noteText;
        document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
        setTimeout(() => document.getElementById('d2Name')?.focus({ preventScroll: true }), 450);
      } else {
        const params = new URLSearchParams({ date: key, type: eventTypeVal, note: noteText });
        window.location.href = `index.html?${params.toString()}#contact`;
      }
    });
    dlg.showModal();
  };

  const init = () => {
    const mount = document.getElementById('muhurthamApp');
    const engine = getEngine();
    if (!mount || !engine) return;

    activeLocation = loadSavedLocation();
    const headerLocBtn = document.getElementById('headerLocBtn');
    const headerLocLbl = document.getElementById('headerLocLabel');
    if (headerLocLbl) headerLocLbl.textContent = activeLocation.label;
    headerLocBtn?.addEventListener('click', () => {
      ensureLocationDialog(render).showModal();
    });

    const today = new Date();
    let currentYear = Math.min(2100, Math.max(1950, today.getFullYear()));
    let currentMonth = today.getMonth();
    let activeFilter = 'all';

    // #11 Tara Bala / Chandrabala bridge from astrology.html (?nak=0..26&rashi=0..11)
    let taraNakIdx = null;
    let taraRashiIdx = null;
    let onlyTaraMatch = false;
    try {
      const qs = new URLSearchParams(window.location.search || '');
      const nParam = qs.get('nak');
      const rParam = qs.get('rashi');
      if (nParam !== null && nParam !== '' && Number.isFinite(Number(nParam))) {
        taraNakIdx = ((Number(nParam) % 27) + 27) % 27;
        onlyTaraMatch = true;
      }
      if (rParam !== null && rParam !== '' && Number.isFinite(Number(rParam))) {
        taraRashiIdx = ((Number(rParam) % 12) + 12) % 12;
      }
    } catch { /* ignore */ }
    const GOOD_TARA = new Set([2, 4, 6, 8, 9]);
    const isTaraGood = (dayNakIdx) => {
      if (taraNakIdx === null || typeof dayNakIdx !== 'number') return false;
      const taraNum = (((dayNakIdx - taraNakIdx + 27) % 27) % 9) + 1;
      return GOOD_TARA.has(taraNum);
    };

    const render = () => {
      const lang = getLang();
      const ui = getUi();
      const mInfo = MONTHS[currentMonth];
      const mDisplay = ui.months[currentMonth];
      const mShort = ui.monthsShort[currentMonth];
      const { bookedDates } = getCustomOverrides();
      const bookedSet = new Set(bookedDates);
      const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

      // Dynamically calculate all days of this month & year for the USER's exact location & timezone
      monthPanchCache = engine.computeMonth(currentYear, currentMonth + 1, activeLocation);
      const eventMap = buildEventMap(currentYear, currentMonth + 1, monthPanchCache);

      // Determine Masam span & Samvatsaram for header box
      const firstP = getPanch(fmtKey(currentYear, currentMonth, 1));
      const lastP = getPanch(fmtKey(currentYear, currentMonth, daysInMonth));
      const masamSpanTe = firstP && lastP ? (firstP.mst === lastP.mst ? firstP.mst : `${firstP.mst} – ${lastP.mst}`) : '';
      const masamSpanEn = firstP && lastP ? (firstP.ms === lastP.ms ? firstP.ms : `${firstP.ms} – ${lastP.ms}`) : '';
      const samvLine = firstP && lastP ? (firstP.syt === lastP.syt ? `${firstP.syt}${ui.samvSuffix}` : `${firstP.syt} – ${lastP.syt}`) : '';

      // Sunrise/Sunset table (1, 11, 21, last)
      const srDays = [1, 11, 21, Math.min(31, daysInMonth)].filter((v, i, a) => a.indexOf(v) === i && v <= daysInMonth);
      const srRows = srDays.map((day) => {
        const dp = getPanch(fmtKey(currentYear, currentMonth, day));
        return dp ? `<tr><td>${day}</td><td>${dp.sr.replace(' AM', '')}</td><td>${dp.ss.replace(' PM', '')}</td></tr>` : '';
      }).join('');

      // Festivals + special observances list (classic left yellow column)
      const monthPrefix = `${currentYear}-${pad(currentMonth + 1)}-`;
      const festLines = [];
      for (let d = 1; d <= daysInMonth; d += 1) {
        const key = fmtKey(currentYear, currentMonth, d);
        const p = getPanch(key);
        const evs = eventMap[key] || [];
        evs.filter((e) => e.type === 'festival').forEach((e) => {
          festLines.push({ day: d, key, label: lang === 'te' ? e.titleTe : e.titleEn, kind: 'festival' });
        });
        if (p?.ti === 14) festLines.push({ day: d, key, label: ui.pournamiFull, kind: 'moon' });
        if (p?.ti === 29) festLines.push({ day: d, key, label: ui.amavasyaFull, kind: 'moon' });
        if (p?.ti === 10 || p?.ti === 25) festLines.push({ day: d, key, label: ui.ekadashi, kind: 'vrat' });
      }
      const marrDays = Object.entries(eventMap)
        .filter(([k, list]) => k.startsWith(monthPrefix) && list.some((e) => e.type === 'marriage'))
        .map(([k]) => Number(k.split('-')[2]))
        .sort((a, b) => a - b);
      const houseDays = Object.entries(eventMap)
        .filter(([k, list]) => k.startsWith(monthPrefix) && list.some((e) => e.type === 'housewarming'))
        .map(([k]) => Number(k.split('-')[2]))
        .sort((a, b) => a - b);

      // Build weekday -> array of days aligned into classic 5 columns (like Venkatrama sheet)
      const byWd = Array.from({ length: 7 }, () => []);
      for (let d = 1; d <= daysInMonth; d += 1) {
        const wd = new Date(currentYear, currentMonth, d).getDay();
        byWd[wd].push(d);
      }

      const maxCols = 5;
      const matchesFilter = (key) => {
        const p = getPanch(key);
        const typeOk = activeFilter === 'all' || (eventMap[key] || []).some((e) => e.type === activeFilter);
        const taraOk = !onlyTaraMatch || taraNakIdx === null || (p && isTaraGood(p.ni));
        return typeOk && taraOk;
      };

      const renderCell = (d, wd) => {
        if (!d) return `<td class="vk-cell is-empty"></td>`;
        const key = fmtKey(currentYear, currentMonth, d);
        const p = getPanch(key);
        const evs = eventMap[key] || [];
        const hasFest = evs.some((e) => e.type === 'festival');
        const hasMarr = evs.some((e) => e.type === 'marriage');
        const hasHouse = evs.some((e) => e.type === 'housewarming');
        const isBooked = bookedSet.has(key);
        const isRed = wd === 0 || hasFest;
        const dim = !matchesFilter(key);
        const taraHit = taraNakIdx !== null && p && isTaraGood(p.ni);
        const prevP = d > 1 ? getPanch(fmtKey(currentYear, currentMonth, d - 1)) : null;
        const masamChanged = prevP && p && prevP.ms !== p.ms;

        return `
          <td class="vk-cell ${hasMarr ? 'is-marriage' : ''} ${hasHouse && !hasMarr ? 'is-house' : ''} ${taraHit ? 'is-tara-good' : ''} ${isBooked ? 'is-booked' : ''} ${dim ? 'is-dim' : ''}">
            <button type="button" class="vk-day-btn" data-open-day="${key}" title="${ui.tapHint}">
              <div class="vk-day-top">
                <span class="vk-badges">
                  ${p?.moon === 'full' ? SVG_ICONS.fullMoon : ''}
                  ${p?.moon === 'new' ? SVG_ICONS.newMoon : ''}
                  ${masamChanged ? `<span class="vk-masam-tag">${lang === 'te' ? p.mst : p.ms.slice(0, 6)}</span>` : ''}
                  ${hasMarr ? SVG_ICONS.marriage : ''}
                  ${hasHouse ? SVG_ICONS.house : ''}
                  ${taraHit ? `<span class="vk-tara-dot" title="${lang === 'te' ? 'తారాబలం శుభం' : 'Good Tara Bala'}">★</span>` : ''}
                </span>
                <span class="vk-date ${isRed ? 'is-red' : ''}">${d}</span>
                ${isBooked ? `<span class="vk-booked-dot">${ui.booked}</span>` : ''}
              </div>
              ${p ? `
                <div class="vk-panch-lines">
                  <span>${lang === 'te' ? p.vt : `${p.pk === 'Shukla' ? 'S.' : 'K.'}${p.t.slice(0, 7)} ${p.te.replace(' +1', '*')}`}</span>
                  <span>${lang === 'te' ? p.vn : `${p.n.slice(0, 8)} ${p.ne.replace(' +1', '*')}`}</span>
                  <span class="vk-rahuline">${lang === 'te' ? 'రా:' : 'R:'} ${p.rh.split(' – ')[0].replace(' AM', '').replace(' PM', '')}</span>
                </div>` : ''}
            </button>
          </td>`;
      };

      const rowsHtml = WD_META.map((wm, wd) => {
        const list = byWd[wd];
        const slots = Array.from({ length: maxCols }, (_, colIdx) => list[colIdx] || null);
        const sampleP = list[0] ? getPanch(fmtKey(currentYear, currentMonth, list[0])) : null;
        const dmShort = sampleP ? sampleP.dm.replace(/ AM| PM/g, '') : '';

        return `
          <tr>
            <th class="vk-wd" style="background: ${wm.color}">
              <span class="vk-wd-en">${ui.wd[wd]}</span>
              <span class="vk-wd-te">${lang === 'te' ? wm.en : wm.te}</span>
              <span class="vk-wd-dm">${ui.dur} ${dmShort.split(',')[0]}</span>
            </th>
            ${wd === 0 ? `
              <td rowspan="4" class="vk-fest-panel">
                <div class="vk-fest-head">${SVG_ICONS.fest} <span>${ui.festHead}</span></div>
                <ul class="vk-fest-list">
                  ${festLines.map((f) => `<li class="is-${f.kind}" data-open-day="${f.key}"><span class="vk-fest-chip is-${f.kind}">${f.day}</span><span>${f.label}</span></li>`).join('')}
                </ul>
              </td>` : ''}
            ${wd === 4 ? `
              <td rowspan="3" class="vk-muh-panel">
                <div class="vk-fest-head">${SVG_ICONS.spark} <span>${ui.muhHead}</span></div>
                <div class="vk-muh-box">
                  <strong>${SVG_ICONS.marriage} ${ui.weddings} (${marrDays.length})</strong>
                  ${marrDays.length
                    ? `<div class="vk-muh-chips">${marrDays.map((d) => `<button type="button" class="vk-date-chip" data-open-day="${fmtKey(currentYear, currentMonth, d)}">${d}</button>`).join('')}</div>`
                    : `<p style="margin:0.2rem 0 0;color:#78716c">${ui.none}</p>`}
                </div>
                <div class="vk-muh-box is-green">
                  <strong>${SVG_ICONS.house} ${ui.gruha} (${houseDays.length})</strong>
                  ${houseDays.length
                    ? `<div class="vk-muh-chips">${houseDays.map((d) => `<button type="button" class="vk-date-chip is-green" data-open-day="${fmtKey(currentYear, currentMonth, d)}">${d}</button>`).join('')}</div>`
                    : `<p style="margin:0.2rem 0 0;color:#78716c">${ui.none}</p>`}
                </div>
                <div class="vk-muh-hint">${ui.tapHint}</div>
              </td>` : ''}
            ${slots.map((d) => renderCell(d, wd)).join('')}
          </tr>`;
      }).join('');

      const rahuRows = WD_META.map((wm, wdIdx) => {
        const sampleDay = byWd[wdIdx][0];
        const sampleP = sampleDay ? getPanch(fmtKey(currentYear, currentMonth, sampleDay)) : null;
        const rText = sampleP ? (lang === 'te' ? sampleP.rhTe : sampleP.rh) : (lang === 'te' ? wm.rahuTe : wm.rahuEn);
        return `<tr><td>${ui.wd[wdIdx]}</td><td>${rText}</td></tr>`;
      }).join('');

      const tickerText = festLines
        .filter((f) => f.kind === 'festival')
        .map((f) => `${f.day} - ${f.label}`)
        .join('   •   ') || (marrDays.length ? `${mDisplay} ${ui.weddings}: ${marrDays.join(', ')}` : `${currentYear} ${mDisplay} — The Hussain`);

      const yearOpts = Array.from({ length: 151 }, (_, i) => 1950 + i)
        .map((yr) => `<option value="${yr}" ${yr === currentYear ? 'selected' : ''}>${yr}</option>`).join('');

      const monthPills = MONTHS.map((m, idx) =>
        `<button type="button" class="m-pill ${idx === currentMonth ? 'is-active' : ''}" data-month="${idx}">${ui.monthsShort[idx]}</button>`
      ).join('');

      mount.innerHTML = `
        ${taraNakIdx !== null ? `
          <div class="tara-banner">
            <div>
              <strong>${lang === 'te' ? `★ తారాబలం ఫిల్టర్: ${engine.NAK_TE[taraNakIdx]}` : `★ Tara Bala Filter: ${engine.NAK_EN[taraNakIdx]}`}</strong>
              <small>${lang === 'te' ? 'సంపత్, క్షేమ, సాధన, మిత్ర & పరమమిత్ర తారల శుభ తేదీలు ★ తో హైలైట్ చేయబడ్డాయి.' : 'Sampat, Kshema, Sadhana, Mitra & Parama Mitra Tara dates are highlighted with ★.'}</small>
            </div>
            <div class="tara-banner__actions">
              <button type="button" id="toggleTaraFilter" class="m-filter ${onlyTaraMatch ? 'is-active' : ''}">${onlyTaraMatch ? (lang === 'te' ? 'అన్నీ చూపించు' : 'Show All Dates') : (lang === 'te' ? 'శుభ తారాబలం మాత్రమే' : 'Only Tara Bala')}</button>
              <button type="button" id="clearTaraFilter" class="m-filter">${lang === 'te' ? 'క్లియర్ ×' : 'Clear ×'}</button>
            </div>
          </div>` : ''}

        <div class="muhurtham-toolbar">
          <div class="muhurtham-filters" role="group" aria-label="Filter calendar dates">
            <button type="button" class="m-filter ${activeFilter === 'all' ? 'is-active' : ''}" data-filter="all">${ui.all}</button>
            <button type="button" class="m-filter ${activeFilter === 'marriage' ? 'is-active' : ''}" data-filter="marriage">${SVG_ICONS.marriage}${ui.marriage} (${marrDays.length})</button>
            <button type="button" class="m-filter ${activeFilter === 'housewarming' ? 'is-active' : ''}" data-filter="housewarming">${SVG_ICONS.house}${ui.house} (${houseDays.length})</button>
            <button type="button" class="m-filter ${activeFilter === 'festival' ? 'is-active' : ''}" data-filter="festival">${SVG_ICONS.fest}${ui.fest}</button>
          </div>
          <div class="muhurtham-legend">
            <span>${SVG_ICONS.fullMoon} ${ui.pournami}</span>
            <span>${SVG_ICONS.newMoon} ${ui.amavasya}</span>
            <span>${SVG_ICONS.marriage} ${ui.marriage}</span>
            <span>${SVG_ICONS.house} ${ui.house}</span>
          </div>
        </div>

        <div class="muhurtham-months" role="tablist" aria-label="Months">${monthPills}</div>

        <!-- Classic Venkatrama Telugu Wall Calendar Sheet -->
        <div class="vk-sheet">
          <div class="vk-header">
            <div class="vk-h-left">
              <div class="vk-samv">${lang === 'te' ? samvLine : (firstP ? `${firstP.sy}` : '')}</div>
              <div class="vk-sr-wrap">
                <table class="vk-sr-table">
                  <thead><tr><th>${ui.day}</th><th>${ui.rise}</th><th>${ui.set}</th></tr></thead>
                  <tbody>${srRows}</tbody>
                </table>
                <div class="vk-masam-box">
                  <strong>${lang === 'te' ? masamSpanTe : masamSpanEn}</strong>
                  <small>${activeLocation.label}</small>
                </div>
              </div>
            </div>

            <div class="vk-h-center">
              <button type="button" class="vk-arrow" id="calPrevMonth" aria-label="Previous month" ${currentYear === 1950 && currentMonth === 0 ? 'disabled' : ''}>‹</button>
              <div class="vk-title-wrap">
                <select id="calYearSelect" class="vk-year-select" aria-label="Select year">${yearOpts}</select>
                <div class="vk-month-stack">
                  <strong class="vk-month-te">${mDisplay}</strong>
                  <span class="vk-month-en">${lang === 'en' ? mInfo.te : mInfo.en}</span>
                </div>
              </div>
              <button type="button" class="vk-arrow" id="calNextMonth" aria-label="Next month" ${currentYear === 2100 && currentMonth === 11 ? 'disabled' : ''}>›</button>
            </div>

            <div class="vk-h-right">
              <div class="vk-rahu-title">${ui.rahuTitle}</div>
              <table class="vk-rahu-table"><tbody>${rahuRows}</tbody></table>
            </div>
          </div>

          <div class="vk-scroll">
            <table class="vk-table">
              <tbody>${rowsHtml}</tbody>
            </table>
          </div>

          <div class="vk-ticker">${tickerText}</div>
        </div>

        <p class="muhurtham-disclaimer">
          ${lang === 'te'
            ? `${activeLocation.label} (${activeLocation.lat.toFixed(2)}°, ${activeLocation.lon.toFixed(2)}°, ${engine.formatTz(activeLocation.tz)}) ఆధారంగా ప్రతి సంవత్సరం (1950–2100) తిథి, నక్షత్రం, పండుగలు & రాహుకాలం ఆటోమేటిక్‌గా గణించబడుతుంది. ఖచ్చితమైన లగ్నం కోసం పురోహితులను సంప్రదించండి.`
            : `Auto-calculated for past & future years (1950–2100) for ${activeLocation.label} (${activeLocation.lat.toFixed(2)}°, ${activeLocation.lon.toFixed(2)}°, ${engine.formatTz(activeLocation.tz)}) — Telugu Samvatsaram, festivals, Tithi, Nakshatram, Sunrise/Sunset & Rahu Kalam update automatically. Confirm exact Lagnam with your family purohit.`}
        </p>
      `;

      // Events
      mount.querySelectorAll('[data-filter]').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeFilter = btn.dataset.filter;
          render();
        });
      });

      mount.querySelector('#toggleTaraFilter')?.addEventListener('click', () => {
        onlyTaraMatch = !onlyTaraMatch;
        render();
      });
      mount.querySelector('#clearTaraFilter')?.addEventListener('click', () => {
        taraNakIdx = null;
        taraRashiIdx = null;
        onlyTaraMatch = false;
        render();
      });

      mount.querySelectorAll('[data-month]').forEach((btn) => {
        btn.addEventListener('click', () => {
          currentMonth = Number(btn.dataset.month);
          render();
        });
      });

      mount.querySelector('#calYearSelect')?.addEventListener('change', (e) => {
        currentYear = Number(e.target.value);
        render();
      });

      mount.querySelector('#calPrevMonth')?.addEventListener('click', () => {
        if (currentMonth > 0) {
          currentMonth -= 1;
        } else if (currentYear > 1950) {
          currentYear -= 1;
          currentMonth = 11;
        }
        render();
      });

      mount.querySelector('#calNextMonth')?.addEventListener('click', () => {
        if (currentMonth < 11) {
          currentMonth += 1;
        } else if (currentYear < 2100) {
          currentYear += 1;
          currentMonth = 0;
        }
        render();
      });

      mount.querySelectorAll('[data-open-day]').forEach((btn) => {
        btn.addEventListener('click', () => {
          openDayModal(btn.dataset.openDay, eventMap, bookedSet);
        });
      });
    };

    window.HUSSAIN_RENDER_CALENDAR = render;
    render();

    // Automatically detect live location (GPS first, instant IP city fallback)
    const isFreshAuto = (activeLocation.source === 'gps' || activeLocation.source === 'ip') && activeLocation.ts && (Date.now() - activeLocation.ts < 3600000);
    if (!isFreshAuto && activeLocation.source !== 'city') {
      requestLiveGps(
        () => render(),
        (msg) => {
          if (!headerLocLbl) return;
          if (/denied|not supported|నిరాకరించ|సపోర్ట్/.test(msg)) {
            headerLocLbl.textContent = activeLocation.label;
          } else {
            headerLocLbl.textContent = getLang() === 'te' ? 'లొకేషన్ గుర్తిస్తున్నాము…' : 'Detecting location…';
          }
        }
      );
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
