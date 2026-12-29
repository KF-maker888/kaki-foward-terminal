import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import CopyUrl from './CopyUrl.jsx';
import ClaudeButtons from './ClaudeButtons.jsx';
import { ago, catColor } from '../lib.js';
import { articleCountries, COUNTRIES } from '../geo/portals.js';
import { MAP_H, MAP_W, project } from '../geo/project.js';
import world from '../geo/world.json';

const TIMES = [[1, '1 jam'], [6, '6 jam'], [24, '24 jam']];
// [nama, barat, selatan, timur, utara]
const AREAS = [
  ['Dunia'], ['Asia Tenggara', 94, -10, 127, 24], ['Asia Timur', 102, 20, 146, 46], ['Timur Tengah', 32, 12, 62, 40],
  ['Eropah', -11, 36, 30, 60], ['Amerika Utara', -128, 24, -62, 56], ['Australia', 112, -44, 156, -9]
];
const LIVE_MIN = 30;           // denyut: ada berita dalam 30 minit lepas
const MAX_K = 14;
const PAGE = 25;
const POINTS = Object.fromEntries(Object.entries(COUNTRIES).map(([c, v]) => [c, project(v.lon, v.lat)]));
const CODE_BY_ID = Object.fromEntries(Object.entries(COUNTRIES).map(([c, v]) => [v.id, c]));
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

/** Pandangan {k, x, y}: skrin = k * peta + (x, y). k = 1 bermaksud seluruh dunia muat dalam bingkai. */
function limit(v, w, h, base) {
  const k = clamp(v.k, 1, MAX_K), s = k * base, mw = MAP_W * s, mh = MAP_H * s;
  return {
    k,
    x: mw <= w ? (w - mw) / 2 : clamp(v.x, w - mw, 0),
    y: mh <= h ? (h - mh) / 2 : clamp(v.y, h - mh, 0)
  };
}

/** Tolak bulatan yang bertindih supaya semuanya boleh dibaca dan ditekan. */
function spread(nodes) {
  const p = nodes.map((n) => ({ ...n, px: n.x, py: n.y }));
  for (let step = 0; step < 80; step += 1) {
    let moved = false;
    for (let i = 0; i < p.length; i += 1) for (let j = i + 1; j < p.length; j += 1) {
      const a = p[i], b = p[j], need = a.r + b.r + 2;
      let dx = b.px - a.px, dy = b.py - a.py, d = Math.hypot(dx, dy);
      if (d >= need) continue;
      if (d < 0.01) { dx = 1; dy = 0.3; d = 1; }
      const push = need - Math.hypot(b.px - a.px, b.py - a.py), wa = b.r / (a.r + b.r);   // bulatan besar kurang bergerak
      a.px -= (dx / d) * push * wa; a.py -= (dy / d) * push * wa;
      b.px += (dx / d) * push * (1 - wa); b.py += (dy / d) * push * (1 - wa);
      moved = true;
    }
    if (!moved) break;
  }
  return p;
}

/** Nama negara di bawah, atas, kanan atau kiri bulatan; ditinggalkan jika tiada ruang (nama tetap ada dalam senarai). */
function placeLabels(nodes, w, h) {
  const taken = nodes.map((n) => [n.px - n.r, n.py - n.r, n.px + n.r, n.py + n.r]);
  const hits = (b) => b[0] < 2 || b[1] < 2 || b[2] > w - 2 || b[3] > h - 2 || taken.some((t) => b[0] < t[2] && b[2] > t[0] && b[1] < t[3] && b[3] > t[1]);
  return nodes.map((n) => {
    const tw = n.name.length * 6.6 + 4, r = n.r + 3;
    const spots = [
      [n.px - tw / 2, n.py + r, 'middle', n.px, n.py + r + 11], [n.px - tw / 2, n.py - r - 14, 'middle', n.px, n.py - r - 3],
      [n.px + r, n.py - 7, 'start', n.px + r + 1, n.py + 4], [n.px - r - tw, n.py - 7, 'end', n.px - r - 1, n.py + 4]
    ];
    for (const [x, y, anchor, tx, ty] of spots) {
      const box = [x, y, x + tw, y + 14];
      if (!hits(box)) { taken.push(box); return { ...n, label: { anchor, x: tx, y: ty } }; }
    }
    return n;
  });
}

/** Peta Berita: berapa berita datang dari portal di setiap negara. Lokasi = ibu pejabat portal, bukan tempat kejadian. */
export default function Peta({ articles, loading, now }) {
  const [hours, setHours] = useState(24);
  const [cat, setCat] = useState('');
  const [sel, setSel] = useState('');
  const [portal, setPortal] = useState('');
  const [hover, setHover] = useState('');
  const [open, setOpen] = useState('');
  const [shown, setShown] = useState(PAGE);
  const [area, setArea] = useState('Dunia');
  const [grab, setGrab] = useState(false);
  const box = useRef(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [view, setView] = useState({ k: 1, x: 0, y: 0 });
  const { w, h } = size;
  const base = w ? Math.min(w / MAP_W, h / MAP_H) : 1;

  useEffect(() => {
    const fit = () => { const cw = box.current?.clientWidth || 0; if (cw) setSize({ w: cw, h: Math.round(clamp(cw * 0.5, 300, 600)) }); };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(box.current);
    return () => ro.disconnect();
  }, []);

  const goTo = useCallback((a) => {
    setArea(a[0]);
    if (a.length === 1) { setView(limit({ k: 1, x: 0, y: 0 }, w, h, base)); return; }
    const pts = [[a[1], a[2]], [a[3], a[2]], [a[1], a[4]], [a[3], a[4]]].map(([lon, lat]) => project(lon, lat));
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const s = Math.min(w / (x1 - x0), h / (y1 - y0));
    const k = clamp(s / base, 1, MAX_K);
    setView(limit({ k, x: w / 2 - (k * base * (x0 + x1)) / 2, y: h / 2 - (k * base * (y0 + y1)) / 2 }, w, h, base));
  }, [w, h, base]);
  const goRef = useRef(goTo);
  goRef.current = goTo;
  useEffect(() => { if (w) goRef.current(AREAS.find((a) => a[0] === area) || AREAS[0]); }, [w, h]);   // eslint-disable-line

  const zoom = useCallback((f, cx, cy) => {
    setArea('');
    setView((v) => {
      const k = clamp(v.k * f, 1, MAX_K), r = k / v.k;
      return limit({ k, x: cx - (cx - v.x) * r, y: cy - (cy - v.y) * r }, w, h, base);
    });
  }, [w, h, base]);

  // Roda tetikus: zum. Bila sudah paling jauh, skrol ke bawah kembali menggerakkan halaman.
  const kRef = useRef(1);
  kRef.current = view.k;
  useEffect(() => {
    const el = box.current;
    const onWheel = (e) => {
      if (e.deltaY > 0 && kRef.current <= 1.001) return;
      e.preventDefault();
      const b = el.getBoundingClientRect();
      zoom(Math.exp(-e.deltaY * (e.deltaMode ? 0.06 : 0.002)), e.clientX - b.left, e.clientY - b.top);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [zoom]);

  // Seret dan cubit
  const pointers = useRef(new Map());
  const dragged = useRef(false);
  function onDown(e) {
    if (e.button) return;
    pointers.current.set(e.pointerId, [e.clientX, e.clientY]);
    if (pointers.current.size === 1) dragged.current = false;
  }
  function onMove(e) {
    const m = pointers.current, old = m.get(e.pointerId);
    if (!old) return;
    const dx = e.clientX - old[0], dy = e.clientY - old[1];
    if (m.size === 1 && !dragged.current && Math.hypot(dx, dy) < 5) return;
    if (!dragged.current) { dragged.current = true; setGrab(true); e.currentTarget.setPointerCapture?.(e.pointerId); }
    if (m.size === 2) {
      const other = [...m.entries()].find(([id]) => id !== e.pointerId)[1], b = box.current.getBoundingClientRect();
      const before = Math.hypot(old[0] - other[0], old[1] - other[1]), after = Math.hypot(e.clientX - other[0], e.clientY - other[1]);
      if (before > 10) zoom(after / before, (e.clientX + other[0]) / 2 - b.left, (e.clientY + other[1]) / 2 - b.top);
    } else if (m.size === 1) {
      setArea('');
      setView((v) => limit({ ...v, x: v.x + dx, y: v.y + dy }, w, h, base));
    }
    m.set(e.pointerId, [e.clientX, e.clientY]);
  }
  function onUp(e) { pointers.current.delete(e.pointerId); if (!pointers.current.size) setGrab(false); }
  const pick = (c) => { if (dragged.current) return; setSel(sel === c ? '' : c); setPortal(''); setShown(PAGE); };

  // ---------- kiraan ----------
  const recent = useMemo(() => {
    const oldest = now - hours * 3600e3;
    return articles.filter((a) => Date.parse(a.published_at) >= oldest).map((a) => ({ a, at: articleCountries(a) }));
  }, [articles, hours, now]);
  const cats = useMemo(() => {
    const m = {};
    recent.forEach(({ a }) => { m[a.category] = (m[a.category] || 0) + 1; });
    return Object.entries(m).sort((x, y) => y[1] - x[1]);
  }, [recent]);
  const rows = useMemo(() => recent.filter(({ a }) => !cat || a.category === cat), [recent, cat]);
  const { stats, unknown } = useMemo(() => {
    const m = {};
    rows.forEach(({ a, at }) => at.forEach((names, c) => {
      const s = (m[c] ||= { code: c, n: 0, fresh: 0, live: 0, cats: {}, portals: {} });
      const age = now - Date.parse(a.published_at);
      s.n += 1;
      if (age <= 3600e3) s.fresh += 1;
      if (age <= LIVE_MIN * 60e3) s.live += 1;
      s.cats[a.category] = (s.cats[a.category] || 0) + 1;
      names.forEach((p) => { s.portals[p] = (s.portals[p] || 0) + 1; });
    }));
    const none = m['']?.n || 0;
    delete m[''];
    return { stats: Object.values(m).sort((x, y) => y.n - x.n), unknown: none };
  }, [rows, now]);
  const byCode = useMemo(() => Object.fromEntries(stats.map((s) => [s.code, s])), [stats]);
  const max = stats[0]?.n || 1;
  const list = useMemo(() => rows
    .filter(({ at }) => !sel || (at.has(sel) && (!portal || at.get(sel).has(portal))))
    .map(({ a, at }) => {
      // papar pautan portal dari negara yang dipilih, bukan portal wakil dari negara lain
      const want = sel ? [...at.get(sel)] : null;
      const name = portal || (want && (want.includes(a.source) ? a.source : want[0])) || a.source;
      const o = name !== a.source && (a.other_sources || []).find((x) => x.source === name);
      return { a, source: name, url: o ? o.url : a.url };
    })
    .sort((x, y) => y.a.published_at.localeCompare(x.a.published_at)), [rows, sel, portal]);

  // ---------- lukisan ----------
  const s = view.k * base;
  const nodes = useMemo(() => {
    if (!w) return [];
    const rMax = clamp(w * 0.042, 20, 38);
    const near = stats.map((x) => ({
      ...x, name: COUNTRIES[x.code].name, r: Math.max(9, Math.sqrt(x.n / max) * rMax),
      x: POINTS[x.code][0] * s + view.x, y: POINTS[x.code][1] * s + view.y
    })).filter((n) => n.x > -20 && n.x < w + 20 && n.y > -20 && n.y < h + 20);
    return placeLabels(spread(near), w, h);
  }, [stats, max, s, view.x, view.y, w, h]);
  const tip = nodes.find((n) => n.code === hover);
  const chosen = sel ? byCode[sel] : null;
  const portals = chosen ? Object.entries(chosen.portals).sort((x, y) => y[1] - x[1]) : [];

  return (
    <section className="stories peta" aria-label="Peta Berita">
      <div className="sec-head">
        <h1 className="sec-title">PETA BERITA <span className="muted">· {rows.length} berita, {stats.length} negara</span></h1>
        <span className="mono muted small">DIKEMAS KINI SETIAP 5 MINIT</span>
      </div>

      <div className="card stories-tools">
        <div className="chips" role="group" aria-label="Tempoh">
          {TIMES.map(([v, label]) => (
            <button key={v} className={hours === v ? 'chip active' : 'chip'} aria-pressed={hours === v} onClick={() => { setHours(v); setShown(PAGE); }}>{label}</button>
          ))}
          <span className="peta-sep" aria-hidden="true" />
          <button className={!cat ? 'chip active' : 'chip'} aria-pressed={!cat} onClick={() => setCat('')}>Semua topik <span className="muted">{recent.length}</span></button>
          {cats.map(([c, n]) => (
            <button key={c} className={cat === c ? 'chip active' : 'chip'} aria-pressed={cat === c} onClick={() => { setCat(cat === c ? '' : c); setShown(PAGE); }}>
              <span className="cat-dot" style={{ background: catColor(c) }} />{c} <span className="muted">{n}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="peta-grid">
        <div className="card peta-map">
          <div className="chips peta-areas" role="group" aria-label="Kawasan">
            {AREAS.map((a) => (
              <button key={a[0]} className={area === a[0] ? 'chip active' : 'chip'} aria-pressed={area === a[0]} onClick={() => goTo(a)}>{a[0]}</button>
            ))}
          </div>
          <div ref={box} className={`peta-box ${grab ? 'grab' : ''}`} style={{ height: h || 300, touchAction: view.k > 1.001 ? 'none' : 'pan-y' }}
            onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
            {w > 0 && (
              <svg width={w} height={h} role="group" aria-label="Peta dunia. Saiz bulatan ikut bilangan berita. Senarai negara yang sama ada di sebelah peta.">
                <g transform={`translate(${view.x} ${view.y}) scale(${s})`}>
                  {world.lands.map((l) => {
                    const c = CODE_BY_ID[l.id], on = c && byCode[c];
                    return (
                      <path key={l.id + l.n} d={l.d} className={`land ${on ? 'has' : ''} ${on && (sel === c || hover === c) ? 'sel' : ''}`}
                        onClick={on ? () => pick(c) : undefined} onPointerEnter={on ? () => setHover(c) : undefined} onPointerLeave={on ? () => setHover('') : undefined} />
                    );
                  })}
                  <path d={world.borders} className="borders" />
                </g>
                {nodes.filter((n) => Math.hypot(n.px - n.x, n.py - n.y) > n.r).map((n) => (
                  <g key={n.code} className="lead"><line x1={n.x} y1={n.y} x2={n.px} y2={n.py} /><circle cx={n.x} cy={n.y} r="2" /></g>
                ))}
                {nodes.map((n) => (
                  <g key={n.code} className={`bub ${sel === n.code ? 'sel' : ''} ${sel && sel !== n.code ? 'dim' : ''}`} transform={`translate(${n.px} ${n.py})`}
                    role="button" tabIndex={0} aria-pressed={sel === n.code} aria-label={`${n.name}: ${n.n} berita, ${n.fresh} dalam sejam lepas`}
                    onClick={() => pick(n.code)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); dragged.current = false; pick(n.code); } }}
                    onPointerEnter={() => setHover(n.code)} onPointerLeave={() => setHover('')} onFocus={() => setHover(n.code)} onBlur={() => setHover('')}>
                    {n.live > 0 && <circle className="pulse" r={n.r} />}
                    <circle className="hit" r={Math.max(n.r, 16)} />
                    <circle className="disc" r={n.r} />
                    <text className="num" dy="0.35em" style={{ fontSize: clamp(n.r * 0.72, 9, 15) }}>{n.n}</text>
                  </g>
                ))}
                {nodes.filter((n) => n.label).map((n) => (
                  <text key={n.code} className={`cname ${sel && sel !== n.code ? 'dim' : ''}`} x={n.label.x} y={n.label.y} textAnchor={n.label.anchor}>{n.name}</text>
                ))}
              </svg>
            )}
            {tip && !grab && (
              <div className="peta-tip" style={{ left: clamp(tip.px, 100, Math.max(100, w - 100)), ...(tip.py > h / 2 ? { bottom: h - tip.py + tip.r + 18 } : { top: tip.py + tip.r + 18 }) }}>
                <strong>{tip.n} berita</strong> <span className="muted">{tip.name}</span>
                <div className="muted small">{tip.fresh} dalam sejam lepas</div>
                {Object.entries(tip.cats).sort((x, y) => y[1] - x[1]).slice(0, 3).map(([c, n]) => (
                  <div key={c} className="small"><span className="cat-dot" style={{ background: catColor(c) }} /> {c} {n}</div>
                ))}
              </div>
            )}
            <div className="peta-zoom">
              <button onClick={() => zoom(1.6, w / 2, h / 2)} aria-label="Zum masuk" disabled={view.k >= MAX_K}>+</button>
              <button onClick={() => zoom(1 / 1.6, w / 2, h / 2)} aria-label="Zum keluar" disabled={view.k <= 1.001}>−</button>
            </div>
            {!loading && !stats.length && <div className="peta-empty muted">Tiada berita untuk tapisan ini.</div>}
          </div>
          <p className="muted small peta-note">
            Lokasi ikut <strong>negara asal portal</strong>, bukan tempat kejadian. Cerita yang dilapor portal dari dua negara dikira sekali di setiap negara.
            Bulatan berdenyut: ada berita dalam {LIVE_MIN} minit lepas.{unknown > 0 && ` ${unknown} berita dari portal tanpa negara tetap tidak dipapar.`}
          </p>
        </div>

        <div className="card peta-rank">
          <h2 className="card-h">BERITA IKUT NEGARA</h2>
          <ol>
            {stats.map((x, i) => (
              <li key={x.code}>
                <button className={sel === x.code ? 'active' : ''} aria-pressed={sel === x.code} onClick={() => { dragged.current = false; pick(x.code); }}
                  onPointerEnter={() => setHover(x.code)} onPointerLeave={() => setHover('')}>
                  <span className="muted small pos">{i + 1}</span>
                  <span className="nm">{COUNTRIES[x.code].name}</span>
                  <span className="small new">{x.fresh > 0 && `+${x.fresh} sejam`}</span>
                  <span className="val">{x.n}</span>
                  <span className="track"><span style={{ width: `${(x.n / max) * 100}%` }} /></span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <div className="card">
        <div className="sec-head">
          <h2 className="card-h">{chosen ? `${COUNTRIES[sel].name.toUpperCase()} · ${portal || `${portals.length} PORTAL`}` : 'BARU MASUK, SEMUA NEGARA'} <span className="muted">· {list.length}</span></h2>
          {sel && <button className="cbtn ghost" onClick={() => { setSel(''); setPortal(''); setShown(PAGE); }}>Tutup {COUNTRIES[sel].name}</button>}
        </div>
        {chosen && (
          <div className="chips peta-portals" role="group" aria-label="Portal">
            {portals.map(([p, n]) => (
              <button key={p} className={portal === p ? 'chip active' : 'chip'} aria-pressed={portal === p} onClick={() => { setPortal(portal === p ? '' : p); setShown(PAGE); }}>
                {p} <span className="muted">{n}</span>
              </button>
            ))}
          </div>
        )}
        {sel && !chosen && <p className="muted">Tiada berita dari {COUNTRIES[sel].name} untuk tapisan ini.</p>}
        <ul className="peta-list">
          {list.slice(0, shown).map(({ a, source, url }) => (
            <li key={a.id}>
              <div className="peta-item">
                <span className="cat-dot" style={{ background: catColor(a.category) }} title={a.category} />
                <div className="txt">
                  <a href={url} target="_blank" rel="noopener noreferrer">{a.title}</a>
                  <div className="muted small">{source} · {a.category} · {ago(a.published_at, now)}{a.sources_count > 1 && ` · ${a.sources_count} portal`}</div>
                </div>
                <CopyUrl url={url} />
                <button className="cbtn ghost" aria-expanded={open === a.id} onClick={() => setOpen(open === a.id ? '' : a.id)}>{open === a.id ? 'Tutup' : 'Jana'}</button>
              </div>
              {open === a.id && <ClaudeButtons article={a} />}
            </li>
          ))}
        </ul>
        {list.length > shown && <button className="cbtn ghost" onClick={() => setShown(shown + PAGE)}>Tunjuk lagi ({list.length - shown})</button>}
      </div>
    </section>
  );
}
