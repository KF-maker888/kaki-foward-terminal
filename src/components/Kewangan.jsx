import React, { useMemo, useState } from 'react';
import CopyUrl from './CopyUrl.jsx';
import ClaudeButtons from './ClaudeButtons.jsx';
import { STORY_KINDS } from './Stories.jsx';
import { KW_CATS, KW_ITEMS, KW_LIVE, kwAsTopic, picksForKw } from '../kewangan.js';

const color = (c) => KW_CATS[c] || '#93A4B8';
const TYPES = ['Berita', 'Artikel', 'Sejarah', 'Rasmi', 'Kajian'];

/** Skandal & Ekonomi: perpustakaan sumber kewangan, scam, krisis dan perniagaan, dengan URL sebenar. */
export default function Kewangan({ picks }) {
  const [cat, setCat] = useState('');
  const [type, setType] = useState('');
  const [myOnly, setMyOnly] = useState(false);
  const [q, setQ] = useState('');
  const [open, setOpen] = useState('');

  const items = useMemo(() => [...KW_ITEMS, ...picksForKw(picks)], [picks]);
  const cats = [...Object.keys(KW_CATS), KW_LIVE].map((c) => [c, items.filter((x) => x.cat === c).length]).filter(([, n]) => n);

  const s = q.trim().toLowerCase();
  const list = items.filter((x) => (!cat || x.cat === cat) && (!type || x.type === type) && (!myOnly || x.region === 'Malaysia') &&
    (!s || `${x.title} ${x.summary} ${x.source} ${x.cat} ${x.year}`.toLowerCase().includes(s)));

  return (
    <section className="stories" aria-label="Skandal & Ekonomi">
      <div className="sec-head">
        <h1 className="sec-title">SKANDAL & EKONOMI <span className="muted">· {list.length} sumber</span></h1>
        <span className="mono muted small">SKANDAL · SCAM · KRISIS · PERNIAGAAN</span>
      </div>

      <div className="card stories-tools">
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari, contoh 1MDB, Ponzi, 1997, Maybank…" aria-label="Cari sumber" />
        <div className="chips">
          <button className={!cat ? 'chip active' : 'chip'} aria-pressed={!cat} onClick={() => setCat('')}>Semua <span className="muted">{items.length}</span></button>
          {cats.map(([c, n]) => (
            <button key={c} className={cat === c ? 'chip active' : 'chip'} aria-pressed={cat === c} onClick={() => setCat(cat === c ? '' : c)}>
              <span className="cat-dot" style={{ background: color(c) }} />{c} <span className="muted">{n}</span>
            </button>
          ))}
        </div>
        <div className="chips">
          <button className={myOnly ? 'chip active' : 'chip'} aria-pressed={myOnly} onClick={() => setMyOnly(!myOnly)}>Malaysia sahaja</button>
          {TYPES.map((t) => (
            <button key={t} className={type === t ? 'chip active' : 'chip'} aria-pressed={type === t} onClick={() => setType(type === t ? '' : t)}>{t}</button>
          ))}
        </div>
      </div>

      {!list.length && <div className="card muted">Tiada sumber untuk penapis ini.</div>}

      <div className="story-list">
        {list.map((x) => {
          const isOpen = open === x.id;
          return (
            <article key={x.id} className="card story">
              <div className="story-top">
                <span className="tag" style={{ borderColor: color(x.cat), color: color(x.cat) }}>{x.cat}</span>
                <span className="muted small">{x.type} · {x.region}</span>
              </div>
              <h3 className="story-title"><a href={x.url} target="_blank" rel="noopener noreferrer">{x.title}</a></h3>
              <p className="story-syn">{x.summary}</p>
              <p className="muted small pick-facts">{[x.source, x.year].filter(Boolean).join(' · ')}</p>
              <div className="story-actions">
                <span className="src-copy"><a className="small" href={x.url} target="_blank" rel="noopener noreferrer">Baca sumber ↗</a><CopyUrl url={x.url} label /></span>
                {x.cat !== 'Semak & Lapor' && (
                  <button className="cbtn ghost" onClick={() => setOpen(isOpen ? '' : x.id)} aria-expanded={isOpen}>
                    {isOpen ? 'Tutup' : 'Jana kisah ini'}
                  </button>
                )}
              </div>
              {isOpen && <ClaudeButtons article={kwAsTopic(x)} kinds={STORY_KINDS} />}
            </article>
          );
        })}
      </div>
    </section>
  );
}
