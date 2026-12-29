import React, { useMemo, useState } from 'react';
import CopyUrl from './CopyUrl.jsx';
import ClaudeButtons from './ClaudeButtons.jsx';
import { ago, viralAsArticle } from '../lib.js';

const GROUPS = [['', 'Semua'], ['Malaysia', 'Malaysia'], ['Global', 'Luar negara']];
const PLATFORM_COLORS = {
  'Portal viral': '#FBBF24', Hiburan: '#F472B6', Telegram: '#38BDF8', Mastodon: '#8B9CF6',
  X: '#E5E7EB', Bluesky: '#60A5FA', Wikipedia: '#A3B18A'
};
const color = (p) => PLATFORM_COLORS[p] || '#93A4B8';
const PAGE = 40;
const TOPIC_PREVIEW = 5;

/** Viral Internet: cerita dari media sosial dan portal viral (viral.csv). Belum disahkan, jadi status semakan sentiasa dipapar. */
export default function Internet({ items, loading, error, now }) {
  const [group, setGroup] = useState('');
  const [platform, setPlatform] = useState('');
  const [multi, setMulti] = useState(false);
  const [inNews, setInNews] = useState(false);
  const [sort, setSort] = useState('hot');
  const [q, setQ] = useState('');
  const [open, setOpen] = useState('');
  const [limit, setLimit] = useState(PAGE);
  const [allTopics, setAllTopics] = useState('');

  // Cerita yang sudah ada dalam berita biasa terminal disorok supaya tidak berulang; butang di bawah memaparkannya
  const all = useMemo(() => items.filter((x) => x.type === 'cerita'), [items]);
  const stories = useMemo(() => all.filter((x) => !!x.news_url === inNews), [all, inNews]);
  const newsCount = all.filter((x) => x.news_url).length;
  const topics = useMemo(() => {
    const m = new Map();
    items.filter((x) => x.type === 'topik').forEach((x) => { if (!m.has(x.source)) m.set(x.source, []); m.get(x.source).push(x); });
    return [...m.entries()];
  }, [items]);
  const platforms = useMemo(() => {
    const m = new Map();
    stories.forEach((x) => m.set(x.platform, (m.get(x.platform) || 0) + 1));
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, [stories]);
  const multiCount = stories.filter((x) => x.sources_count > 1).length;

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return stories
      .filter((x) => (!group || x.group === group) && (!platform || x.platform === platform) && (!multi || x.sources_count > 1) &&
        (!s || `${x.title} ${x.summary} ${x.source}`.toLowerCase().includes(s)))
      .sort((a, b) => (sort === 'hot' ? b.score - a.score : 0) || b.published_at.localeCompare(a.published_at));
  }, [stories, group, platform, multi, sort, q]);

  return (
    <section className="stories" aria-label="Viral Internet">
      <div className="sec-head">
        <h1 className="sec-title">VIRAL INTERNET <span className="muted">· {stories.length} cerita</span></h1>
        <span className="mono muted small">MEDIA SOSIAL & PORTAL VIRAL · 24 JAM</span>
      </div>

      <div className="card stories-tools">
        <input type="search" value={q} onChange={(e) => { setQ(e.target.value); setLimit(PAGE); }} placeholder="Cari nama, tempat atau isu…" aria-label="Cari cerita viral" />
        <div className="chips">
          {GROUPS.map(([key, label]) => (
            <button key={label} className={group === key ? 'chip active' : 'chip'} aria-pressed={group === key} onClick={() => setGroup(key)}>
              {label} <span className="muted">{key ? stories.filter((x) => x.group === key).length : stories.length}</span>
            </button>
          ))}
          <button className={multi ? 'chip active hot' : 'chip'} aria-pressed={multi} onClick={() => setMulti(!multi)}>
            🔥 2+ sumber <span className="muted">{multiCount}</span>
          </button>
          <button className={inNews ? 'chip active' : 'chip'} aria-pressed={inNews} onClick={() => setInNews(!inNews)}
            title="Cerita yang portal berita dalam terminal ini sudah laporkan. Disorok dari senarai utama supaya tidak berulang.">
            Dah ada dalam berita <span className="muted">{newsCount}</span>
          </button>
          <button className="chip" onClick={() => setSort(sort === 'hot' ? 'new' : 'hot')} aria-label="Tukar susunan">
            Susun: {sort === 'hot' ? 'paling panas' : 'terkini'}
          </button>
        </div>
        <div className="chips">
          {platforms.map(([p, n]) => (
            <button key={p} className={platform === p ? 'chip active' : 'chip'} aria-pressed={platform === p} onClick={() => setPlatform(platform === p ? '' : p)}>
              <span className="cat-dot" style={{ background: color(p) }} />{p} <span className="muted">{n}</span>
            </button>
          ))}
        </div>
      </div>

      {error && <div className="card warn-box">{error}</div>}
      {loading && !items.length && <div className="card muted">Memuatkan cerita viral…</div>}
      {!loading && !error && !items.length && (
        <div className="card muted">Belum ada cerita viral. Pengumpul akan mengisinya pada kitaran seterusnya.</div>
      )}

      {topics.length > 0 && (
        <div className="topic-row">
          {topics.map(([name, rows]) => (
            <div key={name} className="card">
              <h2 className="card-h"><span className="cat-dot" style={{ background: color(rows[0].platform) }} />{name}</h2>
              <ol className="topic-list">
                {rows.slice(0, allTopics === name ? rows.length : TOPIC_PREVIEW).map((x) => (
                  <li key={x.id}>
                    <a href={x.url} target="_blank" rel="noopener noreferrer" title={x.summary || undefined}>{x.title}</a>
                    <CopyUrl url={x.url} />
                    {x.engagement_label && <span className="muted small">{x.engagement_label}</span>}
                  </li>
                ))}
              </ol>
              {rows.length > TOPIC_PREVIEW && (
                <button className="cbtn ghost" aria-expanded={allTopics === name} onClick={() => setAllTopics(allTopics === name ? '' : name)}>
                  {allTopics === name ? 'Tunjuk kurang' : `Lihat semua ${rows.length}`}
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {items.length > 0 && !list.length && <div className="card muted">Tiada cerita untuk tapisan ini.</div>}
      <div className="story-list">
        {list.slice(0, limit).map((x) => (
          <article key={x.id} className={`card story ${x.sources_count > 1 ? 'has-hook' : ''}`}>
            <div className="story-top">
              <span className="tag" style={{ borderColor: color(x.platform), color: color(x.platform) }}>{x.source}</span>
              <span className="muted small mono">{ago(x.published_at, now)}</span>
            </div>
            <h3 className="story-title"><a className="read-title" href={x.url} target="_blank" rel="noopener noreferrer">{x.title}</a></h3>
            {x.summary && <p className="story-syn">{x.summary}</p>}
            {x.engagement_label && <span className="muted small">{x.engagement_label}</span>}
            {x.other_sources.length > 0 && (
              <p className="hook small">🔥 Juga di:{' '}
                {x.other_sources.map((o, i) => (
                  <React.Fragment key={o.url}>{i > 0 && ', '}<a href={o.url} target="_blank" rel="noopener noreferrer">{o.source}</a><CopyUrl url={o.url} /></React.Fragment>
                ))}
              </p>
            )}
            <p className={`small verify ${x.news_url ? 'ok' : ''}`}>
              {x.news_url
                ? <>Cerita serupa dalam portal berita: <a href={x.news_url} target="_blank" rel="noopener noreferrer">{x.news_source}</a><CopyUrl url={x.news_url} /></>
                : 'Belum jumpa dalam portal berita. Sahkan dulu.'}
            </p>
            <div className="story-actions">
              <CopyUrl url={x.url} label />
              <button className="cbtn ghost" onClick={() => setOpen(open === x.id ? '' : x.id)} aria-expanded={open === x.id}>
                {open === x.id ? 'Tutup' : 'Jana cerita ini'}
              </button>
            </div>
            {open === x.id && <ClaudeButtons article={viralAsArticle(x)} />}
          </article>
        ))}
      </div>
      {list.length > limit && <button className="cbtn ghost" onClick={() => setLimit(limit + PAGE)}>Tunjuk lagi ({list.length - limit})</button>}
    </section>
  );
}
