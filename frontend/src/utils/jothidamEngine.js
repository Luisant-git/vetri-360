const D2R = Math.PI / 180;
const jtNorm = (x) => ((x % 360) + 360) % 360;

function julianDay(y, m, d, hFrac) {
  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  const A = Math.floor(y / 100);
  const B = 2 - A + Math.floor(A / 4);
  return (
    Math.floor(365.25 * (y + 4716)) +
    Math.floor(30.6001 * (m + 1)) +
    d +
    hFrac / 24 +
    B -
    1524.5
  );
}

function deltaT(year) {
  const t = [
    [1900, -2.8],
    [1910, 10.4],
    [1920, 21.2],
    [1930, 24.0],
    [1940, 24.3],
    [1950, 29.1],
    [1960, 33.2],
    [1970, 40.2],
    [1980, 50.5],
    [1990, 56.9],
    [2000, 63.8],
    [2010, 66.1],
    [2020, 69.4],
    [2030, 72],
    [2050, 80],
  ];
  if (year <= t[0][0]) return t[0][1];
  for (let i = 1; i < t.length; i++) {
    if (year <= t[i][0]) {
      const [y0, v0] = t[i - 1];
      const [y1, v1] = t[i];
      return v0 + ((v1 - v0) * (year - y0)) / (y1 - y0);
    }
  }
  return t[t.length - 1][1];
}

const MOON_LON = [
  [0, 0, 1, 0, 6288774],
  [2, 0, -1, 0, 1274027],
  [2, 0, 0, 0, 658314],
  [0, 0, 2, 0, 213618],
  [0, 1, 0, 0, -185116],
  [0, 0, 0, 2, -114332],
  [2, 0, -2, 0, 58793],
  [2, -1, -1, 0, 57066],
  [2, 0, 1, 0, 53322],
  [2, -1, 0, 0, 45758],
  [0, 1, -1, 0, -40923],
  [1, 0, 0, 0, -34720],
  [0, 1, 1, 0, -30383],
  [2, 0, 0, -2, 15327],
  [0, 0, 1, 2, -12528],
  [0, 0, 1, -2, 10980],
  [4, 0, -1, 0, 10675],
  [0, 0, 3, 0, 10034],
  [4, 0, -2, 0, 8548],
  [2, 1, -1, 0, -7888],
  [2, 1, 0, 0, -6766],
  [1, 0, -1, 0, -5163],
  [1, 1, 0, 0, 4987],
  [2, -1, 1, 0, 4036],
  [2, 0, 2, 0, 3994],
  [4, 0, 0, 0, 3861],
  [2, 0, -3, 0, 3665],
  [0, 1, -2, 0, -2689],
  [2, 0, -1, 2, -2602],
  [2, -1, -2, 0, 2390],
  [1, 0, 1, 0, -2348],
  [2, -2, 0, 0, 2236],
  [0, 1, 2, 0, -2120],
  [0, 2, 0, 0, -2069],
  [2, -2, -1, 0, 2048],
  [2, 0, 1, -2, -1773],
  [2, 0, 0, 2, -1595],
  [4, -1, -1, 0, 1215],
  [0, 0, 2, 2, -1110],
  [3, 0, -1, 0, -892],
  [2, 1, 1, 0, -810],
  [4, -1, -2, 0, 759],
  [0, 2, -1, 0, -713],
  [2, 2, -1, 0, -700],
  [2, 1, -2, 0, 691],
  [2, -1, 0, -2, 596],
  [4, 0, 1, 0, 549],
  [0, 0, 4, 0, 537],
  [4, -1, 0, 0, 520],
  [1, 0, -2, 0, -487],
  [2, 1, 0, -2, -399],
  [0, 0, 2, -2, -381],
  [1, 1, 1, 0, 351],
  [3, 0, -2, 0, -340],
  [4, 0, -3, 0, 330],
  [2, -1, 2, 0, 327],
  [0, 2, 1, 0, -323],
  [1, 1, -1, 0, 299],
  [2, 0, 3, 0, 294],
];

function moonLongitude(jde) {
  const T = (jde - 2451545.0) / 36525;
  const Lp =
    218.3164477 +
    481267.88123421 * T -
    0.0015786 * T * T +
    (T * T * T) / 538841 -
    (T * T * T * T) / 65194000;
  const D =
    297.8501921 +
    445267.1114034 * T -
    0.0018819 * T * T +
    (T * T * T) / 545868 -
    (T * T * T * T) / 113065000;
  const M =
    357.5291092 +
    35999.0502909 * T -
    0.0001536 * T * T +
    (T * T * T) / 24490000;
  const Mp =
    134.9633964 +
    477198.8675055 * T +
    0.0087414 * T * T +
    (T * T * T) / 69699 -
    (T * T * T * T) / 14712000;
  const F =
    93.272095 +
    483202.0175233 * T -
    0.0036539 * T * T -
    (T * T * T) / 3526000 +
    (T * T * T * T) / 863310000;
  const A1 = 119.75 + 131.849 * T;
  const A2 = 53.09 + 479264.29 * T;
  const E = 1 - 0.002516 * T - 0.0000074 * T * T;
  let sl = 0;
  for (const [d, m, mp, f, c] of MOON_LON) {
    let coef = c;
    if (Math.abs(m) === 1) coef *= E;
    else if (Math.abs(m) === 2) coef *= E * E;
    sl += coef * Math.sin((d * D + m * M + mp * Mp + f * F) * D2R);
  }
  sl +=
    3958 * Math.sin(A1 * D2R) +
    1962 * Math.sin((Lp - F) * D2R) +
    318 * Math.sin(A2 * D2R);
  return jtNorm(Lp + sl / 1e6);
}

function sunLongitude(jde) {
  const T = (jde - 2451545.0) / 36525;
  const L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T * T;
  const M = 357.52911 + 35999.05029 * T - 0.0001537 * T * T;
  const C =
    (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(M * D2R) +
    (0.019993 - 0.000101 * T) * Math.sin(2 * M * D2R) +
    0.000289 * Math.sin(3 * M * D2R);
  return jtNorm(L0 + C);
}

function lahiri(jd) {
  const T = (jd - 2415020.0) / 36525;
  return 22.460148 + 1.396042 * T + 0.000308 * T * T;
}

function ascendant(jdUT, lat, lon) {
  const T = (jdUT - 2451545.0) / 36525;
  const gmst = jtNorm(
    280.46061837 +
      360.98564736629 * (jdUT - 2451545.0) +
      0.000387933 * T * T -
      (T * T * T) / 38710000,
  );
  const ramc = jtNorm(gmst + lon) * D2R;
  const eps = (23.4392911 - 0.0130042 * T) * D2R;
  const phi = lat * D2R;
  const asc = Math.atan2(
    Math.cos(ramc),
    -(Math.sin(ramc) * Math.cos(eps) + Math.tan(phi) * Math.sin(eps)),
  );
  return jtNorm(asc / D2R);
}

export const RASI_TA = [
  'மேஷம்', 'ரிஷபம்', 'மிதுனம்', 'கடகம்', 'சிம்மம்', 'கன்னி',
  'துலாம்', 'விருச்சிகம்', 'தனுசு', 'மகரம்', 'கும்பம்', 'மீனம்',
];
export const RASI_EN = [
  'Mesham (Aries)', 'Rishabam (Taurus)', 'Mithunam (Gemini)', 'Kadagam (Cancer)',
  'Simmam (Leo)', 'Kanni (Virgo)', 'Thulaam (Libra)', 'Viruchigam (Scorpio)',
  'Dhanusu (Sagittarius)', 'Magaram (Capricorn)', 'Kumbam (Aquarius)', 'Meenam (Pisces)',
];
export const RASI_LORD_TA = [
  'செவ்வாய்', 'சுக்கிரன்', 'புதன்', 'சந்திரன்', 'சூரியன்', 'புதன்',
  'சுக்கிரன்', 'செவ்வாய்', 'குரு', 'சனி', 'சனி', 'குரு',
];
export const RASI_LORD_EN = [
  'Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury',
  'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter',
];
export const NAK_TA = [
  'அஸ்வினி', 'பரணி', 'கிருத்திகை', 'ரோகிணி', 'மிருகசீரிடம்', 'திருவாதிரை',
  'புனர்பூசம்', 'பூசம்', 'ஆயில்யம்', 'மகம்', 'பூரம்', 'உத்திரம்',
  'அஸ்தம்', 'சித்திரை', 'சுவாதி', 'விசாகம்', 'அனுஷம்', 'கேட்டை',
  'மூலம்', 'பூராடம்', 'உத்திராடம்', 'திருவோணம்', 'அவிட்டம்', 'சதயம்',
  'பூரட்டாதி', 'உத்திரட்டாதி', 'ரேவதி',
];
export const NAK_EN = [
  'Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Thiruvathirai',
  'Punarpoosam', 'Poosam', 'Ayilyam', 'Magam', 'Pooram', 'Uthiram',
  'Hastham', 'Chithirai', 'Swathi', 'Visakam', 'Anusham', 'Kettai',
  'Moolam', 'Pooradam', 'Uthiradam', 'Thiruvonam', 'Avittam', 'Sathayam',
  'Poorattathi', 'Uthirattathi', 'Revathi',
];
export const DASA_TA = ['கேது', 'சுக்கிரன்', 'சூரியன்', 'சந்திரன்', 'செவ்வாய்', 'ராகு', 'குரு', 'சனி', 'புதன்'];
export const DASA_EN = ['Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury'];
const DASA_YRS = [7, 20, 6, 10, 7, 18, 16, 19, 17];
export const JT_YMS = 365.25 * 86400000;

export const JT_PLACES = [
  ['Perambalur (பெரம்பலூர்)', 11.2342, 78.8807],
  ['Ariyalur (அரியலூர்)', 11.1401, 79.0786],
  ['Chennai (சென்னை)', 13.0827, 80.2707],
  ['Tiruchirappalli (திருச்சி)', 10.7905, 78.7047],
  ['Madurai (மதுரை)', 9.9252, 78.1198],
  ['Coimbatore (கோயம்புத்தூர்)', 11.0168, 76.9558],
  ['Salem (சேலம்)', 11.6643, 78.146],
  ['Thanjavur (தஞ்சாவூர்)', 10.787, 79.1378],
  ['Cuddalore (கடலூர்)', 11.748, 79.7714],
  ['Villupuram (விழுப்புரம்)', 11.9401, 79.4861],
  ['Namakkal (நாமக்கல்)', 11.2189, 78.1674],
  ['Erode (ஈரோடு)', 11.341, 77.7172],
  ['Tiruppur (திருப்பூர்)', 11.1085, 77.3411],
  ['Karur (கரூர்)', 10.9601, 78.0766],
  ['Dindigul (திண்டுக்கல்)', 10.3624, 77.9695],
  ['Pudukkottai (புதுக்கோட்டை)', 10.3797, 78.8205],
  ['Vellore (வேலூர்)', 12.9165, 79.1325],
  ['Tiruvannamalai (திருவண்ணாமலை)', 12.2253, 79.0747],
  ['Kanchipuram (காஞ்சிபுரம்)', 12.8342, 79.7036],
  ['Tirunelveli (திருநெல்வேலி)', 8.7139, 77.7567],
  ['Thoothukudi (தூத்துக்குடி)', 8.7642, 78.1348],
  ['Nagercoil (நாகர்கோவில்)', 8.1833, 77.4119],
  ['Puducherry (புதுச்சேரி)', 11.9416, 79.8083],
  ['Bengaluru (பெங்களூரு)', 12.9716, 77.5946],
];

function vimshottari(moonSid, birthDate) {
  const span = 360 / 27;
  const nak = Math.floor(moonSid / span);
  const frac = (moonSid - nak * span) / span;
  const start = nak % 9;
  const out = [];
  let t = birthDate.getTime() - frac * DASA_YRS[start] * JT_YMS;
  for (let k = 0; k < 18; k++) {
    const lord = (start + k) % 9;
    const len = DASA_YRS[lord];
    const ds = t;
    const de = t + len * JT_YMS;
    const bhuktis = [];
    let bt = ds;
    for (let j = 0; j < 9; j++) {
      const bl = (lord + j) % 9;
      const blen = (len * DASA_YRS[bl]) / 120;
      bhuktis.push({
        lord: bl,
        start: new Date(bt),
        end: new Date(bt + blen * JT_YMS),
      });
      bt += blen * JT_YMS;
    }
    out.push({ lord, start: new Date(ds), end: new Date(de), bhuktis });
    t = de;
  }
  return {
    balanceYears: (1 - frac) * DASA_YRS[start],
    startLord: start,
    periods: out,
  };
}

export function computeJothidam({ y, mo, d, hh, mm, tz = 5.5, lat, lon }) {
  const utH = hh + mm / 60 - tz;
  const jdUT = julianDay(y, mo, d, utH);
  const jde = jdUT + deltaT(y + (mo - 0.5) / 12) / 86400;
  const ay = lahiri(jde);
  const moonS = jtNorm(moonLongitude(jde) - ay);
  const sunS = jtNorm(sunLongitude(jde) - ay);
  const span = 360 / 27;
  const nak = Math.floor(moonS / span);
  const pada = Math.floor((moonS - nak * span) / (span / 4)) + 1;
  const rasi = Math.floor(moonS / 30);
  let lagna = null;
  if (lat != null && lon != null && !Number.isNaN(lat) && !Number.isNaN(lon)) {
    lagna = Math.floor(jtNorm(ascendant(jdUT, lat, lon) - ay) / 30);
  }
  const birth = new Date(Date.UTC(y, mo - 1, d, 0, 0) + utH * 3600000);
  return {
    jdUT,
    ayanamsa: ay,
    moonSid: moonS,
    sunSid: sunS,
    rasi,
    nak,
    pada,
    sunRasi: Math.floor(sunS / 30),
    lagna,
    birth,
    dasa: vimshottari(moonS, birth),
  };
}

export function getBhuktisInWindow(chart, startDate, endDate) {
  const rows = [];
  for (const p of chart.dasa.periods) {
    if (p.end < startDate || p.start > endDate) continue;
    for (const b of p.bhuktis) {
      if (b.end > startDate && b.start < endDate) {
        rows.push({ dasa: p.lord, bhukti: b.lord, start: b.start, end: b.end });
      }
    }
  }
  return rows;
}

export function formatDeg(x) {
  const r = x % 30;
  const dg = Math.floor(r);
  return `${dg}° ${Math.round((r - dg) * 60)}'`;
}
