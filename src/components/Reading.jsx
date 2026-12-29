import React, { useMemo, useState } from 'react';
import CopyUrl from './CopyUrl.jsx';
import ClaudeButtons from './ClaudeButtons.jsx';
import { STORY_KINDS } from './Stories.jsx';
import { dayLabel, readingAsTopic } from '../lib.js';

// Turutan sama seperti bacaan.csv dalam repo pengumpul. Sumber baharu di luar senarai ini tetap dipapar, di hujung.
const SOURCE_COLORS = {
  'Kings and Generals': '#F5B83D', MoneyMade: '#A78BFA', 'Mentour Pilot': '#7DD3FC', StarsInsider: '#F472B6',
  'The i Paper': '#EF5B6B', 'Places.Travel': '#4ADE80', 'Military Times': '#A3B18A', 'Defense News': '#60A5FA'
};
const ORDER = Object.keys(SOURCE_COLORS);
const rank = (s) => (ORDER.indexOf(s) + 1) || 99;
const color = (s) => SOURCE_COLORS[s] || '#93A4B8';
const PREVIEW = 5;

/** Bacaan Sumber: artikel dan video terkini dari sumber pilihan, dengan URL penuh untuk dibaca. */
export default function Reading({ items, loading, error }) {
  const [source, setSource] = useState('');
  const [q, setQ] = useState('');
  const [open, setOpen] = useState('');

  const groups = useMemo(() => {
    const m = new Map();
    items.forEach((x) => { if (!m.has(x.source)) m.set(x.source, []); m.get(x.source).push(x); });
    return [...m.entries()].sort((a, b) => rank(a[0]) - rank(b[0]));
  }, [items]);

  const s = q.trim().toLowerCase();
  const shown = groups
    .filter(([name]) => !source || name === source)
    .map(([name, list]) => [name, list.filter((x) => !s || `${x.title} ${x.summary}`.toLowerCase().includes(s))])
    .filter(([, list]) => list.length);

  return (
    <section className="stories" aria-label="Bacaan Sumber">
      <div className="sec-head">
        <h1 className="sec-title">BACAAN SUMBER <span className="muted">· {items.length} artikel & video</span></h1>
        <span className="mono muted small">{groups.length} SUMBER · DIKEMAS KINI AUTOMATIK</span>
      </div>

      <div className="card stories-tools">
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari tajuk, contoh submarine, Napoleon…" aria-label="Cari bacaan" />
        <div className="chips">
          <button className={!source ? 'chip active' : 'chip'} aria-pressed={!source} onClick={() => setSource('')}>Semua <span className="muted">{items.length}</span></button>
          {groups.map(([name, list]) => (
            <button key={name} className={source === name ? 'chip active' : 'chip'} aria-pressed={source === name} onClick={() => setSource(source === name ? '' : name)}>
              <span className="cat-dot" style={{ background: color(name) }} />{name} <span className="muted">{list.length}</span>
            </button>
          ))}
        </div>
      </div>

      {error && <div className="card warn-box">{error}</div>}
      {loading && !items.length && <div className="card muted">Memuatkan bacaan…</div>}
      {!loading && !error && !shown.length && (
        <div className="card muted">{items.length ? 'Tiada bacaan untuk carian ini.' : 'Belum ada bacaan. Pengumpul akan mengisinya pada kitaran seterusnya.'}</div>
      )}

      {shown.map(([name, list]) => {
        const all = source || s;
        const rows = all ? list : list.slice(0, PREVIEW);
        return (
          <div key={name} className="card read-group">
            <h2 className="card-h"><span className="cat-dot" style={{ background: color(name) }} />{name} <span className="muted small">{list.length}</span></h2>
            <ul className="read-list">
              {rows.map((x) => (
                <li key={x.id}>
                  <a className="read-title" href={x.url} target="_blank" rel="noopener noreferrer">{x.title}</a>
                  {x.summary && <p className="story-syn">{x.summary}</p>}
                  <div className="url-row"><a className="read-url mono small" href={x.url} target="_blank" rel="noopener noreferrer">{x.url}</a><CopyUrl url={x.url} /></div>
                  <div className="read-foot">
                    <span className="muted small">{[x.type === 'video' ? 'Video' : 'Artikel', dayLabel(x.published_at)].filter(Boolean).join(' · ')}</span>
                    <button className="cbtn ghost" onClick={() => setOpen(open === x.id ? '' : x.id)} aria-expanded={open === x.id}>
                      {open === x.id ? 'Tutup' : 'Jana kisah ini'}
                    </button>
                  </div>
                  {open === x.id && <ClaudeButtons article={readingAsTopic(x)} kinds={STORY_KINDS} />}
                </li>
              ))}
            </ul>
            {rows.length < list.length && (
              <button className="cbtn ghost" onClick={() => setSource(name)}>Lihat semua {list.length} dari {name}</button>
            )}
          </div>
        );
      })}
    </section>
  );
}
