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
  seo: `Tulis SEO article dalam Bahasa Melayu untuk pembaca Malaysia, untuk diterbitkan di blog Blogger saya.
Gaya bahasa: santai dan mesra macam berbual dengan kawan, ayat pendek, guna "anda", boleh selit perkataan harian Malaysia (contoh: "korang", "memang", "jom", "takpe") secara sederhana, tapi tetap jelas dan tepat. Elak bahasa skema/akademik dan ayat terjemahan kaku. Perenggan pembuka mesti ada hook 1 hingga 2 ayat yang terus beritahu kenapa berita ini penting untuk pembaca. Fakta, angka dan nama mesti tepat seperti dalam sumber.
Beri dahulu (teks biasa): 5 cadangan tajuk (maks 60 aksara), kata kunci utama + 5 sokongan, dan 3 soalan People Also Ask.
Kemudian beri PAKEJ BLOGGER, siap untuk disalin:
- TAJUK POST: tajuk terbaik daripada 5 cadangan
- LABEL: 3 hingga 5 label dipisahkan koma (contoh: Kewangan, Malaysia, OPR)
- PENERANGAN CARIAN (search description): maks 150 aksara
- PERMALINK TERSUAI: slug pendek huruf kecil dengan sengkang, tanpa tarikh
- ALT TEXT POSTER: satu ayat deskriptif (maks 120 aksara) mengandungi kata kunci utama, untuk gambar poster
- HTML: satu blok kod \`\`\`html sahaja, untuk ditampal dalam paparan HTML Blogger. BARIS PERTAMA mesti tepat seperti ini dan dikhaskan untuk poster yang saya muat naik sendiri (jangan ubah, jangan letak apa-apa sebelumnya):
<p style="text-align: center;"><b>[MASUKKAN POSTER DI SINI · saiz Extra Large · padam teks ini]</b></p>
Selepas baris itu baru mula artikel. Guna hanya <h2>, <h3>, <p>, <ul>, <li>, <strong>, <a>, <blockquote>. Tiada <html>, <head>, <body>, <h1>, <style>, <script> atau inline style (kecuali baris pertama poster di atas). Artikel ialah KUPASAN PROFESIONAL kira-kira 1,200 hingga 1,500 patah perkataan, ditulis semula sepenuhnya, bukan sekadar ulang poin berita. Struktur H2:
  1. Apa yang berlaku (ringkas, fakta utama)
  2. Latar belakang: bagaimana isu ini bermula, peristiwa atau data terdahulu yang berkaitan
  3. Kenapa ia penting: konteks lebih besar (ekonomi, politik, industri atau serantau) dan perbandingan dengan negara atau tempoh lain jika relevan
  4. Kesan kepada rakyat Malaysia: poket pengguna, peniaga/PKS, pelabur atau pekerja, ikut yang berkaitan
  5. Pandangan pelbagai pihak: sudut kerajaan/pihak berkuasa, pakar, industri dan pengkritik, secara seimbang
  6. Apa seterusnya: perkara untuk diperhatikan, tarikh atau keputusan akan datang, senario yang mungkin
  7. Kesimpulan ringkas
Guna carian web untuk latar belakang dan data konteks daripada sumber yang boleh dipercayai (agensi rasmi, bank pusat, portal berita utama), dan senaraikan setiap sumber tambahan dalam bahagian Sumber. Bezakan dengan jelas antara fakta yang dilaporkan dan analisis anda sendiri (contoh: "Ini bermakna...", "Secara analisis..."). Jangan reka petikan, nama pakar atau angka; jika data konteks tidak dapat disahkan, jangan masukkan. Untuk isu politik atau sensitif, kekal neutral dan bentangkan pandangan pihak yang berbeza secara adil. Akhiri dengan bahagian <h2>Soalan Lazim</h2> (3 soalan PAA) dan <h2>Sumber</h2> yang memaut ke URL sumber dengan target="_blank" rel="noopener nofollow".`,
  poster: `Buat poster berita dalam Canva menggunakan connector Canva, berdasarkan dua reka bentuk induk saya. JANGAN ubah reka bentuk induk dan JANGAN reka susun atur baru.
1. Guna copy-design untuk membuat salinan:
   - Induk utama, FB Page 4:5 HD 1440x1800 (terbaik untuk pembaca telefon): DAHeSGmdq3c
   - Induk FB/IG Story 9:16 1080x1920: DAHeSCrxyfw
2. Dalam setiap salinan, ganti teks sahaja (replace_text, tukar di tempat yang sama, jangan tambah atau buang elemen):
   - "Tajuk berita di sini, maksimum lapan perkataan sahaja" -> HEADLINE HOOK maksimum 8 perkataan yang buat orang berhenti scroll. Guna satu teknik: angka mengejut, soalan, kesan terus kepada pembaca ("Duit poket anda..."), kontras, atau "ini sebab...". Mesti tepat dengan fakta sumber: jangan clickbait palsu, jangan besar-besarkan, jangan guna "TULAR"/"MENGEJUTKAN" jika tidak benar. Beri 3 pilihan hook dahulu dalam chat, kemudian guna yang paling kuat dalam poster
   - "BREAKING" -> BREAKING / TERKINI / ANALISIS / KADAR FAEDAH (pilih yang sesuai, maksimum 12 aksara)
   - "MALAYSIA · KEWANGAN" -> WILAYAH · KATEGORI cerita ini, huruf besar
   - "00.0%" -> angka utama dari sumber (contoh 3.00%, RM1.2B, +4.5%). Jika sumber tiada angka, guna tahun atau masa kejadian; jangan reka angka
   - "LABEL ANGKA UTAMA" -> maksud angka itu, huruf besar, maksimum 30 aksara
   - Tiga baris "Fakta ... ringkas dari sumber" -> 3 fakta, maksimum 45 aksara setiap satu (kekalkan "▸ " di depan)
   - "SUMBER: NAMA PORTAL" -> SUMBER: nama portal (huruf besar)
   - "21 DIS 2026 · 08:00 MYT" -> tarikh dan masa terbit dalam waktu Malaysia
3. Tajuk reka bentuk: "KF Poster - <tajuk ringkas>". Semak thumbnail: tiada teks bertindih atau terkeluar. Jika tajuk terlalu panjang, pendekkan tajuk, jangan kecilkan fon.
4. Eksport kedua-dua salinan sebagai PNG (kualiti tertinggi) dan beri pautan muat turun serta pautan edit Canva. Jangan guna logo atau nama Bloomberg.`,
  video: 'Tulis skrip video explainer 45 hingga 60 saat dalam Bahasa Melayu (kira-kira 130 patah perkataan): hook 3 saat, 6 hingga 8 babak dengan cadangan B-roll, teks atas skrin, dan CTA.'
};

const CAPTION = `CAPTION FB PAGE (untuk dipost bersama poster), dalam satu blok teks siap salin:
- Baris 1: hook pendek yang sepadan dengan headline poster (boleh 1 emoji di depan)
- Ringkasan berita 3 hingga 4 ayat, gaya santai pembaca Malaysia, fakta dan angka tepat seperti sumber
- 3 poin penting bermula dengan "▸"
- 1 ayat "kenapa ini penting untuk anda"
- CTA: "Baca kupasan penuh di blog 👉 [PAUTAN BLOG]" (biar placeholder [PAUTAN BLOG] untuk saya ganti)
- Kredit: "Sumber: <nama portal>"
- 3 hingga 5 hashtag relevan (contoh #BeritaMalaysia #KakiFoward)
Maksimum kira-kira 120 patah perkataan, emoji secara sederhana, tiada clickbait palsu.`;

export function buildPrompt(kind, a) {
  const others = (a.other_sources || []).map((o) => `- ${o.source}: ${o.url}`).join('\n');
  const summary = `LANGKAH 0 - RINGKASAN ISI PENTING (buat dahulu, sebelum yang lain)
Buka dan baca URL sumber, kemudian beri ringkasan dalam Bahasa Melayu:
- Satu ayat inti: apa yang berlaku
- 5 hingga 7 poin isi penting: siapa, apa, bila, di mana, kenapa, dan angka utama (hanya angka yang ada dalam sumber)
- Kesan kepada rakyat Malaysia (jika berkaitan)
- Apa yang belum disahkan atau masih berkembang
Jika URL sumber tidak dapat dibuka (contohnya berbayar), beritahu saya dan guna sumber lain yang disenaraikan sahaja; jangan reka fakta.
Gunakan fakta daripada ringkasan ini untuk semua bahagian seterusnya.

`;
  const ask0 = kind === 'combo'
    ? `Buat TIGA perkara untuk cerita di bawah, ikut turutan.\n\nBAHAGIAN 1 - ARTIKEL SEO\n${ASKS.seo}\n\nBAHAGIAN 2 - POSTER CANVA (guna fakta yang sama dengan artikel)\n${ASKS.poster}\n\nBAHAGIAN 3 - ${CAPTION}`
    : kind === 'poster' ? `${ASKS.poster}\n\nKEMUDIAN - ${CAPTION}` : ASKS[kind];
  const ask = summary + ask0;
  return `${ask}

${a.fromUrl ? `CERITA (URL yang saya tampal sendiri)
URL: ${a.url}
Portal: ${a.source}
Buka URL ini dahulu dan ambil tajuk, tarikh terbit, nama portal dan fakta daripadanya. Jika URL tidak dapat dibuka (contohnya berbayar atau disekat), beritahu saya dan cari laporan berita yang sama daripada portal lain yang boleh dipercayai; jangan teka isi berita.
` : `CERITA
Tajuk: ${a.title}
Ringkasan: ${a.summary || '-'}
Sumber utama: ${a.source} - ${a.url}${others ? `\nSumber lain:\n${others}` : ''}
Dilaporkan oleh ${a.sources_count || 1} portal. Masa terbit: ${a.published_at}
`}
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
