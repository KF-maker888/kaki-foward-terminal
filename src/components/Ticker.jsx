import React, { useMemo } from 'react';

export default function Ticker({ articles }) {
  const items = useMemo(() => {
    const breaking = articles.filter((a) => (a.labels || []).includes('BREAKING'));
    const pool = breaking.length >= 4 ? breaking : [...articles].sort((a, b) => b.score - a.score);
    return pool.slice(0, 8);
  }, [articles]);
  if (!items.length) return null;
  const hasBreaking = items.some((a) => (a.labels || []).includes('BREAKING'));
  const loop = [...items, ...items];   // dua salinan untuk gelung lancar
  return (
    <div className="ticker" aria-label="Berita utama bergerak">
      <div className="ticker-tag">{hasBreaking ? 'BREAKING' : 'TERHANGAT'}</div>
      <div className="ticker-viewport">
        <div className="ticker-track">
          {loop.map((a, i) => (
            <a key={`${a.id}-${i}`} href={a.url} target="_blank" rel="noopener noreferrer" tabIndex={i >= items.length ? -1 : 0} aria-hidden={i >= items.length}>
              <span className="tick-dot">●</span> {a.title} <span className="muted">· {a.source}</span>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
