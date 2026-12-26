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
  url.searchParams.set('limit', '5000');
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

/** Bank Cerita: topik kekal dari tab TOPICS. */
export async function fetchTopics({ apiUrl, apiKey }) {
  const url = new URL(apiUrl);
  url.searchParams.set('key', apiKey);
  url.searchParams.set('view', 'topics');
  const resp = await fetch(url.toString(), { cache: 'no-store' });
  if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
  const data = await resp.json();
  if (data.error) throw new Error(data.error === 'unauthorized' ? 'API_KEY salah' : data.error);
  return data.topics || [];
}

/** Cerita Pilihan: berita luar negara yang dikutip setiap hari untuk storytelling (tab CERITA). */
export async function fetchPicks({ apiUrl, apiKey }) {
  const url = new URL(apiUrl);
  url.searchParams.set('key', apiKey);
  url.searchParams.set('view', 'cerita');
  url.searchParams.set('limit', '1');   // Code.gs lama tidak kenal view ini dan akan menghantar berita biasa
  const resp = await fetch(url.toString(), { cache: 'no-store' });
  if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
  const data = await resp.json();
  if (data.error) throw new Error(data.error === 'unauthorized' ? 'API_KEY salah' : data.error);
  if (!Array.isArray(data.cerita)) throw new Error('Apps Script belum dikemas kini');
  return sortPicks(data.cerita.filter((c) => c.title && /^https?:\/\//i.test(c.url)));
}

/** Bacaan Sumber: artikel dan video dari sumber pilihan (tab BACAAN, diisi oleh pengumpul ikut bacaan.csv). */
export async function fetchReading({ apiUrl, apiKey }) {
  const url = new URL(apiUrl);
  url.searchParams.set('key', apiKey);
  url.searchParams.set('view', 'bacaan');
  url.searchParams.set('limit', '1');   // Code.gs lama tidak kenal view ini dan akan menghantar berita biasa
  const resp = await fetch(url.toString(), { cache: 'no-store' });
  if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
  const data = await resp.json();
  if (data.error) throw new Error(data.error === 'unauthorized' ? 'API_KEY salah' : data.error);
  if (!Array.isArray(data.bacaan)) throw new Error('Apps Script belum dikemas kini');
  return data.bacaan.filter((x) => x.title && /^https?:\/\//i.test(x.url));
}

/** Viral Internet: cerita dan topik dari media sosial dan portal viral (tab VIRAL, diisi oleh pengumpul ikut viral.csv). */
export async function fetchViral({ apiUrl, apiKey }) {
  const url = new URL(apiUrl);
  url.searchParams.set('key', apiKey);
  url.searchParams.set('view', 'viral');
  url.searchParams.set('limit', '1');   // Code.gs lama tidak kenal view ini dan akan menghantar berita biasa
  const resp = await fetch(url.toString(), { cache: 'no-store' });
  if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
  const data = await resp.json();
  if (data.error) throw new Error(data.error === 'unauthorized' ? 'API_KEY salah' : data.error);
  if (!Array.isArray(data.viral)) throw new Error('Apps Script belum dikemas kini');
  const oldest = Date.now() - 24 * 3600e3;
  return data.viral.filter((x) => x.title && /^https?:\/\//i.test(x.url) && (x.type === 'topik' || Date.parse(x.published_at) > oldest));
}

/** Dunia Kucing: berita 24 jam, artikel dan URL video 7 hari (tab KUCING, diisi oleh pengumpul ikut kucing.csv). */
export async function fetchCats({ apiUrl, apiKey }) {
  const url = new URL(apiUrl);
  url.searchParams.set('key', apiKey);
  url.searchParams.set('view', 'kucing');
  url.searchParams.set('limit', '1');   // Code.gs lama tidak kenal view ini dan akan menghantar berita biasa
  const resp = await fetch(url.toString(), { cache: 'no-store' });
  if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
  const data = await resp.json();
  if (data.error) throw new Error(data.error === 'unauthorized' ? 'API_KEY salah' : data.error);
  if (!Array.isArray(data.kucing)) throw new Error('Apps Script belum dikemas kini');
  const now = Date.now();
  return data.kucing.filter((x) => x.title && /^https?:\/\//i.test(x.url) && now - Date.parse(x.published_at) <= (x.type === 'berita' ? 1 : 7) * 24 * 3600e3);
}

/** Cerita viral dalam bentuk berita untuk butang Jana, dengan arahan sahkan dahulu. */
export const viralAsArticle = (x) => ({
  ...x, viral: true,
  other_sources: [...(x.news_url ? [{ source: x.news_source, url: x.news_url }] : []), ...x.other_sources]
});

export const readingAsTopic = (x) => ({
  isTopic: true, title: x.title, niche: `${x.type === 'video' ? 'Video' : 'Artikel'} · ${x.source}`, region: 'Global', ref: x.url,
  synopsis: x.summary || `${x.type === 'video' ? 'Video' : 'Artikel'} dari ${x.source}. Buka rujukan untuk butiran penuh.`
});

/** Kutipan terbaru dahulu, kemudian skor cerita. */
export const sortPicks = (list) =>
  [...list].sort((a, b) => (b.collected_at || '').localeCompare(a.collected_at || '') || b.score - a.score);

/** Bentuk yang difahami oleh prompt storytelling (sama seperti topik Bank Cerita). */
export const pickAsTopic = (c) => ({
  isTopic: true, title: c.title, niche: `${c.label} · ${c.niche}`, region: 'Global', ref: c.url,
  synopsis: `${c.angle}${c.fact_status ? ` (Status fakta setakat ini: ${c.fact_status}, menurut ${c.source}.)` : ''}`
});

// ---------- format masa ----------
/** '2026-12-21' -> '21 Dis' (tanpa zon masa supaya hari tidak beralih). */
export function dayLabel(ymd) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(ymd || '');
  if (!m) return '';
  const bulan = ['Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun', 'Jul', 'Ogo', 'Sep', 'Okt', 'Nov', 'Dis'];
  return `${Number(m[3])} ${bulan[Number(m[2]) - 1] || ''}`;
}


export function ago(iso, now = Date.now()) {
  const m = Math.max(0, Math.round((now - Date.parse(iso)) / 60000));
  if (m < 60) return `${m}m lalu`;
  if (m >= 48 * 60) return `${Math.floor(m / 1440)} hari lalu`;
  return `${Math.floor(m / 60)}j lalu`;
}

export function left(iso, now = Date.now()) {
  const m = Math.max(0, Math.round((Date.parse(iso) - now) / 60000));
  if (m < 60) return `tamat ${m}m`;
  if (m >= 48 * 60) return `tamat ${Math.floor(m / 1440)} hari`;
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

// ---------- label Cerita Pilihan ----------
export const PICK_COLORS = {
  Kewangan: '#A78BFA', Bisnes: '#8B9CF6', Jenayah: '#EF5B6B', Teknologi: '#22D3EE', Sains: '#60A5FA',
  'Alam Sekitar': '#4ADE80', Sukan: '#34D399', Sejarah: '#F5B83D', Geopolitik: '#F472B6', Kemanusiaan: '#FB923C',
  Perang: '#F87171', Pertahanan: '#A3B18A', Angkasa: '#818CF8', Kesihatan: '#2DD4BF',
  'Penerbangan & Maritim': '#7DD3FC', 'Budaya & Makanan': '#FDBA74'
};
export const pickColor = (l) => PICK_COLORS[l] || '#93A4B8';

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
   - Induk utama, FB/IG feed 4:5 (terbaik untuk pembaca telefon): DAHeSGmdq3c
   - Induk FB/IG Story 9:16 1080x1920: DAHeSCrxyfw
2. Identiti visual KAKI FOWARD sudah ada dalam induk: JANGAN ubah fon, warna, logo KF, wordmark, garisan oren, tagline "Dunia Bergerak, Kita Bongkar" atau susun atur.
   - Fon: tajuk Barlow Condensed, angka utama Anton, fakta IBM Plex Sans, kategori/sumber/tarikh DM Sans. Jika fon dalam salinan berbeza, beritahu saya; jangan tukar senyap-senyap.
   - Warna: oren #FF4B16, putih #FFFFFF, arang #171717, kelabu #A5A5A5.
   - Latar: induk ada lapisan hitam 60% di atas latar. Jika saya beri gambar berita (fail atau URL gambar yang saya ada hak guna), muat naik dan jadikan latar halaman (set_background dengan media_id) supaya lapisan gelap itu menggelapkannya. Jika tiada gambar daripada saya, kekalkan latar gelap biasa. Jangan ambil gambar dari portal berita tanpa kebenaran, dan jangan guna gambar AI yang kelihatan seperti foto sebenar kejadian.
   Kemudian ganti teks sahaja (replace_text, tukar di tempat yang sama, jangan tambah atau buang elemen):
   - "Tajuk berita di sini, maksimum lapan perkataan sahaja" -> HEADLINE HOOK maksimum 8 perkataan, ditulis dalam HURUF BESAR, yang buat orang berhenti scroll. Guna satu teknik: angka mengejut, soalan, kesan terus kepada pembaca ("Duit poket anda..."), kontras, atau "ini sebab...". Mesti tepat dengan fakta sumber: jangan clickbait palsu, jangan besar-besarkan, jangan guna "TULAR"/"MENGEJUTKAN" jika tidak benar. Beri 3 pilihan hook dahulu dalam chat, kemudian guna yang paling kuat dalam poster
   - "BREAKING" -> BREAKING / TERKINI / ANALISIS / KADAR FAEDAH (pilih yang sesuai, maksimum 12 aksara)
   - "MALAYSIA · KEWANGAN" -> WILAYAH · KATEGORI cerita ini, huruf besar
   - "00.0%" -> angka utama dari sumber (contoh 3.00%, RM1.2B, +4.5%). Jika sumber tiada angka, guna tahun atau masa kejadian; jangan reka angka
   - "LABEL ANGKA UTAMA" -> maksud angka itu, huruf besar, maksimum 30 aksara
   - Tiga baris "Fakta ... ringkas dari sumber" -> 3 fakta, maksimum 45 aksara setiap satu (kekalkan "▸ " di depan)
   - "SUMBER: NAMA PORTAL" -> SUMBER: nama portal (huruf besar)
   - "21 DIS 2026 · 08:00 MYT" -> tarikh dan masa terbit dalam waktu Malaysia
3. Tajuk reka bentuk: "KF Poster - <tajuk ringkas>". Semak thumbnail: tiada teks bertindih atau terkeluar. Jika tajuk terlalu panjang, pendekkan tajuk, jangan kecilkan fon.
4. Eksport kedua-dua salinan sebagai PNG (kualiti tertinggi; versi 4:5 pada 1080 x 1350 piksel, Story pada 1080 x 1920) dan beri pautan muat turun serta pautan edit Canva. Jangan guna logo atau nama Bloomberg.`,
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

// ---------- Bank Cerita (storytelling) ----------
const STORY_STRUCT = `Artikel ialah KISAH STORYTELLING kira-kira 1,500 hingga 2,000 patah perkataan, ditulis sepenuhnya dalam ayat anda sendiri. Struktur H2 (sesuaikan tajuk H2 dengan kisah, jangan guna perkataan "Bahagian"):
  1. Hook pembuka: babak atau persoalan yang membuat pembaca mahu tahu (misteri, ironi atau angka besar)
  2. Latar belakang: siapa, di mana, keadaan ketika itu
  3. Kebangkitan: bagaimana mereka berjaya atau membesar
  4. Titik retak: keputusan, kesilapan atau tanda amaran pertama
  5. Kemuncak: kejatuhan, pendedahan atau kejayaan besar
  6. Siasatan dan akibat: tindakan pihak berkuasa, mahkamah, pasaran (jika berkaitan)
  7. Persoalan yang masih tinggal / ke mana wang itu pergi (jika berkaitan)
  8. Pengajaran untuk pembaca Malaysia (pelabur, usahawan, pengguna)
  9. Status terkini (semak dengan carian web)
Guna carian web untuk semua fakta. Utamakan sumber asal: dokumen mahkamah, pengawal selia (DOJ, SEC, Suruhanjaya Sekuriti, Bursa), laporan rasmi dan media arus perdana; Wikipedia hanya sebagai titik mula. Senaraikan setiap sumber dalam bahagian Sumber. Bezakan dengan jelas fakta, dakwaan dan analisis anda. Jangan reka dialog, petikan, nama atau angka. Untuk kes mahkamah yang masih berjalan atau individu yang belum disabitkan, guna perkataan "didakwa" dan rujuk keputusan rasmi sahaja. Untuk legenda atau harta karun, bezakan dengan jelas cerita rakyat daripada bukti sejarah dan pandangan ahli sejarah.`;

function storyPrompt(kind, t) {
  const intro = `LANGKAH 0 - FAKTA RINGKAS DAN GARIS MASA (buat dahulu, sebelum yang lain)
Cari maklumat dengan carian web, mula dari rujukan di bawah, kemudian beri:
- Satu ayat inti kisah ini
- Garis masa 6 hingga 10 peristiwa penting (tahun - apa berlaku)
- Tokoh utama dan peranan mereka
- Angka utama (hanya angka yang disahkan sumber, nyatakan sumbernya)
- Status terkini, dan apa yang masih dipertikaikan atau belum disahkan
Gunakan fakta daripada langkah ini untuk semua bahagian seterusnya.

`;
  const seo = ASKS.seo
    .replace('untuk diterbitkan di blog Blogger saya.', 'untuk diterbitkan di blog Blogger saya. Ini kisah storytelling (bukan berita semasa).')
    .replace('kenapa berita ini penting untuk pembaca', 'kenapa kisah ini menarik dan relevan untuk pembaca hari ini')
    .replace(/Artikel ialah KUPASAN PROFESIONAL[\s\S]*?secara adil\./, STORY_STRUCT);
  const poster = ASKS.poster
    .replace(/"BREAKING" -> [^\n]*/, '"BREAKING" -> MISTERI / SKANDAL / KEJATUHAN / KEJAYAAN / ASAL-USUL (pilih yang sesuai, maksimum 12 aksara)')
    .replace(/"MALAYSIA · KEWANGAN" -> [^\n]*/, '"MALAYSIA · KEWANGAN" -> WILAYAH · NICHE kisah ini, huruf besar (contoh "GLOBAL · MISTERI KEWANGAN")')
    .replace(/"00\.0%" -> [^\n]*/, '"00.0%" -> angka paling mengejutkan dalam kisah ini (contoh $65B, €1.9B, RM1), disahkan sumber; jika tiada angka, guna tahun peristiwa utama')
    .replace(/"21 DIS 2026 · 08:00 MYT" -> [^\n]*/, '"21 DIS 2026 · 08:00 MYT" -> tahun dan tempat peristiwa utama (contoh "1995 · SINGAPURA")')
    .replace(/"SUMBER: NAMA PORTAL" -> [^\n]*/, '"SUMBER: NAMA PORTAL" -> SUMBER: sumber utama yang dirujuk (contoh "SUMBER: DOJ, REUTERS")');
  const asks = {
    combo: `Buat TIGA perkara untuk kisah di bawah, ikut turutan.\n\nBAHAGIAN 1 - ARTIKEL SEO\n${seo}\n\nBAHAGIAN 2 - POSTER CANVA (guna fakta yang sama dengan artikel)\n${poster}\n\nBAHAGIAN 3 - ${CAPTION}`,
    seo,
    poster: `${poster}\n\nKEMUDIAN - ${CAPTION}`,
    doc: `Tulis SKRIP DOKUMENTARI 3 hingga 8 minit dalam Bahasa Melayu santai untuk penonton Malaysia (kira-kira 450 hingga 1,100 patah perkataan narasi).
Format setiap babak: [Babak N · anggaran saat] NARASI (ayat pendek, mudah dibaca kuat) | VISUAL (cadangan: peta, garis masa, dokumen, foto arkib berlesen, grafik angka, B-roll) | TEKS SKRIN (maks 6 perkataan).
Struktur: hook 10 saat pertama (persoalan atau angka mengejut) -> latar -> kebangkitan -> titik retak -> kemuncak -> akibat -> persoalan yang tinggal -> pengajaran -> CTA (ikuti page untuk kisah seterusnya).
Tandakan [SEMAK] pada mana-mana fakta yang anda kurang pasti. Ikut peraturan fakta yang sama: tiada dialog, petikan atau angka rekaan; "didakwa" untuk kes yang belum diputuskan; bezakan legenda daripada fakta.
Akhiri dengan senarai sumber dan 3 cadangan tajuk video (maks 60 aksara) serta 1 cadangan thumbnail.`,
    video: ASKS.video
  };
  const hook = t.hook_title
    ? `\nPencetus berita hari ini: "${t.hook_title}" (${t.hook_source}) ${t.hook_url}\nGuna ini sebagai sudut "kenapa kisah ini relevan sekarang" di pembuka dan di bahagian status terkini.`
    : '';
  return `${intro}${asks[kind] || asks.combo}

KISAH
Tajuk: ${t.title}
Niche: ${t.niche}
Wilayah: ${t.region || '-'}
Sinopsis: ${t.synopsis || '-'}
Rujukan permulaan: ${t.ref || '-'}${hook}

Peraturan: semak setiap fakta dengan carian web, jangan salin ayat dari mana-mana sumber, jangan reka angka, petikan atau dialog. Tambah sudut pengajaran untuk pembaca Malaysia.`;
}

export function buildPrompt(kind, a) {
  if (a.isTopic) return storyPrompt(kind, a);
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
${a.viral ? `CERITA VIRAL, BELUM DISAHKAN: sebelum menulis, cari sekurang-kurangnya satu laporan media arus perdana atau kenyataan rasmi. Jika tiada, berhenti selepas Langkah 0 dan beritahu saya. Tulis dakwaan sebagai "didakwa", dan jangan dedahkan nama, wajah atau maklumat peribadi orang awam yang terlibat.\n` : ''}`}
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
