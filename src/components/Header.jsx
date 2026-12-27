import React, { useEffect, useState } from 'react';
import { clock } from '../lib.js';

export default function Header({
  query, setQuery, region, setRegion, regions, category, setCategory, categories,
  onRefresh, loading, updatedAt, demo, onSettings, notis
}) {
  return (
    <header className="header">
      <div className="brand">
        <img className="logo" src="/icons/icon-192.png" alt="" width="36" height="36" />
        <div>
          <div className="brand-name">KAKI FOWARD</div>
          <div className="brand-sub">INTELLIGENCE TERMINAL</div>
        </div>
      </div>

      <div className="search">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg>
        <label htmlFor="q" className="sr-only">Cari tajuk, portal atau topik</label>
        <input id="q" type="search" value={query} onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari tajuk, portal, topik…" autoComplete="off" />
      </div>

      <label htmlFor="region" className="sr-only">Wilayah</label>
      <select id="region" value={region} onChange={(e) => setRegion(e.target.value)}>
        <option value="">Semua wilayah</option>
        {regions.map(([r, n]) => <option key={r} value={r}>{r} ({n})</option>)}
      </select>

      <label htmlFor="cat" className="sr-only">Kategori</label>
      <select id="cat" value={category} onChange={(e) => setCategory(e.target.value)}>
        <option value="">Semua kategori</option>
        <option value="__MY__">Portal Malaysia</option>
        {categories.map(([c, n]) => <option key={c} value={c}>{c} ({n})</option>)}
      </select>

      <button className="btn" onClick={onRefresh} disabled={loading} aria-label="Muat semula berita">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" className={loading ? 'spin' : ''}><path d="M20 12a8 8 0 1 1-3-6.2" /><path d="M20 4v5h-5" /></svg>
        <span className="hide-sm">{loading ? 'Memuat…' : 'Muat semula'}</span>
      </button>

      <LiveClock updatedAt={updatedAt} />
      {demo && <span className="badge-demo">DATA CONTOH</span>}

      {notis}

      <button className="btn icon" onClick={onSettings} aria-label="Tetapan">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" /></svg>
      </button>
    </header>
  );
}

function LiveClock({ updatedAt }) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  const mins = updatedAt ? Math.max(0, Math.round((now - new Date(updatedAt)) / 60000)) : null;
  const stale = mins != null && mins > 35;
  return (
    <span className={`live${stale ? ' stale' : ''}`} title={`Data terakhir dikumpul ${clock(updatedAt)} (waktu Malaysia)`}>
      <span className="dot" />{clock(now.toISOString(), true)}
      <span className="muted">· data {mins == null ? '—' : mins < 1 ? 'baru' : `${mins}m lalu`}</span>
    </span>
  );
}
