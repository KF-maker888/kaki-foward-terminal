import React, { useMemo } from 'react';
import { ago } from '../lib.js';

export default function RightPanel({ data, regions, articles, now, setRegion }) {
  const finance = useMemo(
    () => articles.filter((a) => a.category === 'Kewangan').sort((a, b) => b.score - a.score).slice(0, 5),
    [articles]
  );
  const rates = useMemo(
    () => articles.filter((a) => (a.labels || []).includes('KADAR FAEDAH'))
      .sort((a, b) => (a.published_at < b.published_at ? 1 : -1)).slice(0, 5),
    [articles]
  );
  const multi = articles.filter((a) => a.sources_count > 1).length;

  return (
    <aside className="right">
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

      {!!data?.trends?.length && (
        <section className="card">
          <h2 className="card-h">TRENDING TOPICS · MY</h2>
          {data.trends.slice(0, 8).map((t) => (
            <a key={t.term} className="trend-row" href={`https://news.google.com/search?q=${encodeURIComponent(t.term)}&hl=ms&gl=MY&ceid=MY:ms`} target="_blank" rel="noopener noreferrer">
              <span className="mono muted">{t.rank}</span><span className="grow">{t.term}</span><span className="mono muted small">{t.traffic}</span>
            </a>
          ))}
        </section>
      )}

      <section className="card">
        <h2 className="card-h">FINANCE &amp; BURSA</h2>
        {finance.length ? finance.map((a) => (
          <a key={a.id} className="mini-row" href={a.url} target="_blank" rel="noopener noreferrer">
            <span>{a.title}{a.paid && <span className="label sm paid">BERBAYAR</span>}</span>
            <span className="mono muted small">{a.source} · {ago(a.published_at, now)}</span>
          </a>
        )) : <div className="muted small">Tiada berita kewangan.</div>}
      </section>

      <section className="card rate-card">
        <h2 className="card-h rate-h">KADAR FAEDAH</h2>
        {rates.length ? rates.map((a) => (
          <a key={a.id} className="mini-row" href={a.url} target="_blank" rel="noopener noreferrer">
            <span>{a.title}</span>
            <span className="mono muted small">{a.source} · {ago(a.published_at, now)}</span>
          </a>
        )) : <div className="muted small">Tiada berita kadar faedah dalam 24 jam.</div>}
      </section>
    </aside>
  );
}
