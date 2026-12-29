import React, { useMemo, useState } from 'react';
import CopyUrl from './CopyUrl.jsx';
import ClaudeButtons from './ClaudeButtons.jsx';
import { STORY_KINDS } from './Stories.jsx';
import { dayLabel, pickAsTopic, pickColor } from '../lib.js';

/** Cerita Pilihan: berita luar negara untuk storytelling, dilabel ikut bidang. Label dipilih dari sini atau dari panel kanan. */
export default function Picks({ picks, loading, error, label, setLabel }) {
  const [q, setQ] = useState('');
  const [open, setOpen] = useState('');

  const labels = useMemo(() => {
    const m = new Map();
    picks.forEach((c) => m.set(c.label, (m.get(c.label) || 0) + 1));
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, [picks]);

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return picks.filter((c) => (!label || c.label === label) &&
      (!s || `${c.title} ${c.angle} ${c.niche} ${c.source}`.toLowerCase().includes(s)));
  }, [picks, label, q]);

  return (
    <section className="stories" aria-label="Cerita Pilihan">
      <div className="sec-head">
        <h1 className="sec-title">CERITA PILIHAN <span className="muted">· {list.length} cerita</span></h1>
        <span className="mono muted small">BERITA LUAR NEGARA · DIKUTIP SETIAP PAGI</span>
      </div>

      <div className="card stories-tools">
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari cerita, contoh Nvidia, DNA, piramid…" aria-label="Cari cerita" />
        <div className="chips">
          <button className={!label ? 'chip active' : 'chip'} aria-pressed={!label} onClick={() => setLabel('')}>Semua <span className="muted">{picks.length}</span></button>
          {labels.map(([l, n]) => (
            <button key={l} className={label === l ? 'chip active' : 'chip'} aria-pressed={label === l} onClick={() => setLabel(label === l ? '' : l)}>
              <span className="cat-dot" style={{ background: pickColor(l) }} />{l} <span className="muted">{n}</span>
            </button>
          ))}
        </div>
      </div>

      {error && <div className="card warn-box">{error}</div>}
      {loading && !picks.length && <div className="card muted">Memuatkan cerita…</div>}
      {!loading && !error && !list.length && <div className="card muted">Tiada cerita untuk penapis ini.</div>}

      <div className="story-list">
        {list.map((c) => {
          const isOpen = open === c.id;
          const col = pickColor(c.label);
          return (
            <article key={c.id} className="card story">
              <div className="story-top">
                <span className="tag" style={{ borderColor: col, color: col }}>{c.label}</span>
                <span className="muted small">{c.niche}</span>
                <span className="mono small pick-score" title="Skor cerita, 1 hingga 5">{c.score}/5</span>
              </div>
              <h3 className="story-title"><a href={c.url} target="_blank" rel="noopener noreferrer">{c.title}</a></h3>
              <p className="story-syn">{c.angle}</p>
              <p className="muted small pick-facts">
                {[c.source, dayLabel(c.published_at), c.fact_status && `Status: ${c.fact_status}`, c.note].filter(Boolean).join(' · ')}
              </p>
              <div className="story-actions">
                <span className="src-copy"><a className="small" href={c.url} target="_blank" rel="noopener noreferrer">Baca sumber ↗</a><CopyUrl url={c.url} label /></span>
                <button className="cbtn ghost" onClick={() => setOpen(isOpen ? '' : c.id)} aria-expanded={isOpen}>
                  {isOpen ? 'Tutup' : 'Jana kisah ini'}
                </button>
              </div>
              {isOpen && <ClaudeButtons article={pickAsTopic(c)} kinds={STORY_KINDS} />}
            </article>
          );
        })}
      </div>
    </section>
  );
}
