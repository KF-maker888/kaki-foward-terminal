// Negara asal (ibu pejabat) setiap portal dalam sources.csv dan headlines.csv pengumpul.
// Portal baharu: tambah namanya dalam senarai negara. Yang tiada di sini dikira ikut wilayah jika wilayah itu satu negara,
// atau masuk "Tanpa negara" dalam peta.
// id = kod ISO bernombor dalam world.json; lon/lat = bandar utama media negara itu.
export const COUNTRIES = {
  MY: { name: 'Malaysia', id: '458', lon: 101.7, lat: 3.1 }, SG: { name: 'Singapura', id: '702', lon: 103.8, lat: 1.35 },
  TH: { name: 'Thailand', id: '764', lon: 100.5, lat: 13.75 }, PH: { name: 'Filipina', id: '608', lon: 121, lat: 14.6 },
  VN: { name: 'Vietnam', id: '704', lon: 105.85, lat: 21 }, KH: { name: 'Kemboja', id: '116', lon: 104.9, lat: 11.55 },
  ID: { name: 'Indonesia', id: '360', lon: 106.85, lat: -6.2 }, CN: { name: 'China', id: '156', lon: 116.4, lat: 39.9 },
  HK: { name: 'Hong Kong', id: '344', lon: 114.17, lat: 22.3 }, TW: { name: 'Taiwan', id: '158', lon: 121.55, lat: 25.05 },
  KR: { name: 'Korea Selatan', id: '410', lon: 127, lat: 37.55 }, JP: { name: 'Jepun', id: '392', lon: 139.7, lat: 35.7 },
  AU: { name: 'Australia', id: '036', lon: 151.2, lat: -33.9 }, QA: { name: 'Qatar', id: '634', lon: 51.5, lat: 25.3 },
  AE: { name: 'UAE', id: '784', lon: 55.3, lat: 25.2 }, SA: { name: 'Arab Saudi', id: '682', lon: 46.7, lat: 24.7 },
  GB: { name: 'UK', id: '826', lon: -0.1, lat: 51.5 }, FR: { name: 'Perancis', id: '250', lon: 2.35, lat: 48.85 },
  DE: { name: 'Jerman', id: '276', lon: 8.7, lat: 50.1 }, NL: { name: 'Belanda', id: '528', lon: 4.9, lat: 52.4 },
  US: { name: 'Amerika Syarikat', id: '840', lon: -74, lat: 40.7 }, CA: { name: 'Kanada', id: '124', lon: -79.4, lat: 43.7 },
  NG: { name: 'Nigeria', id: '566', lon: 3.4, lat: 6.5 }
};

const PORTALS = {
  MY: ['Bernama', 'Bernama BM', 'Bernama Business', 'Malay Mail', 'Malay Mail Money', 'The Star', 'The Star Business', 'Malaysiakini', 'Malaysiakini BM',
    'Free Malaysia Today', 'theSun', 'Kosmo', 'Harian Metro', 'Berita Harian', 'Sinar Harian', 'SinarPlus', 'Astro Awani', 'MalaysiaNow', 'Borneo Post',
    'SAYS', 'Lowyat.NET', 'TechNave', 'SoyaCincau', 'The Edge Malaysia', 'BusinessToday Malaysia', 'The Malaysian Reserve', 'Stadium Astro',
    'NST', 'NST Online', 'NST Business', 'New Straits Times', 'Utusan Malaysia', 'Bank Negara Malaysia', 'Malaysian Defence'],
  SG: ['CNA', 'CNA Asia', 'The Straits Times', 'The Straits Times Business', 'Mothership', 'The Business Times', 'e27', 'Tech in Asia', 'DealStreetAsia', 'Vulcan Post'],
  TH: ['Bangkok Post', 'Bangkok Post Business'], PH: ['Inquirer.net', 'Inquirer Business'], VN: ['VnExpress International', 'VnExpress Business'],
  KH: ['Khmer Times'], ID: ['ASEAN.org'],
  CN: ['China Daily', 'China Daily Business', 'China Daily Global Edition', 'Caixin Global', 'Yicai Global'],
  HK: ['SCMP', 'SCMP China', 'SCMP Business', 'SCMP Economy', 'SCMP Geopolitics', 'South China Morning Post'],
  TW: ['Focus Taiwan (CNA)', 'Taipei Times'],
  KR: ['Korea Herald', 'Yonhap', 'Yonhap Economy', 'Korea Times', 'The Korea Times', 'BusinessKorea', 'KED Global'],
  JP: ['The Japan Times', 'The Japan Times Business', 'Japan Today', 'NHK World', 'NHKニュース', 'Nikkei Asia', 'Bank of Japan'],
  AU: ['ABC News', 'SBS News', 'The Guardian Australia', 'The Interpreter (Lowy Institute)', 'East Asia Forum'],
  QA: ['Al Jazeera'], AE: ['Gulf News'], SA: ['Arab News'],
  GB: ['Reuters', 'Reuters Business', 'Reuters Markets', 'Reuters World', 'Reuters Investigates', 'BBC News', 'BBC News Business', 'BBC Sport Football',
    'Sky Sports Football', 'The Guardian Football', 'The Guardian Business', 'The Guardian Long Read', 'Financial Times', 'FT Markets', 'FT Global Economy',
    'The Economist Business', 'The New Arab'],
  FR: ['AFP', 'AFP.com', 'AFP Fact Check', 'AFP via France 24 Business', 'Euronews Business'], DE: ['European Central Bank (ECB)'],
  NL: ['OCCRP', 'Organized Crime and Corruption Reporting Project', 'Organized Crime and Corruption Reporting Project | OCCRP'],
  US: ['NPR', 'TechCrunch', 'The Verge', 'Ars Technica', 'Hacker News', 'Hacker News (rasmi)', 'Hacker News Best', 'CNBC', 'CNBC World', 'CNBC Business', 'CNN',
    'Bloomberg', 'Bloomberg.com', 'Bloomberg Markets', 'Bloomberg Economics', 'Bloomberg Asia (Google News)', 'Bloomberg Features', 'WSJ', 'WSJ Markets',
    'WSJ World News', 'WSJ Business', 'WSJ Economy', 'MarketWatch', 'MarketWatch Market Pulse', "Barron's", 'Yahoo Finance', 'Federal Reserve', 'Fortune',
    'Forbes', 'Forbes Councils', 'Business Insider', 'The Athletic Premier League', 'The Diplomat', 'The Diplomat East Asia', 'ICIJ', 'Rest of World'],
  CA: ['CBC'], NG: ['Business Insider Africa']
};
const BY_NAME = new Map(Object.entries(PORTALS).flatMap(([c, names]) => names.map((n) => [n.toLowerCase(), c])));
const BY_REGION = { Malaysia: 'MY', China: 'CN', Jepun: 'JP', Korea: 'KR', Taiwan: 'TW', Australia: 'AU', UK: 'GB' };

/** Kod negara portal, atau '' jika tidak diketahui. region hanya dipakai untuk portal yang tiada dalam senarai. */
export const portalCountry = (source = '', region = '') => BY_NAME.get(source.trim().toLowerCase()) || BY_REGION[region] || '';

/** [[kod, [portal...]]...] setiap negara yang portalnya membawa cerita ini (wakil dan portal lain). */
export function articleCountries(a) {
  const m = new Map();
  const add = (name, region) => {
    const c = portalCountry(name, region);
    if (!m.has(c)) m.set(c, new Set());
    m.get(c).add(name);
  };
  add(a.source, a.region);
  (a.other_sources || []).forEach((o) => add(o.source));
  if (m.size > 1) m.delete('');
  return m;
}
