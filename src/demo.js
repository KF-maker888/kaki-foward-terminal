// Data contoh untuk mencuba terminal sebelum disambung ke Apps Script. Bukan berita sebenar.
const RAW = [
  ['Banjir kilat landa tiga daerah di Johor, ratusan dipindahkan', 'Malaysia', 'Bencana', 'Bernama', 'https://www.bernama.com/contoh/banjir-johor', 50, 7, 'BREAKING, TRENDING', false],
  ['Bank Negara umum keputusan OPR petang ini', 'Malaysia', 'Kewangan', 'The Edge Malaysia', 'https://theedgemalaysia.com/contoh/opr', 95, 5, 'KADAR FAEDAH, TRENDING', false],
  ['Yen moves after Bank of Japan statement', 'Jepun', 'Kewangan', 'The Japan Times Business', 'https://www.japantimes.co.jp/contoh/yen-boj', 170, 3, 'KADAR FAEDAH', false],
  ['Korean chip stocks extend rally for third day', 'Korea', 'Kewangan', 'KED Global', 'https://www.kedglobal.com/contoh/chip-rally', 230, 2, '', false],
  ['ASEAN foreign ministers discuss South China Sea tensions', 'ASEAN', 'Geopolitik', 'CNA Asia', 'https://www.channelnewsasia.com/contoh/asean', 250, 4, '', false],
  ['Premier League: reaction after last night\'s big match', 'UK', 'Sukan', 'Sky Sports Football', 'https://www.skysports.com/contoh/epl', 360, 4, '', false],
  ['Show HN: open-source AI tool takes off', 'Global', 'Teknologi', 'Hacker News', 'https://news.ycombinator.com/contoh', 300, 1, '', false],
  ['Wall Street closes mixed after inflation data', 'Amerika Utara', 'Kewangan', 'CNBC', 'https://www.cnbc.com/contoh/wall-street', 420, 3, '', false],
  ['Ceasefire talks resume this week', 'Timur Tengah', 'Geopolitik', 'Al Jazeera', 'https://www.aljazeera.com/contoh/ceasefire', 480, 3, '', false],
  ['China announces new consumer stimulus measures', 'China', 'Kewangan', 'SCMP Business', 'https://www.scmp.com/contoh/stimulus', 540, 3, '', false],
  ['JKR tutup tiga laluan susulan banjir kilat', 'Malaysia', 'Bencana', 'Harian Metro', 'https://www.hmetro.com.my/contoh/jkr', 12, 1, '', false],
  ['Ringgit dibuka stabil menjelang keputusan OPR', 'Malaysia', 'Kewangan', 'The Edge Malaysia', 'https://theedgemalaysia.com/contoh/ringgit', 25, 2, 'KADAR FAEDAH', false],
  ['Asian markets open higher as investors weigh rate outlook', 'UK', 'Kewangan', 'Financial Times', 'https://www.ft.com/content/contoh-asian-markets', 32, 2, '', true],
  ['Startup Malaysia terima dana Siri A', 'Malaysia', 'Teknologi', 'Vulcan Post', 'https://vulcanpost.com/contoh/siri-a', 40, 1, '', false],
  ['Chip stocks extend rally on memory demand', 'Amerika Utara', 'Kewangan', 'Bloomberg', 'https://www.bloomberg.com/news/contoh-chip', 55, 2, '', true],
  ['Fed officials signal patience on next move', 'Amerika Utara', 'Kewangan', 'WSJ Markets', 'https://www.wsj.com/economy/contoh-fed', 70, 3, 'KADAR FAEDAH', true],
  ['Analisis: kesan tarif baharu kepada rantaian bekalan ASEAN', 'Global', 'Geopolitik', 'The Diplomat', 'https://thediplomat.com/contoh/tarif', 80, 1, '', false],
  ['Japan exporters brace for yen swings', 'Jepun', 'Kewangan', 'Nikkei Asia', 'https://asia.nikkei.com/contoh/yen', 120, 1, '', true],
  ['Telefon baharu dilancar di Malaysia minggu depan', 'Malaysia', 'Teknologi', 'Lowyat.NET', 'https://www.lowyat.net/contoh/telefon', 180, 1, '', false],
  ['Netizen tular video aksi berani penghantar makanan di Selangor', 'Malaysia', 'Viral', 'SAYS', 'https://says.com/my/contoh/tular', 190, 2, '', false],
  ['Taiwan factory orders beat forecasts', 'Taiwan', 'Kewangan', 'Focus Taiwan (CNA)', 'https://focustaiwan.tw/contoh', 260, 1, '', false],
  ['Australia weighs new housing measures', 'Australia', 'Semasa', 'ABC News', 'https://www.abc.net.au/contoh', 600, 2, '', false],
  ['Harimau Malaya umum skuad untuk kelayakan', 'Malaysia', 'Sukan', 'Stadium Astro', 'https://stadiumastro.com/contoh', 640, 2, '', false],
  ['ECB holds rates steady, signals caution', 'EU', 'Kewangan', 'European Central Bank (ECB)', 'https://www.ecb.europa.eu/contoh', 700, 4, 'KADAR FAEDAH', false]
];

export function demoData() {
  const now = Date.now();
  const iso = (t) => new Date(t).toISOString().replace(/\.\d{3}Z$/, 'Z');
  const articles = RAW.map(([title, region, category, source, url, minsAgo, count, label, paid], i) => {
    const pub = now - minsAgo * 60000;
    const others = Array.from({ length: Math.max(0, count - 1) }, (_, k) => ({
      source: ['The Star', 'Malay Mail', 'Bloomberg', 'Reuters Business', 'BBC News Business', 'CNA Asia'][k % 6],
      url: `https://example.com/contoh-${i}-${k}`
    }));
    const score = Math.max(20, Math.round(95 - minsAgo / 9 + count * 4));
    return {
      id: `demo${i}`, title, url, source, region, category, type: category === 'Teknologi' ? 'feature' : 'news',
      summary: 'Ringkasan contoh dari suapan RSS. Dalam app sebenar, ini datang terus dari portal.',
      published_at: iso(pub), expires_at: iso(pub + 24 * 3600000), sources_count: count, other_sources: others,
      score, labels: label ? label.split(', ') : [], paid, image: i % 3 === 2 ? '' : '/demo-thumb.jpg'
    };
  }).sort((a, b) => b.score - a.score);
  const byRegion = {}; const byCategory = {};
  articles.forEach((a) => { byRegion[a.region] = (byRegion[a.region] || 0) + 1; byCategory[a.category] = (byCategory[a.category] || 0) + 1; });
  return {
    demo: true,
    updated_at: iso(now - 4 * 60000),
    stats: { total: articles.length, byRegion, byCategory, breaking: articles.filter((a) => a.labels.includes('BREAKING')).length },
    trends: ['banjir johor', 'opr', 'epl', 'harga minyak', 'yen', 'iphone'].map((term, i) => ({ rank: i + 1, term, traffic: ['200K+', '50K+', '100K+', '20K+', '10K+', '10K+'][i] })),
    sources: { total: 109, active: 106, failing: 3 },
    articles
  };
}

export function demoTopics() {
  return [
    { id: 'wirecard', niche: 'Misteri Kewangan', title: 'Wirecard: €1.9 Bilion yang Tidak Pernah Wujud', synopsis: 'Wang tunai yang didakwa disimpan di Asia tetapi tidak dapat ditemui, dan kejatuhan bintang fintech Jerman.', region: 'EU', ref: 'https://en.wikipedia.org/wiki/Special:Search?search=Wirecard%20scandal', hook_count: 2, hook_at: new Date(Date.now() - 3 * 3600e3).toISOString(), hook_title: 'Wirecard trial: former executive testifies (contoh)', hook_url: 'https://www.reuters.com/contoh/wirecard', hook_source: 'Reuters' },
    { id: 'barings', niche: 'Misteri Kewangan', title: 'Barings Bank: Seorang Trader, Bank 233 Tahun Runtuh', synopsis: 'Nick Leeson dan dagangan tersembunyi di Singapura yang meruntuhkan bank saudagar tertua Britain pada 1995.', region: 'Global', ref: 'https://en.wikipedia.org/wiki/Special:Search?search=Barings%20Bank%20collapse', hook_count: 0 },
    { id: 'tony', niche: 'Tokoh: Kejayaan & Kegagalan', title: 'Tony Fernandes: Syarikat Penerbangan dengan Harga RM1', synopsis: 'Kisah pengambilalihan AirAsia yang berhutang pada 2001 dan perjalanannya selepas itu.', region: 'Malaysia', ref: 'https://en.wikipedia.org/wiki/Special:Search?search=Tony%20Fernandes', hook_count: 0 },
    { id: 'nokia', niche: 'Syarikat: Kebangkitan & Kejatuhan', title: 'Nokia: Raja Telefon yang Terlepas Era Pintar', synopsis: 'Bagaimana pengeluar telefon terbesar dunia tewas kepada iPhone dan Android.', region: 'EU', ref: 'https://en.wikipedia.org/wiki/Special:Search?search=Nokia', hook_count: 1, hook_at: new Date(Date.now() - 6 * 3600e3).toISOString(), hook_title: 'Nokia lancar rangkaian 6G (contoh)', hook_url: 'https://example.com/contoh/nokia', hook_source: 'The Star' },
    { id: 'milo', niche: 'Asal-usul Brand', title: 'Milo: Minuman Australia yang Jadi Ikon Malaysia', synopsis: 'Asal-usul Milo dan kenapa ia begitu popular di Malaysia.', region: 'Malaysia', ref: 'https://en.wikipedia.org/wiki/Special:Search?search=Milo%20(drink)', hook_count: 0 },
    { id: 'macau', niche: 'Penipuan & Scam', title: 'Macau Scam: Bagaimana Sindiket Menipu Rakyat Malaysia', synopsis: 'Modus operandi panggilan palsu dan cara melindungi diri.', region: 'Malaysia', ref: 'https://en.wikipedia.org/wiki/Special:Search?search=Macau%20scam', hook_count: 0 },
    { id: 'antwerp', niche: 'Rompakan & Heist', title: 'Rompakan Berlian Antwerp 2003', synopsis: 'Rompakan bilik kebal yang dianggap paling selamat di dunia.', region: 'EU', ref: 'https://en.wikipedia.org/wiki/Special:Search?search=Antwerp%20diamond%20heist', hook_count: 0 }
  ];
}

export function demoPicks() {
  const today = new Date().toISOString().slice(0, 10);
  const row = (label, niche, score, title, angle, source, fact_status) => ({
    id: `demo-${title}`, collected_at: today, published_at: today, label, niche, score, title, angle, source, fact_status, note: '', url: 'https://example.com/contoh'
  });
  return [
    row('Kewangan', 'Skandal kewangan', 5, 'Regulator probes trading firm over missing funds (contoh)', 'Wang pelabur hilang, dan hanya seorang yang tahu ke mana.', 'Contoh Times', 'Disiasat'),
    row('Sains', 'Sains', 4, 'Old sample rewrites what we knew about penicillin (contoh)', 'Satu sampel lama mengubah cerita penemuan besar.', 'Contoh Science', 'Kajian'),
    row('Alam Sekitar', 'Alam sekitar', 4, 'Rare crocodiles return to the river (contoh)', 'Haiwan yang hampir pupus pulang ke sungai asalnya.', 'Contoh News', 'Disahkan'),
    row('Sukan', 'Sukan', 3, 'Underdog stuns eighth seed (contoh)', 'Pemain bukan pilihan menewaskan pemain utama.', 'Contoh Sport', 'Disahkan')
  ];
}

export function demoReading() {
  const now = new Date().toISOString();
  return [['Kings and Generals', 'video'], ['Military Times', 'artikel'], ['Defense News', 'artikel']].map(([source, type]) => ({
    id: `demo-${source}`, source, type, title: `Tajuk contoh dari ${source}`, summary: 'Ringkasan contoh.', url: 'https://example.com/contoh', published_at: now, added_at: now
  }));
}

export function demoViral() {
  const at = (h) => new Date(Date.now() - h * 3600e3).toISOString();
  const row = (id, x) => ({
    id: `demo-v${id}`, type: 'cerita', platform: 'Portal viral', group: 'Malaysia', summary: '', url: `https://example.com/contoh/${id}`, published_at: at(id),
    engagement_label: '', sources_count: 1, other_sources: [], news_source: '', news_url: '', score: 80 - id * 10, ...x
  });
  return [
    row(1, { source: 'mStar', title: 'Peniaga beri makan percuma selepas hujan lebat (contoh)', sources_count: 3, news_source: 'Sinar Harian', news_url: 'https://example.com/contoh/sh',
      other_sources: [{ source: 'Oh Bulan', url: 'https://example.com/contoh/ob' }, { source: 'Gempak', url: 'https://example.com/contoh/gp' }] }),
    row(2, { source: 'Siakap Keli', title: 'Kucing jaga kaunter kedai runcit jadi perhatian (contoh)', summary: 'Ringkasan contoh.' }),
    row(3, { source: 'Insider Paper', platform: 'Telegram', group: 'Global', title: 'City shuts bridge after rare whale sighting (contoh)', engagement_label: '18.7K tontonan' }),
    row(4, { type: 'topik', platform: 'X', source: 'Trending X Malaysia', title: '#ContohTrending', engagement_label: '41.7K post' }),
    row(5, { type: 'topik', platform: 'Wikipedia', source: 'Wikipedia BM', title: 'Topik contoh', engagement_label: '1,709 bacaan semalam' })
  ];
}

export function demoCats() {
  const at = (h) => new Date(Date.now() - h * 3600e3).toISOString();
  return [
    { id: 'demo-k1', type: 'berita', source: 'Contoh News', title: 'Bomba selamatkan kucing di atas bumbung (contoh)', summary: 'Ringkasan contoh.', url: 'https://example.com/contoh/k1', published_at: at(2), sources_count: 2, other_sources: [{ source: 'Contoh Times', url: 'https://example.com/contoh/k1b' }] },
    { id: 'demo-k2', type: 'artikel', source: 'Contoh Cats', title: 'Kenapa kucing suka kotak (contoh)', summary: '', url: 'https://example.com/contoh/k2', published_at: at(50), sources_count: 1, other_sources: [] },
    { id: 'demo-k3', type: 'video', source: 'Contoh Channel', title: 'Anak kucing jumpa salji (contoh)', summary: '', url: 'https://www.youtube.com/watch?v=contoh', published_at: at(70), sources_count: 1, other_sources: [] }
  ];
}
