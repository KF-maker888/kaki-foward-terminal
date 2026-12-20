import React from 'react';
import { catColor } from '../lib.js';

const VIEWS = [
  ['radar', '◎', 'Radar berita global'],
  ['latest', '☰', 'Berita terkini'],
  ['viral', '▲', 'Viral sekarang'],
  ['gap', '◆', 'Pengesan jurang']
];

export default function Sidebar({ view, setView, total, viralCount, gapCount, categories, category, setCategory, sources, myCount = 0 }) {
  const counts = { radar: total, latest: total, viral: viralCount, gap: gapCount };
  const health = sources?.total ? Math.round(((sources.active - sources.failing) / sources.total) * 100) : 0;
  return (
    <aside className="sidebar">
      <nav aria-label="Paparan" className="nav">
        {VIEWS.map(([key, icon, label]) => (
          <button key={key} className={view === key ? 'active' : ''} aria-pressed={view === key} onClick={() => setView(key)}>
            <span><span className="nav-icon" aria-hidden="true">{icon}</span>{label}</span>
            <span className={`count ${key === 'viral' ? 'warn' : key === 'gap' ? 'good' : ''}`}>{counts[key]}</span>
          </button>
        ))}
      </nav>

      <div className="side-label">STORYTELLING</div>
      <nav aria-label="Bank Cerita" className="nav">
        <button className={view === 'stories' ? 'active' : ''} aria-pressed={view === 'stories'} onClick={() => setView('stories')}
          title="Topik kisah kewangan, tokoh, syarikat dan brand untuk storytelling">
          <span><span className="nav-icon" aria-hidden="true">✦</span>Bank Cerita</span>
        </button>
      </nav>

      <div className="side-label">KATEGORI</div>
      <nav aria-label="Kategori" className="nav cats">
        <button className={!category ? 'active' : ''} aria-pressed={!category} onClick={() => { setCategory(''); if (view === 'stories') setView('radar'); }}>
          <span><span className="cat-dot" style={{ background: '#93A4B8' }} />Semua</span><span className="count">{total}</span>
        </button>
        <button className={category === '__MY__' ? 'active' : ''} aria-pressed={category === '__MY__'} onClick={() => { setCategory(category === '__MY__' ? '' : '__MY__'); if (view === 'stories') setView('radar'); }}
          title="Berita dari portal Malaysia sahaja. Satu cerita sekali, dari portal yang menerbitkannya dahulu.">
          <span><span className="cat-dot" style={{ background: '#FA3D01' }} />Malaysia</span><span className="count">{myCount}</span>
        </button>
        {categories.map(([c, n]) => (
          <button key={c} className={category === c ? 'active' : ''} aria-pressed={category === c} onClick={() => { setCategory(category === c ? '' : c); if (view === 'stories') setView('radar'); }}>
            <span><span className="cat-dot" style={{ background: catColor(c) }} />{c}</span><span className="count">{n}</span>
          </button>
        ))}
      </nav>

      {sources && (
        <div className="card health">
          <div className="side-label flush">KESIHATAN SUMBER</div>
          <div className="big">{sources.active - sources.failing}<span className="muted small"> / {sources.total}</span></div>
          <div className="bar"><div style={{ width: `${health}%` }} /></div>
          <div className="muted small">{sources.failing} suapan gagal pada kitaran terakhir</div>
        </div>
      )}
    </aside>
  );
}
