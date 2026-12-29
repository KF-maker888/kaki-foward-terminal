import React, { useCallback, useEffect, useRef, useState } from 'react';
import CopyUrl from './CopyUrl.jsx';
import { ago, catColor } from '../lib.js';
import { NOTIS_MS, canScreen, loadNotis, loadShown, pickNew, saveNotis, saveShown, screenAllowed, screenNotis, storyUrls } from '../notis.js';

// Kekal selagi app terbuka, walaupun halaman Tetapan dibuka dan ditutup
const known = { current: null };

/** Loceng tetapan dan kad notis berita dunia. Satu kad pada satu masa, 5 saat setiap satu. */
export default function Notis({ articles, isMyPortal }) {
  const [pref, setPref] = useState(loadNotis);
  const [queue, setQueue] = useState([]);
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState('');
  const [hidden, setHidden] = useState(() => document.hidden);
  const box = useRef(null);
  const prefRef = useRef(pref);
  prefRef.current = pref;

  const change = (p) => { const v = { ...pref, ...p }; setPref(v); saveNotis(v); if (!v.app) setQueue([]); };

  useEffect(() => {
    if (!articles.length) return;
    const first = !known.current;
    if (first) known.current = new Set(loadShown());
    const fresh = pickNew(articles, known.current, isMyPortal);
    articles.forEach((a) => storyUrls(a).forEach((u) => known.current.add(u)));
    if (!fresh.length) return;
    const p = prefRef.current;
    if (document.hidden && p.skrin && screenAllowed()) fresh.slice().reverse().forEach(screenNotis);
    else if (p.app) setQueue((q) => (document.hidden ? fresh : [...q, ...fresh]));   // tab di belakang: simpan yang terbaru sahaja
    else return;
    saveShown([...loadShown(), ...fresh.flatMap(storyUrls)]);
  }, [articles, isMyPortal]);

  useEffect(() => {
    const f = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', f);
    return () => document.removeEventListener('visibilitychange', f);
  }, []);

  // 5 saat bermula bila kad benar-benar kelihatan
  const item = queue[0];
  const next = useCallback(() => setQueue((q) => q.slice(1)), []);
  useEffect(() => {
    if (!item || hidden) return;
    const t = setTimeout(next, NOTIS_MS);
    return () => clearTimeout(t);
  }, [item, hidden, next]);

  useEffect(() => {
    if (!open) return;
    const off = (e) => { if (e.type === 'keydown' ? e.key === 'Escape' : !box.current?.contains(e.target)) setOpen(false); };
    document.addEventListener('pointerdown', off);
    document.addEventListener('keydown', off);
    return () => { document.removeEventListener('pointerdown', off); document.removeEventListener('keydown', off); };
  }, [open]);

  async function toggleScreen(on) {
    setMsg('');
    if (!on) return change({ skrin: false });
    const perm = Notification.permission === 'default' ? await Notification.requestPermission() : Notification.permission;
    if (perm === 'granted') change({ skrin: true });
    else setMsg('Pelayar menyekat notis untuk laman ini. Benarkan Notifications dalam tetapan laman, kemudian cuba lagi.');
  }

  function test() {
    const a = pickNew(articles, new Set(), isMyPortal)[0];
    if (!a) return setMsg('Tiada berita dunia dalam 3 jam lepas untuk dipapar.');
    setMsg('');
    setQueue([{ ...a, test: Date.now() }]);
    if (pref.skrin && screenAllowed()) screenNotis(a);
  }

  const on = pref.app || pref.skrin;
  return (
    <>
      <div className="notis-set" ref={box}>
        <button className={`btn icon ${on ? 'notis-on' : ''}`} onClick={() => setOpen(!open)} aria-expanded={open} aria-label={`Notis berita dunia: ${on ? 'hidup' : 'mati'}`} title="Notis berita dunia">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9a6 6 0 0 1 12 0c0 6 2.5 7 2.5 7h-17S6 15 6 9" /><path d="M10 20a2.2 2.2 0 0 0 4 0" />{!on && <path d="M3 3l18 18" />}</svg>
        </button>
        {open && (
          <div className="notis-menu" role="group" aria-label="Tetapan notis">
            <b>Notis berita dunia</b>
            <label><input type="checkbox" checked={pref.app} onChange={(e) => change({ app: e.target.checked })} /> Kad dalam terminal</label>
            <label className={canScreen() ? '' : 'muted'}><input type="checkbox" checked={pref.skrin && screenAllowed()} disabled={!canScreen()} onChange={(e) => toggleScreen(e.target.checked)} /> Notis peranti bila terminal terbuka di belakang</label>
            {!canScreen() && <p className="muted small">Pelayar ini tidak menyokong notis peranti.</p>}
            {msg && <p className="error-text small" role="alert">{msg}</p>}
            <button className="btn" onClick={test}>Uji notis</button>
          </div>
        )}
      </div>
      <div className="notis-area" role="status" aria-live="polite">
        {item && !hidden && (
          <div className="notis" key={item.url + (item.test || '')} style={{ '--c': catColor(item.category), '--ms': `${NOTIS_MS}ms` }}>
            <a href={item.url} target="_blank" rel="noopener noreferrer" onClick={next}>
              <span className="notis-tag">BERITA DUNIA</span>
              <span className="notis-title">{item.title}</span>
              <span className="muted small">{item.source} · {ago(item.published_at)}</span>
            </a>
            <CopyUrl url={item.url} />
            <button className="notis-x" onClick={next} aria-label="Tutup notis">×</button>
            <span className="notis-bar" />
          </div>
        )}
      </div>
    </>
  );
}
