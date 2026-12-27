// Notis Berita Dunia: pilih berita dunia yang baru masuk sejak kemas kini lepas.
export const NOTIS_MS = 5000;          // setiap notis hilang selepas 5 saat
export const NOTIS_MAX = 3;            // paling banyak 3 notis setiap kemas kini
const FRESH_MS = 3 * 3600 * 1000;      // berita yang terbit lebih 3 jam lalu tidak dikira terkini
const WORLD_CATS = new Set(['Semasa', 'Geopolitik', 'Bencana', 'Viral']);
const SOFT = /sport|cricket|football|soccer|tennis|entertainment|lifestyle|celebrit|\bT20\b|premier league|world cup/i;   // sukan dan hiburan yang dilabel Semasa
const KEY = 'kf-notis-v1', SHOWN_KEY = 'kf-notis-papar-v1';

/** Semua URL satu cerita (wakil dan portal lain): wakil boleh bertukar, ceritanya tetap sama. */
export const storyUrls = (a) => [a.url, ...(a.other_sources || []).map((o) => o.url)].filter(Boolean);

export const isWorld = (a, isMyPortal) =>
  a.region !== 'Malaysia' && !isMyPortal(a.source) && a.type !== 'feature' && WORLD_CATS.has(a.category) && !SOFT.test(`${a.url} ${a.title}`);

/** Cerita yang belum ada dalam `known`. BREAKING, geopolitik, bencana dan yang dilapor banyak portal didahulukan, kemudian yang paling baru. */
export function pickNew(articles, known, isMyPortal, now = Date.now()) {
  const rank = (a) => ((a.labels || []).includes('BREAKING') ? 2 : 0) + (a.category === 'Geopolitik' || a.category === 'Bencana' ? 1 : 0) + (a.sources_count >= 2 ? 1 : 0);
  return articles
    .filter((a) => /^https?:\/\//i.test(a.url) && isWorld(a, isMyPortal) && now - Date.parse(a.published_at) <= FRESH_MS && !storyUrls(a).some((u) => known.has(u)))
    .sort((x, y) => rank(y) - rank(x) || Date.parse(y.published_at) - Date.parse(x.published_at))
    .slice(0, NOTIS_MAX);
}

const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storan tidak tersedia */ } };

/** app: kad dalam terminal. skrin: notis peranti bila terminal terbuka di belakang. */
export const loadNotis = () => ({ app: true, skrin: false, ...read(KEY, {}) });
export const saveNotis = (v) => write(KEY, v);
/** URL notis yang sudah dipapar, supaya buka semula app tidak mengulang notis sama. */
export const loadShown = () => { const v = read(SHOWN_KEY, []); return Array.isArray(v) ? v : []; };
export const saveShown = (urls) => write(SHOWN_KEY, urls.slice(-150));

export const canScreen = () => typeof Notification !== 'undefined';
export const screenAllowed = () => canScreen() && Notification.permission === 'granted';

/** Notis peranti, ditutup sendiri selepas 5 saat. Android perlukan service worker. */
export async function screenNotis(a) {
  const tag = 'kf-dunia-' + a.id;
  const opt = { body: a.source, icon: '/icons/icon-192.png', tag, data: { url: a.url } };
  try {
    const reg = await navigator.serviceWorker?.getRegistration();
    if (reg) {
      await reg.showNotification(a.title, opt);
      setTimeout(async () => (await reg.getNotifications({ tag })).forEach((n) => n.close()), NOTIS_MS);
    } else {
      const n = new Notification(a.title, opt);
      n.onclick = () => { window.open(a.url, '_blank', 'noopener'); n.close(); };
      setTimeout(() => n.close(), NOTIS_MS);
    }
  } catch { /* peranti menolak notis */ }
}
