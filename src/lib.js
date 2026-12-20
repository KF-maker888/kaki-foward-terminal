// ---------- tetapan (hanya URL & kunci disimpan di peranti, bukan berita) ----------
const SETTINGS_KEY = 'kf-settings-v1';

export function loadSettings() {
  const env = {
    apiUrl: import.meta.env.VITE_API_URL || '',
    apiKey: import.meta.env.VITE_API_KEY || ''
  };
  try {
    const saved = JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}');
    return { ...env, ...Object.fromEntries(Object.entries(saved).filter(([, v]) => v)) };
  } catch {
    return env;
  }
}

export function saveSettings(s) {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify({ apiUrl: s.apiUrl.trim(), apiKey: s.apiKey.trim(), demo: !!s.demo }));
  } catch { /* storan peranti tidak tersedia: tetapan hanya untuk sesi ini */ }
}

// ---------- ambil data dari Apps Script ----------
export async function fetchNews({ apiUrl, apiKey }) {
  const url = new URL(apiUrl);
  url.searchParams.set('key', apiKey);
  url.searchParams.set('limit', '2000');
  url.searchParams.set('sort', 'score');
  const resp = await fetch(url.toString(), { cache: 'no-store' });
  if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
  const data = await resp.json();
  if (data.error) throw new Error(data.error === 'unauthorized' ? 'API_KEY salah' : data.error);
  const now = Date.now();
  // lapisan ketiga peraturan 24 jam: buang apa-apa yang sudah tamat
  data.articles = (data.articles || []).filter((a) => !a.expires_at || Date.parse(a.expires_at) > now);
  return data;
}

// ---------- format masa ----------
export function ago(iso, now = Date.now()) {
  const m = Math.max(0, Math.round((now - Date.parse(iso)) / 60000));
  if (m < 60) return `${m}m lalu`;
  return `${Math.floor(m / 60)}j lalu`;
}

export function left(iso, now = Date.now()) {
  const m = Math.max(0, Math.round((Date.parse(iso) - now) / 60000));
  if (m < 60) return `tamat ${m}m`;
  return `tamat ${Math.floor(m / 60)}j`;
}

export const TZ = 'Asia/Kuala_Lumpur';

export function clock(iso, withSeconds = false) {
  if (!iso) return '—';
  const opt = { hour: '2-digit', minute: '2-digit', timeZone: TZ };
  if (withSeconds) opt.second = '2-digit';
  return new Date(iso).toLocaleTimeString('ms-MY', opt);
}

// ---------- warna kategori ----------
export const CAT_COLORS = {
  Semasa: '#38BDF8', Kewangan: '#A78BFA', Teknologi: '#22D3EE', Geopolitik: '#F472B6',
  Sukan: '#34D399', Bencana: '#FB923C', Viral: '#FBBF24'
};
export const catColor = (c) => CAT_COLORS[c] || '#93A4B8';

// ---------- prompt Claude (dijana hanya bila butang ditekan) ----------
const ASKS = {
  seo: 'Tulis SEO article dalam Bahasa Melayu untuk pembaca Malaysia. Beri: 5 cadangan tajuk (maks 60 aksara), meta description (maks 155 aksara), kata kunci utama + 5 sokongan, rangka H2/H3, artikel penuh kira-kira 800 patah perkataan yang ditulis semula sepenuhnya, 3 soalan People Also Ask, dan senarai sumber untuk dipautkan.',
  poster: `Reka poster berita dalam Canva menggunakan connector Canva (jika belum disambung, beritahu saya dan berikan brief sahaja).
Gaya: terminal kewangan ala Bloomberg - latar hitam pekat, tajuk besar putih tebal, aksen oren/amber, label kecil huruf besar fon monospace (contoh "MALAYSIA · KEWANGAN · BREAKING"), garis grid nipis, angka utama besar berwarna amber, tiada foto stok. Jangan guna logo, nama atau tanda dagang Bloomberg; jenama poster ialah "KAKI FOWARD".
Isi: tajuk maksimum 8 perkataan dalam Bahasa Melayu, 3 fakta ringkas (angka hanya jika ada dalam sumber), kredit sumber kecil di bawah, tarikh.
Saiz: buat dua reka bentuk, 1080x1080 (feed) dan 1080x1920 (story/reels). Selepas siap, beri pautan Canva untuk saya edit.`,
  video: 'Tulis skrip video explainer 45 hingga 60 saat dalam Bahasa Melayu (kira-kira 130 patah perkataan): hook 3 saat, 6 hingga 8 babak dengan cadangan B-roll, teks atas skrin, dan CTA.'
};

export function buildPrompt(kind, a) {
  const others = (a.other_sources || []).map((o) => `- ${o.source}: ${o.url}`).join('\n');
  return `${ASKS[kind]}

CERITA
Tajuk: ${a.title}
Ringkasan: ${a.summary || '-'}
Sumber utama: ${a.source} - ${a.url}${others ? `\nSumber lain:\n${others}` : ''}
Dilaporkan oleh ${a.sources_count || 1} portal. Masa terbit: ${a.published_at}

Peraturan: buka dan semak fakta pada URL sumber, jangan salin ayat dari sumber, jangan reka angka atau petikan. Tambah sudut "apa kesannya kepada rakyat Malaysia" jika berkaitan.`;
}

export const isMobile = () =>
  typeof navigator !== 'undefined' && /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

export function claudeDesktopLink(kind, a) {
  return 'claude://claude.ai/new?q=' + encodeURIComponent(buildPrompt(kind, a));
}

export async function copyAndOpenClaude(kind, a) {
  const text = buildPrompt(kind, a);
  try { await navigator.clipboard.writeText(text); } catch { /* pelayar tidak benarkan salin */ }
  window.open('https://claude.ai/new', '_blank', 'noopener');
}
