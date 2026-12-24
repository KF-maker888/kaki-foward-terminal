import React from 'react';
import { catColor, pickColor, COLLECT_LABELS } from '../lib.js';

const VIEWS = [
  ['radar', '◎', 'Radar berita global'],
  ['latest', '☰', 'Berita terkini'],
  ['viral', '▲', 'Viral sekarang'],
  ['gap', '◆', 'Pengesan jurang']
];

export default function Sidebar({ view, setView, total, viralCount, gapCount, categories, category, setCategory, sources, myCount = 0, pickCount = 0, openPicks, onCollect, collecting = '', collectStatus = {} }) {
  const counts = { radar: total, latest: total, viral: viralCount, gap: gapCount };
  const isStoryView = view === 'stories' || view === 'picks';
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
        <button className={!category && view !== 'picks' ? 'active' : ''} aria-pressed={!category && view !== 'picks'} onClick={() => { setCategory(''); if (isStoryView) setView('radar'); }}>
          <span><span className="cat-dot" style={{ background: '#93A4B8' }} />Semua</span><span className="count">{total}</span>
        </button>
        <button className={category === '__MY__' && view !== 'picks' ? 'active' : ''} aria-pressed={category === '__MY__' && view !== 'picks'} onClick={() => { setCategory(category === '__MY__' && !isStoryView ? '' : '__MY__'); if (isStoryView) setView('radar'); }}
          title="Berita dari portal Malaysia sahaja. Satu cerita sekali, dari portal yang menerbitkannya dahulu.">
          <span><span className="cat-dot" style={{ background: '#FA3D01' }} />Malaysia</span><span className="count">{myCount}</span>
        </button>
        <button className={view === 'picks' ? 'active' : ''} aria-pressed={view === 'picks'} onClick={() => openPicks()}
          title="Cerita luar negara pilihan untuk storytelling, dikutip setiap hari dan dilabel ikut bidang">
          <span><span className="cat-dot" style={{ background: '#F5B83D' }} />Cerita Pilihan</span><span className="count">{pickCount}</span>
        </button>
        {categories.map(([c, n]) => (
          <button key={c} className={category === c && view !== 'picks' ? 'active' : ''} aria-pressed={category === c && view !== 'picks'} onClick={() => { setCategory(category === c && !isStoryView ? '' : c); if (isStoryView) setView('radar'); }}>
            <span><span className="cat-dot" style={{ background: catColor(c) }} />{c}</span><span className="count">{n}</span>
          </button>
        ))}
      </nav>

      <div className="side-label">KUMPUL CERITA</div>
      <nav aria-label="Kumpul cerita" className="nav collect">
        {COLLECT_LABELS.map((l) => {
          const st = collectStatus[l];
          const busy = collecting === l;
          return (
            <div key={l} className="collect-item">
              <button disabled={!!collecting} aria-busy={busy} onClick={() => onCollect(l)}
                title={l === 'Viral Reddit' ? 'Tarik siaran popular hari ini dari Reddit ke Cerita Pilihan' : `Cari berita ${l} dan tambah ke Cerita Pilihan (dipadam selepas 24 jam)`}>
                <span><span className="cat-dot" style={{ background: l === 'Viral Reddit' ? '#FF5700' : pickColor(l) }} />{l}</span>
                <span className={`collect-go${busy ? ' busy' : ''}`}>{busy ? 'Mengumpul…' : 'Kumpul'}</span>
              </button>
              {st && <div className={`collect-st${st.error ? ' bad' : ''}`} aria-live="polite">{st.text}</div>}
            </div>
          );
        })}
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
