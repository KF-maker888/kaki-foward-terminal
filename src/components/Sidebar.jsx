import React from 'react';
import { catColor } from '../lib.js';

const VIEWS = [
  ['radar', '◎', 'Radar berita global'],
  ['latest', '☰', 'Berita terkini'],
  ['viral', '▲', 'Viral sekarang'],
  ['gap', '◆', 'Pengesan jurang']
];

export default function Sidebar({ view, setView, total, viralCount, gapCount, categories, category, setCategory, sources, myCount = 0, pickCount = 0, catCount = 0, openPicks, kwCount = 0 }) {
  const counts = { radar: total, latest: total, viral: viralCount, gap: gapCount };
  const isStoryView = view === 'stories' || view === 'reading' || view === 'picks' || view === 'kewangan' || view === 'internet' || view === 'kucing' || view === 'peta';
  const isMenuView = view === 'peta' || view === 'internet' || view === 'kucing' || view === 'picks' || view === 'kewangan'; // menu tersendiri di bawah KATEGORI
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
        <button className={view === 'peta' ? 'active' : ''} aria-pressed={view === 'peta'} onClick={() => setView('peta')}
          title="Peta interaktif: berapa berita datang dari portal di setiap negara">
          <span><span className="nav-icon" aria-hidden="true">◉</span>Peta Berita</span>
        </button>
        <button className={view === 'internet' ? 'active' : ''} aria-pressed={view === 'internet'} onClick={() => setView('internet')}
          title="Cerita viral dari media sosial dan portal viral di luar senarai portal berita">
          <span><span className="nav-icon" aria-hidden="true">✺</span>Viral Internet</span>
        </button>
      </nav>

      <div className="side-label">STORYTELLING</div>
      <nav aria-label="Bank Cerita" className="nav">
        <button className={view === 'stories' ? 'active' : ''} aria-pressed={view === 'stories'} onClick={() => setView('stories')}
          title="Topik kisah kewangan, tokoh, syarikat dan brand untuk storytelling">
          <span><span className="nav-icon" aria-hidden="true">✦</span>Bank Cerita</span>
        </button>
        <button className={view === 'reading' ? 'active' : ''} aria-pressed={view === 'reading'} onClick={() => setView('reading')}
          title="Artikel dan video terkini dari sumber pilihan, dengan URL untuk dibaca">
          <span><span className="nav-icon" aria-hidden="true">❏</span>Bacaan Sumber</span>
        </button>
      </nav>

      <div className="side-label">KATEGORI</div>
      <nav aria-label="Kategori" className="nav cats">
        <button className={!category && !isMenuView ? 'active' : ''} aria-pressed={!category && !isMenuView} onClick={() => { setCategory(''); if (isStoryView) setView('radar'); }}>
          <span><span className="cat-dot" style={{ background: '#93A4B8' }} />Semua</span><span className="count">{total}</span>
        </button>
        <button className={category === '__MY__' && !isMenuView ? 'active' : ''} aria-pressed={category === '__MY__' && !isMenuView} onClick={() => { setCategory(category === '__MY__' && !isStoryView ? '' : '__MY__'); if (isStoryView) setView('radar'); }}
          title="Berita dari portal Malaysia sahaja. Satu cerita sekali, dari portal yang menerbitkannya dahulu.">
          <span><span className="cat-dot" style={{ background: '#FA3D01' }} />Malaysia</span><span className="count">{myCount}</span>
        </button>
        <button className={view === 'picks' ? 'active' : ''} aria-pressed={view === 'picks'} onClick={() => openPicks()}
          title="Cerita luar negara pilihan untuk storytelling, dikutip setiap hari dan dilabel ikut bidang">
          <span><span className="cat-dot" style={{ background: '#F5B83D' }} />Cerita Pilihan</span><span className="count">{pickCount}</span>
        </button>
        <button className={view === 'kucing' ? 'active' : ''} aria-pressed={view === 'kucing'} onClick={() => setView('kucing')}
          title="Berita 24 jam, artikel dan video 7 hari tentang dunia kucing">
          <span><span className="cat-dot" style={{ background: '#FB923C' }} />Dunia Kucing</span><span className="count">{catCount}</span>
        </button>
        <button className={view === 'kewangan' ? 'active' : ''} aria-pressed={view === 'kewangan'} onClick={() => setView('kewangan')}
          title="Artikel, berita, sejarah dan dokumen rasmi tentang skandal kewangan, scam bank, krisis ekonomi dan perniagaan">
          <span><span className="cat-dot" style={{ background: '#EF5B6B' }} />Skandal & Ekonomi</span><span className="count">{kwCount}</span>
        </button>
        {categories.map(([c, n]) => (
          <button key={c} className={category === c && !isMenuView ? 'active' : ''} aria-pressed={category === c && !isMenuView} onClick={() => { setCategory(category === c && !isStoryView ? '' : c); if (isStoryView) setView('radar'); }}>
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
