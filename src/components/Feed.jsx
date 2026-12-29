import React, { useEffect, useState } from 'react';
import CopyUrl from './CopyUrl.jsx';
import { ago, left, catColor } from '../lib.js';
import ClaudeButtons from './ClaudeButtons.jsx';

const PAGE = 50;
const TITLES = { radar: 'LATEST NEWS FEED', latest: 'BERITA TERKINI', viral: 'VIRAL SEKARANG', gap: 'PENGESAN JURANG' };

export default function Feed({ items, now, view, sort, setSort, typeTab, setTypeTab, paidOnly, setPaidOnly, loading }) {
  const [shown, setShown] = useState(PAGE);
  const [open, setOpen] = useState(null);
  useEffect(() => { setShown(PAGE); }, [items.length, view]);

  return (
    <section aria-label="Suapan berita">
      <div className="section-head wrap">
        <h2 className="h-section">{TITLES[view]} <span className="muted normal">· {items.length}</span></h2>
        <div className="filters">
          {[['all', 'Semua'], ['news', 'Berita keras'], ['feature', 'Evergreen']].map(([k, l]) => (
            <button key={k} className={`chip ${typeTab === k ? 'on' : ''}`} aria-pressed={typeTab === k} onClick={() => setTypeTab(k)}>{l}</button>
          ))}
          <button className={`chip ${paidOnly ? 'on' : ''}`} aria-pressed={paidOnly} onClick={() => setPaidOnly(!paidOnly)}>Berbayar</button>
          {view === 'radar' && (
            <>
              <label htmlFor="sort" className="sr-only">Susun</label>
              <select id="sort" className="small-select" value={sort} onChange={(e) => setSort(e.target.value)}>
                <option value="latest">Terbaru dulu</option>
                <option value="score">Skor viral</option>
              </select>
            </>
          )}
        </div>
      </div>
      {view === 'viral' && (
        <p className="muted small hint">Headline utama di muka depan portal, dan cerita yang dilapor banyak portal. Disemak setiap 15 minit.</p>
      )}
      {view === 'gap' && (
        <p className="muted small hint">Cerita luar negara yang belum dilapor mana-mana portal Malaysia. Peluang untuk jadi yang pertama.</p>
      )}

      <div className="list">
        {loading && <div className="row muted">Memuat berita…</div>}
        {!loading && !items.length && <div className="row muted">Tiada berita untuk penapis ini.</div>}
        {items.slice(0, shown).map((a) => {
          const col = catColor(a.category);
          const others = a.other_sources || [];
          return (
            <article key={a.id} className="row">
              <span className="row-tag" style={{ color: col, borderColor: `${col}55` }}>{a.category}</span>
              <div className="row-main">
                <div className="row-title">
                  <a href={a.url} target="_blank" rel="noopener noreferrer">{a.title}</a>
                  {(a.labels || []).map((l) => <span key={l} className={`label sm ${l === 'BREAKING' ? 'breaking' : l === 'HEADLINE' ? 'headline' : l === 'KADAR FAEDAH' ? 'rate' : 'trend'}`}>{l}</span>)}
                  {a.paid && <span className="label sm paid">BERBAYAR</span>}
                </div>
                <div className="url-row"><a className="url mono" href={a.url} target="_blank" rel="noopener noreferrer">{a.url}</a><CopyUrl url={a.url} /></div>
                {others.length > 0 && (
                  <button className="link-btn" aria-expanded={open === a.id} onClick={() => setOpen(open === a.id ? null : a.id)}>
                    {open === a.id ? 'Tutup' : `+${others.length} portal lain`}
                  </button>
                )}
                {open === a.id && (
                  <ul className="others">
                    {others.map((o) => (
                      <li key={o.url}><span className="muted">{o.source}</span> <div className="url-row"><a className="url mono" href={o.url} target="_blank" rel="noopener noreferrer">{o.url}</a><CopyUrl url={o.url} /></div></li>
                    ))}
                  </ul>
                )}
              </div>
              <div className="row-side mono">
                <div className="src">{a.source}</div>
                <div className="muted">{a.region} · {ago(a.published_at, now)}</div>
                <div className="muted">{left(a.expires_at, now)} · skor {a.score}</div>
                <ClaudeButtons article={a} compact />
              </div>
            </article>
          );
        })}
      </div>
      {items.length > shown && (
        <button className="btn more" onClick={() => setShown((s) => s + PAGE)}>Muat lagi ({items.length - shown} berita)</button>
      )}
    </section>
  );
}
