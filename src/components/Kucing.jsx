import React, { useMemo, useState } from 'react';
import ClaudeButtons from './ClaudeButtons.jsx';
import { ago } from '../lib.js';

const TYPES = [['', 'Semua'], ['berita', 'Berita'], ['artikel', 'Artikel'], ['video', 'Video']];
const COLORS = { berita: '#FB923C', artikel: '#A78BFA', video: '#38BDF8' };
const LABEL = { berita: 'Berita', artikel: 'Artikel', video: 'Video' };
const PAGE = 40;

/** Dunia Kucing: berita 24 jam, artikel 7 hari, dan URL video 7 hari (kucing.csv). */
export default function Kucing({ items, loading, error, now }) {
  const [type, setType] = useState('');
  const [multi, setMulti] = useState(false);
  const [q, setQ] = useState('');
  const [open, setOpen] = useState('');
  const [copied, setCopied] = useState('');
  const [limit, setLimit] = useState(PAGE);
  const count = (t) => (t ? items.filter((x) => x.type === t).length : items.length);
  const multiCount = items.filter((x) => x.sources_count > 1).length;

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return items
      .filter((x) => (!type || x.type === type) && (!multi || x.sources_count > 1) && (!s || `${x.title} ${x.summary} ${x.source}`.toLowerCase().includes(s)))
      .sort((a, b) => b.published_at.localeCompare(a.published_at));
  }, [items, type, multi, q]);

  async function copyUrl(x) {
    try { await navigator.clipboard.writeText(x.url); setCopied(x.id); setTimeout(() => setCopied(''), 2000); } catch { /* pelayar tidak benarkan salin */ }
  }

  return (
    <section className="stories" aria-label="Dunia Kucing">
      <div className="sec-head">
        <h1 className="sec-title">DUNIA KUCING <span className="muted">· {items.length} item</span></h1>
        <span className="mono muted small">BERITA 24 JAM · ARTIKEL & VIDEO 7 HARI</span>
      </div>

      <div className="card stories-tools">
        <input type="search" value={q} onChange={(e) => { setQ(e.target.value); setLimit(PAGE); }} placeholder="Cari, contoh rescue, orange cat, kitten…" aria-label="Cari dalam Dunia Kucing" />
        <div className="chips">
          {TYPES.map(([key, label]) => (
            <button key={label} className={type === key ? 'chip active' : 'chip'} aria-pressed={type === key} onClick={() => { setType(key); setLimit(PAGE); }}>
              {key && <span className="cat-dot" style={{ background: COLORS[key] }} />}{label} <span className="muted">{count(key)}</span>
            </button>
          ))}
          <button className={multi ? 'chip active hot' : 'chip'} aria-pressed={multi} onClick={() => setMulti(!multi)}>
            🔥 2+ sumber <span className="muted">{multiCount}</span>
          </button>
        </div>
      </div>

      {error && <div className="card warn-box">{error}</div>}
      {loading && !items.length && <div className="card muted">Memuatkan cerita kucing…</div>}
      {!loading && !error && !list.length && (
        <div className="card muted">{items.length ? 'Tiada cerita untuk tapisan ini.' : 'Belum ada cerita kucing. Pengumpul akan mengisinya pada kitaran seterusnya.'}</div>
      )}

      <div className="story-list">
        {list.slice(0, limit).map((x) => (
          <article key={x.id} className={`card story ${x.sources_count > 1 ? 'has-hook' : ''}`}>
            <div className="story-top">
              <span className="tag" style={{ borderColor: COLORS[x.type], color: COLORS[x.type] }}>{LABEL[x.type]}</span>
              <span className="muted small">{x.source}</span>
              <span className="muted small mono">{ago(x.published_at, now)}</span>
            </div>
            <h3 className="story-title"><a className="read-title" href={x.url} target="_blank" rel="noopener noreferrer">{x.title}</a></h3>
            {x.type === 'video' && <a className="read-url mono small" href={x.url} target="_blank" rel="noopener noreferrer">{x.url}</a>}
            {x.summary && <p className="story-syn">{x.summary}</p>}
            {x.other_sources.length > 0 && (
              <p className="hook small">🔥 Juga di:{' '}
                {x.other_sources.map((o, i) => (
                  <React.Fragment key={o.url}>{i > 0 && ', '}<a href={o.url} target="_blank" rel="noopener noreferrer">{o.source}</a></React.Fragment>
                ))}
              </p>
            )}
            <div className="story-actions">
              <span />
              {x.type === 'video' ? (
                <button className="cbtn ghost" onClick={() => copyUrl(x)}>{copied === x.id ? 'URL disalin ✓' : 'Salin URL'}</button>
              ) : (
                <button className="cbtn ghost" onClick={() => setOpen(open === x.id ? '' : x.id)} aria-expanded={open === x.id}>
                  {open === x.id ? 'Tutup' : 'Jana cerita ini'}
                </button>
              )}
            </div>
            {open === x.id && <ClaudeButtons article={x} />}
          </article>
        ))}
      </div>
      {list.length > limit && <button className="cbtn ghost" onClick={() => setLimit(limit + PAGE)}>Tunjuk lagi ({list.length - limit})</button>}
    </section>
  );
}
