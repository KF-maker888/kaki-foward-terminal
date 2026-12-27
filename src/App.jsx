import React, { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { fetchCats, fetchNews, fetchPicks, fetchReading, fetchTopics, fetchViral, loadSettings, saveSettings } from './lib.js';
import { demoCats, demoData, demoPicks, demoReading, demoTopics, demoViral } from './demo.js';
import Stories from './components/Stories.jsx';
import Picks from './components/Picks.jsx';
import Reading from './components/Reading.jsx';
import Internet from './components/Internet.jsx';
import Kucing from './components/Kucing.jsx';
import Kewangan from './components/Kewangan.jsx';
import { KW_ITEMS, picksForKw } from './kewangan.js';
import Header from './components/Header.jsx';
import Notis from './components/Notis.jsx';
import Ticker from './components/Ticker.jsx';
import Sidebar from './components/Sidebar.jsx';
import Carousel from './components/Carousel.jsx';
import Feed from './components/Feed.jsx';
import RightPanel from './components/RightPanel.jsx';
import Settings from './components/Settings.jsx';
import UrlJana from './components/UrlJana.jsx';

const Peta = lazy(() => import('./components/Peta.jsx'));   // bentuk negara agak besar: dimuat bila menu dibuka

const REFRESH_MS = 5 * 60 * 1000;

// Portal Malaysia (sama seperti sources.csv, wilayah Malaysia). Dipakai oleh kategori "Malaysia" dan Pengesan Jurang.
const MY_PORTAL_NAMES = new Set([
  'bernama', 'bernama bm', 'malay mail', 'the star', 'malaysiakini', 'malaysiakini bm', 'free malaysia today', 'thesun',
  'kosmo', 'harian metro', 'berita harian', 'sinar harian', 'astro awani', 'malaysianow', 'borneo post', 'says',
  'lowyat.net', 'technave', 'soyacincau', 'the edge malaysia', 'businesstoday malaysia', 'the malaysian reserve',
  'stadium astro', 'the star business', 'malay mail money', 'nst business', 'bernama business', 'bank negara malaysia',
  'malaysian defence', 'new straits times', 'nst', 'utusan malaysia', 'free malaysia today (fmt)'
]);
const isMyPortal = (name = '') => MY_PORTAL_NAMES.has(name.trim().toLowerCase());
export const MY_CAT = '__MY__';
// Laman khusus yang jarang terbit (disimpan 30 hari oleh pengumpul): 5 terbaru diletak di atas kategorinya
const PINNED = { Geopolitik: 'malaysian defence' };
const PIN_MAX = 5;
/** Versi cerita untuk paparan Malaysia: guna penerbit Malaysia (wakil, atau portal Malaysia dalam senarai portal lain). */
export const myVersion = (a) => {
  if (isMyPortal(a.source)) return a;
  const o = (a.other_sources || []).find((x) => isMyPortal(x.source));
  if (!o) return null;
  return { ...a, source: o.source, url: o.url, via: a.source,
    other_sources: [{ source: a.source, url: a.url }, ...(a.other_sources || []).filter((x) => x !== o)] };
};
/** Viral: headline utama di muka depan portal, BREAKING, TRENDING, atau dilapor 3+ portal. */
const VIRAL_LABELS = ['HEADLINE', 'BREAKING', 'TRENDING'];
export const isViral = (a) => (a.labels || []).some((l) => VIRAL_LABELS.includes(l)) || a.sources_count >= 3;
export const isGap = (a) =>
  a.region !== 'Malaysia' && !isMyPortal(a.source) && !(a.other_sources || []).some((o) => isMyPortal(o.source));

export default function App() {
  const [settings, setSettings] = useState(loadSettings);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showSettings, setShowSettings] = useState(false);
  const [now, setNow] = useState(Date.now());

  const [view, setView] = useState('radar');       // radar | latest | viral | gap | stories | reading | picks | kewangan | internet | kucing | peta
  const [topics, setTopics] = useState([]);
  const [topicsState, setTopicsState] = useState({ loading: false, error: '' });
  const [picks, setPicks] = useState([]);
  const [picksState, setPicksState] = useState({ loading: true, error: '' });
  const [reading, setReading] = useState([]);
  const [readingState, setReadingState] = useState({ loading: false, error: '' });
  const [viral, setViral] = useState([]);
  const [viralState, setViralState] = useState({ loading: false, error: '' });
  const [cats, setCats] = useState([]);
  const [catsState, setCatsState] = useState({ loading: false, error: '' });
  const [pickLabel, setPickLabel] = useState('');
  const [region, setRegion] = useState('');
  const [category, setCategory] = useState('');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('latest');
  const [typeTab, setTypeTab] = useState('all');   // all | news | feature
  const [paidOnly, setPaidOnly] = useState(false);

  const connected = !!(settings.apiUrl && settings.apiKey) || settings.demo;

  const load = useCallback(async () => {
    if (settings.demo) { setData(demoData()); setError(''); return; }
    if (!settings.apiUrl || !settings.apiKey) return;
    setLoading(true);
    try {
      setData(await fetchNews(settings));
      setError('');
    } catch (e) {
      setError(`Gagal ambil berita: ${e.message}. Semak URL Apps Script dan API_KEY dalam Tetapan.`);
    } finally {
      setLoading(false);
      setNow(Date.now());
    }
  }, [settings]);

  useEffect(() => { load(); }, [load]);

  // Bank Cerita: dimuat hanya bila menu dibuka, dan dimuat semula bila berita dimuat semula
  const loadTopics = useCallback(async () => {
    if (settings.demo) { setTopics(demoTopics()); return; }
    if (!settings.apiUrl || !settings.apiKey) return;
    setTopicsState({ loading: true, error: '' });
    try {
      setTopics(await fetchTopics(settings));
      setTopicsState({ loading: false, error: '' });
    } catch (e) {
      setTopicsState({ loading: false, error: `Gagal ambil Bank Cerita: ${e.message}. Pastikan Code.gs terkini sudah di-deploy (New version).` });
    }
  }, [settings]);
  useEffect(() => { if (view === 'stories') loadTopics(); }, [view, loadTopics, data]);

  // Bacaan Sumber: sama seperti Bank Cerita, dimuat bila menu dibuka
  const loadReading = useCallback(async () => {
    if (settings.demo) { setReading(demoReading()); return; }
    if (!settings.apiUrl || !settings.apiKey) return;
    setReadingState({ loading: true, error: '' });
    try {
      setReading(await fetchReading(settings));
      setReadingState({ loading: false, error: '' });
    } catch (e) {
      setReadingState({ loading: false, error: `Gagal ambil Bacaan Sumber: ${e.message}.` });
    }
  }, [settings]);
  useEffect(() => { if (view === 'reading') loadReading(); }, [view, loadReading, data]);

  // Viral Internet: dimuat bila menu dibuka, dan bersama setiap muat semula berita selagi menu terbuka
  const loadViral = useCallback(async () => {
    if (settings.demo) { setViral(demoViral()); return; }
    if (!settings.apiUrl || !settings.apiKey) return;
    setViralState({ loading: true, error: '' });
    try {
      setViral(await fetchViral(settings));
      setViralState({ loading: false, error: '' });
    } catch (e) {
      setViralState({ loading: false, error: `Gagal ambil Viral Internet: ${e.message}.` });
    }
  }, [settings]);
  useEffect(() => { if (view === 'internet') loadViral(); }, [view, loadViral, data]);

  // Dunia Kucing: dimuat bersama setiap muat semula berita kerana bilangannya dipapar di panel kiri
  const loadCats = useCallback(async () => {
    if (settings.demo) { setCats(demoCats()); return; }
    if (!settings.apiUrl || !settings.apiKey) return;
    setCatsState({ loading: true, error: '' });
    try {
      setCats(await fetchCats(settings));
      setCatsState({ loading: false, error: '' });
    } catch (e) {
      setCatsState({ loading: false, error: `Gagal ambil Dunia Kucing: ${e.message}.` });
    }
  }, [settings]);
  useEffect(() => { loadCats(); }, [loadCats, data]);

  // Cerita Pilihan: dipapar di panel kanan, jadi dimuat bersama setiap muat semula berita
  const loadPicks = useCallback(async () => {
    if (settings.demo) { setPicks(demoPicks()); setPicksState({ loading: false, error: '' }); return; }
    if (!settings.apiUrl || !settings.apiKey) return;
    try {
      setPicks(await fetchPicks(settings));
      setPicksState({ loading: false, error: '' });
    } catch (e) {
      setPicksState({ loading: false, error: `Gagal ambil Cerita Pilihan: ${e.message}.` });
    }
  }, [settings]);
  useEffect(() => { loadPicks(); }, [loadPicks, data]);
  const openPicks = useCallback((label = '') => { setPickLabel(label); setView('picks'); window.scrollTo({ top: 0 }); }, []);

  useEffect(() => {
    const t = setInterval(load, REFRESH_MS);
    const c = setInterval(() => setNow(Date.now()), 60000);
    return () => { clearInterval(t); clearInterval(c); };
  }, [load]);

  const articles = useMemo(() => data?.articles || [], [data]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const base = category === MY_CAT ? articles.map(myVersion).filter(Boolean) : articles;
    const seenUrl = new Set();
    let list = base.filter((a) => (seenUrl.has(a.url) ? false : seenUrl.add(a.url))).filter((a) =>
      (!region || a.region === region) &&
      (!category || category === MY_CAT || a.category === category) &&
      (typeTab === 'all' || a.type === typeTab) &&
      (!paidOnly || a.paid) &&
      (!q || `${a.title} ${a.summary} ${a.source}`.toLowerCase().includes(q))
    );
    if (view === 'viral') list = list.filter((a) => isViral(a));
    if (view === 'gap') list = list.filter(isGap);
    const byLatest = (x, y) => (x.published_at < y.published_at ? 1 : -1);
    const byScore = (x, y) => y.score - x.score || byLatest(x, y);
    const order = view === 'latest' ? 'latest' : view === 'radar' ? sort : 'score';
    list = [...list].sort(order === 'latest' ? byLatest : byScore);
    const isPin = (a) => a.source.toLowerCase() === PINNED[category];
    const pins = list.filter(isPin).sort(byLatest).slice(0, PIN_MAX);
    return pins.length ? [...pins, ...list.filter((a) => !pins.includes(a))] : list;
  }, [articles, region, category, typeTab, paidOnly, query, view, sort]);

  // Peta Berita: hanya kotak carian di atas dipakai; tempoh dan topik ada tapisannya sendiri
  const searched = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? articles.filter((a) => `${a.title} ${a.summary} ${a.source}`.toLowerCase().includes(q)) : articles;
  }, [articles, query]);

  const top10 = useMemo(() => pickCarousel(filtered), [filtered]);

  const regions = useMemo(() => countBy(articles, 'region'), [articles]);
  const categories = useMemo(() => countBy(articles, 'category'), [articles]);
  const gapCount = useMemo(() => articles.filter(isGap).length, [articles]);
  const myCount = useMemo(() => articles.filter((a) => myVersion(a)).length, [articles]);
  const viralCount = useMemo(
    () => articles.filter((a) => isViral(a)).length,
    [articles]
  );

  function onSaveSettings(s) {
    saveSettings(s);
    setSettings({ ...s });
    setShowSettings(false);
  }

  if (!connected || showSettings) {
    return (
      <Settings
        initial={settings}
        firstRun={!connected}
        onSave={onSaveSettings}
        onCancel={connected ? () => setShowSettings(false) : null}
      />
    );
  }

  return (
    <div className="app">
      <Header
        query={query} setQuery={setQuery}
        region={region} setRegion={setRegion} regions={regions}
        category={category} setCategory={setCategory} categories={categories}
        onRefresh={() => { window.dispatchEvent(new Event('kf-refresh')); load(); }} loading={loading} updatedAt={data?.updated_at}
        demo={!!data?.demo} onSettings={() => setShowSettings(true)}
        notis={<Notis articles={articles} isMyPortal={isMyPortal} />}
      />
      <Ticker articles={articles} />
      {error && <div className="banner error" role="alert">{error}</div>}
      <div className={`layout ${view === 'peta' ? 'wide' : ''}`}>
        <Sidebar
          view={view} setView={setView}
          total={articles.length} viralCount={viralCount} gapCount={gapCount}
          categories={categories} category={category} setCategory={setCategory} myCount={myCount} pickCount={picks.length} catCount={cats.length} openPicks={openPicks}
          kwCount={KW_ITEMS.length + picksForKw(picks).length}
          sources={data?.sources}
        />
        <main className="center">
          {view === 'peta' ? (
            <Suspense fallback={<div className="card muted">Memuatkan peta…</div>}><Peta articles={searched} loading={loading && !data} now={now} /></Suspense>
          ) : view === 'stories' ? (
            <Stories topics={topics} loading={topicsState.loading} error={topicsState.error} now={now} />
          ) : view === 'reading' ? (
            <Reading items={reading} loading={readingState.loading} error={readingState.error} />
          ) : view === 'internet' ? (
            <Internet items={viral} loading={viralState.loading} error={viralState.error} now={now} />
          ) : view === 'kucing' ? (
            <Kucing items={cats} loading={catsState.loading} error={catsState.error} now={now} />
          ) : view === 'picks' ? (
            <Picks picks={picks} loading={picksState.loading} error={picksState.error} label={pickLabel} setLabel={setPickLabel} />
          ) : view === 'kewangan' ? (
            <Kewangan picks={picks} />
          ) : (
            <>
              <UrlJana articles={articles} />
              <Carousel items={top10} now={now} />
              <Feed
                items={filtered} now={now} view={view}
                sort={sort} setSort={setSort}
                typeTab={typeTab} setTypeTab={setTypeTab}
                paidOnly={paidOnly} setPaidOnly={setPaidOnly}
                loading={loading && !data}
              />
            </>
          )}
        </main>
        {view !== 'peta' && <RightPanel data={data} regions={regions} articles={articles} now={now} setRegion={setRegion}
          picks={picks} picksState={picksState} openPicks={openPicks} />}
      </div>
    </div>
  );
}

/**
 * Carousel 10 berita:
 *  A) hanya cerita "panas": dilapor 2+ portal, atau berlabel BREAKING
 *  B) keutamaan Malaysia: sekurang-kurangnya 5 berita Malaysia (jika ada), baki berita global terkini
 * Jika cerita panas kurang dari 10, baki diisi dengan berita terkini biasa (Malaysia dahulu).
 */
export function pickCarousel(list, size = 10, myQuota = 5) {
  const latest = [...list].sort((x, y) => (x.published_at < y.published_at ? 1 : -1));
  const hot = (a) => a.sources_count >= 2 || (a.labels || []).includes('BREAKING');
  const isMy = (a) => a.region === 'Malaysia';
  const picked = [];
  const take = (pred, max) => {
    for (const a of latest) {
      if (picked.length >= size || max <= 0) break;
      if (!picked.includes(a) && pred(a)) { picked.push(a); max -= 1; }
    }
  };
  take((a) => hot(a) && isMy(a), myQuota);          // B: Malaysia panas dahulu
  take((a) => hot(a) && !isMy(a), size);            // A: global panas
  take((a) => hot(a), size);                        // baki panas (Malaysia lebih)
  take((a) => isMy(a), size);                       // tiada cukup panas: Malaysia terkini
  take(() => true, size);                           // akhir sekali: apa-apa terkini
  return picked.sort((x, y) => (x.published_at < y.published_at ? 1 : -1));
}

function countBy(list, key) {
  const m = {};
  list.forEach((a) => { const k = a[key] || 'Lain-lain'; m[k] = (m[k] || 0) + 1; });
  return Object.entries(m).sort((a, b) => b[1] - a[1]);
}
