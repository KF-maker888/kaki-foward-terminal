import React, { useEffect, useRef, useState } from 'react';
import CopyUrl from './CopyUrl.jsx';
import { ago, left, catColor } from '../lib.js';
import ClaudeButtons from './ClaudeButtons.jsx';

const INTERVAL = 7000;

function Thumb({ article, col }) {
  const [broken, setBroken] = useState(false);
  useEffect(() => setBroken(false), [article.id]);
  const initial = (article.source || '?').replace(/^the\s+/i, '').charAt(0).toUpperCase();
  if (!article.image || broken) {
    return (
      <div className="thumb fallback" style={{ background: `linear-gradient(135deg, ${col}55, var(--bg))` }} aria-hidden="true">
        <span>{initial}</span>
        <small className="mono">{article.source}</small>
      </div>
    );
  }
  return (
    <a className="thumb" href={article.url} target="_blank" rel="noopener noreferrer" tabIndex={-1} aria-hidden="true">
      <img key={article.id} src={article.image} alt="" loading="eager" referrerPolicy="no-referrer" onError={() => setBroken(true)} />
    </a>
  );
}

export default function Carousel({ items, now }) {
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = items.length;
  const touchX = useRef(null);

  useEffect(() => { if (idx >= count) setIdx(0); }, [count, idx]);

  useEffect(() => {
    if (paused || count < 2) return undefined;
    const t = setTimeout(() => setIdx((i) => (i + 1) % count), INTERVAL);
    return () => clearTimeout(t);
  }, [paused, count, idx]);

  if (!count) {
    return <section className="hero empty"><p className="muted">Tiada berita untuk penapis ini.</p></section>;
  }

  const a = items[Math.min(idx, count - 1)];
  const col = catColor(a.category);
  const go = (d) => setIdx((i) => (i + d + count) % count);
  const autoOff = paused;

  return (
    <section aria-roledescription="carousel" aria-label="10 berita terkini">
      <div className="section-head">
        <h1>KF TOP STORIES <span className="muted normal">· 10 terhangat &amp; terkini</span></h1>
        <span className="mono muted small">AUTO UPDATE · 15 MIN</span>
      </div>
      <div
        className="hero"
        style={{ background: `radial-gradient(120% 140% at 100% 0%, ${col}33, var(--panel) 55%)` }}
        onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
        onTouchEnd={(e) => {
          if (touchX.current == null) return;
          const dx = e.changedTouches[0].clientX - touchX.current;
          if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
          touchX.current = null;
        }}
        aria-live={autoOff ? 'polite' : 'off'}
      >
        {!autoOff && count > 1 && <div className="progress" key={`${a.id}-${idx}`} style={{ animationDuration: `${INTERVAL}ms` }} />}
        <div className="hero-grid">
        <div className="hero-body" key={a.id}>
        <div className="tags">
          <span className="tag" style={{ color: col, borderColor: `${col}66` }}>{a.region.toUpperCase()} · {a.category.toUpperCase()}</span>
          {(a.labels || []).map((l) => <span key={l} className={`label ${l === 'BREAKING' ? 'breaking' : l === 'HEADLINE' ? 'headline' : l === 'KADAR FAEDAH' ? 'rate' : 'trend'}`}>{l}</span>)}
          {a.paid && <span className="label paid">BERBAYAR</span>}
        </div>
        <h2 className="hero-title">
          <a href={a.url} target="_blank" rel="noopener noreferrer">{a.title}</a>
        </h2>
        {a.summary && <p className="hero-summary">{a.summary}</p>}
        <div className="meta mono">
          <span>{a.source}{a.sources_count > 1 ? ` +${a.sources_count - 1}` : ''}</span>
          <span>{ago(a.published_at, now)}</span>
          <span>{a.sources_count} portal</span>
          <span>skor {a.score}</span>
          <span>{left(a.expires_at, now)}</span>
        </div>
        <div className="url-row"><a className="url mono" href={a.url} target="_blank" rel="noopener noreferrer">{a.url}</a><CopyUrl url={a.url} /></div>
        </div>
        <Thumb article={a} col={col} />
        </div>
        <div className="hero-actions">
          <ClaudeButtons article={a} />
          <div className="car-nav">
            <button className="round" onClick={() => setPaused((p) => !p)} aria-label={paused ? 'Main carousel' : 'Jeda carousel'}>
              {autoOff ? '▶' : '❚❚'}
            </button>
            <button className="round" onClick={() => go(-1)} aria-label="Berita sebelum">‹</button>
            <span className="mono counter">{idx + 1} / {count}</span>
            <button className="round" onClick={() => go(1)} aria-label="Berita seterusnya">›</button>
          </div>
        </div>
        <div className="dots">
          {items.map((it, i) => (
            <button key={it.id} className={i === idx ? 'on' : ''} onClick={() => setIdx(i)} aria-label={`Berita ${i + 1}`} aria-current={i === idx} />
          ))}
        </div>
      </div>
    </section>
  );
}
