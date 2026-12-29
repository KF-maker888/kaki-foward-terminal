import React, { useMemo, useState } from 'react';
import CopyUrl from './CopyUrl.jsx';
import { ago, dayLabel, pickColor } from '../lib.js';

const trendUrl = (term) => `https://news.google.com/search?q=${encodeURIComponent(term)}&hl=ms&gl=MY&ceid=MY:ms`;

export default function RightPanel({ data, regions, articles, now, setRegion, picks, picksState, openPicks }) {
  const [pickShow, setPickShow] = useState(10);
  const [finScope, setFinScope] = useState('all');   // all | my
  const [finShow, setFinShow] = useState(15);
  const financeAll = useMemo(
    () => articles.filter((a) => a.category === 'Kewangan' && (finScope === 'all' || a.region === 'Malaysia'))
      .sort((a, b) => b.score - a.score || (a.published_at < b.published_at ? 1 : -1)),
    [articles, finScope]
  );
  const finance = financeAll.slice(0, finShow);
  const multi = articles.filter((a) => a.sources_count > 1).length;

  return (
    <aside className="right">
      <section className="card" aria-label="Cerita Pilihan">
        <div className="card-h-row">
          <h2 className="card-h">CERITA PILIHAN <span className="muted small">{picks.length}</span></h2>
          {!!picks.length && <button className="link-btn see-all" onClick={() => openPicks()}>Lihat semua</button>}
        </div>
        {picks.slice(0, pickShow).map((c) => (
          <div key={c.id} className="mini-row pick-row">
            <span className="pick-meta">
              <button className="pick-label" style={{ color: pickColor(c.label), borderColor: `${pickColor(c.label)}66` }}
                onClick={() => openPicks(c.label)} title={`Lihat semua cerita ${c.label}`}>{c.label}</button>
              <span className="mono muted small">{c.source}{dayLabel(c.published_at) && ` · ${dayLabel(c.published_at)}`}</span>
            </span>
            <div className="url-row"><a className="grow" href={c.url} target="_blank" rel="noopener noreferrer">{c.title}</a><CopyUrl url={c.url} /></div>
          </div>
        ))}
        {!picks.length && (
          <div className="muted small">{picksState.loading ? 'Memuatkan cerita…' : picksState.error || 'Belum ada cerita.'}</div>
        )}
        {picks.length > pickShow && (
          <button className="more-btn" onClick={() => setPickShow(pickShow + 10)}>
            Tunjuk lagi ({Math.min(10, picks.length - pickShow)} lagi daripada {picks.length - pickShow})
          </button>
        )}
      </section>

      {!!data?.trends?.length && (
        <section className="card">
          <h2 className="card-h">TRENDING TOPICS · MY</h2>
          {data.trends.slice(0, 8).map((t) => (
            <div key={t.term} className="line-copy"><a className="trend-row" href={trendUrl(t.term)} target="_blank" rel="noopener noreferrer">
              <span className="mono muted">{t.rank}</span><span className="grow">{t.term}</span><span className="mono muted small">{t.traffic}</span>
            </a><CopyUrl url={trendUrl(t.term)} /></div>
          ))}
        </section>
      )}

      <section className="card">
        <div className="card-h-row">
          <h2 className="card-h">FINANCE &amp; BURSA <span className="muted small">{financeAll.length}</span></h2>
          <div className="mini-tabs" role="group" aria-label="Skop kewangan">
            <button className={finScope === 'all' ? 'active' : ''} onClick={() => { setFinScope('all'); setFinShow(15); }}>Semua</button>
            <button className={finScope === 'my' ? 'active' : ''} onClick={() => { setFinScope('my'); setFinShow(15); }}>Malaysia</button>
          </div>
        </div>
        {finance.length ? finance.map((a) => (
          <div key={a.id} className="line-copy"><a className="mini-row" href={a.url} target="_blank" rel="noopener noreferrer">
            <span>{a.title}{a.paid && <span className="label sm paid">BERBAYAR</span>}</span>
            <span className="mono muted small">{a.source} · {ago(a.published_at, now)}</span>
          </a><CopyUrl url={a.url} /></div>
        )) : <div className="muted small">Tiada berita kewangan.</div>}
        {financeAll.length > finShow && (
          <button className="more-btn" onClick={() => setFinShow(finShow + 15)}>
            Tunjuk lagi ({Math.min(15, financeAll.length - finShow)} lagi daripada {financeAll.length - finShow})
          </button>
        )}
      </section>

      <section className="card">
        <h2 className="card-h">STATISTIK 24 JAM</h2>
        {regions.map(([r, n]) => (
          <button key={r} className="stat-row" onClick={() => setRegion(r)} title={`Tapis ${r}`}>
            <span>{r}</span><span className="mono strong">{n.toLocaleString('ms-MY')}</span>
          </button>
        ))}
        <div className="stat-row total"><span>Cerita unik selepas dedup</span><span className="mono">{articles.length.toLocaleString('ms-MY')}</span></div>
        <div className="muted small">{multi} cerita dilapor oleh lebih dari satu portal</div>
      </section>
    </aside>
  );
}
