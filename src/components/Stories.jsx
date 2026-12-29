import React, { useEffect, useMemo, useState } from 'react';
import CopyUrl from './CopyUrl.jsx';
import ClaudeButtons from './ClaudeButtons.jsx';
import { ago } from '../lib.js';

export const STORY_KINDS = [
  ['combo', 'Jana SEO + Poster'], ['seo', 'SEO sahaja'], ['poster', 'Poster sahaja'],
  ['doc', 'Skrip Dokumentari'], ['video', 'Skrip video pendek']
];
const STATUSES = ['Belum', 'Sedang buat', 'Dah post'];
const STATUS_KEY = 'kf-topic-status-v1';
const NICHE_COLORS = {
  'Misteri Kewangan': '#FA3D01', 'Tokoh: Kejayaan & Kegagalan': '#F5B83D', 'Syarikat: Kebangkitan & Kejatuhan': '#8B7CF6',
  'Asal-usul Brand': '#22C3A6', 'Penipuan & Scam': '#EF5B6B', 'Rompakan & Heist': '#4FA3F7'
};

function loadStatus() {
  try { return JSON.parse(localStorage.getItem(STATUS_KEY) || '{}'); } catch { return {}; }
}

/** Bank Cerita: topik storytelling kekal, dengan pencetus berita 24 jam. */
export default function Stories({ topics, loading, error, now }) {
  const [niche, setNiche] = useState('');
  const [q, setQ] = useState('');
  const [onlyHook, setOnlyHook] = useState(false);
  const [statusFilter, setStatusFilter] = useState('');
  const [status, setStatus] = useState(loadStatus);
  const [open, setOpen] = useState('');

  useEffect(() => { try { localStorage.setItem(STATUS_KEY, JSON.stringify(status)); } catch { /* abaikan */ } }, [status]);

  const niches = useMemo(() => {
    const m = new Map();
    topics.forEach((t) => m.set(t.niche, (m.get(t.niche) || 0) + 1));
    return [...m.entries()];
  }, [topics]);
  const hookCount = topics.filter((t) => t.hook_count > 0).length;

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return topics
      .filter((t) => (!niche || t.niche === niche) && (!onlyHook || t.hook_count > 0) &&
        (!statusFilter || (status[t.id] || 'Belum') === statusFilter) &&
        (!s || `${t.title} ${t.synopsis} ${t.region}`.toLowerCase().includes(s)))
      .sort((a, b) => (b.hook_count > 0) - (a.hook_count > 0) || (b.hook_at || '').localeCompare(a.hook_at || '') || a.title.localeCompare(b.title));
  }, [topics, niche, onlyHook, statusFilter, status, q]);

  return (
    <section className="stories" aria-label="Bank Cerita">
      <div className="sec-head">
        <h1 className="sec-title">BANK CERITA <span className="muted">· {topics.length} topik storytelling</span></h1>
        <span className="mono muted small">TOPIK KEKAL · PENCETUS BERITA 24 JAM</span>
      </div>

      <div className="card stories-tools">
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari topik, contoh Enron, Proton, Ponzi…" aria-label="Cari topik" />
        <div className="chips">
          <button className={!niche ? 'chip active' : 'chip'} onClick={() => setNiche('')}>Semua niche</button>
          {niches.map(([n, c]) => (
            <button key={n} className={niche === n ? 'chip active' : 'chip'} onClick={() => setNiche(niche === n ? '' : n)}>
              <span className="cat-dot" style={{ background: NICHE_COLORS[n] || '#93A4B8' }} />{n} <span className="muted">{c}</span>
            </button>
          ))}
        </div>
        <div className="chips">
          <button className={onlyHook ? 'chip active hot' : 'chip'} onClick={() => setOnlyHook(!onlyHook)}>
            🔥 Kembali dalam berita <span className="muted">{hookCount}</span>
          </button>
          {STATUSES.map((st) => (
            <button key={st} className={statusFilter === st ? 'chip active' : 'chip'} onClick={() => setStatusFilter(statusFilter === st ? '' : st)}>{st}</button>
          ))}
        </div>
      </div>

      {error && <div className="card warn-box">{error}</div>}
      {loading && !topics.length && <div className="card muted">Memuatkan Bank Cerita…</div>}
      {!loading && !error && !topics.length && (
        <div className="card muted">Bank Cerita belum ada data. Pastikan Code.gs terkini sudah di-deploy dan pengumpul sudah berjalan sekali.</div>
      )}

      <div className="story-list">
        {list.map((t) => {
          const st = status[t.id] || 'Belum';
          const isOpen = open === t.id;
          return (
            <article key={t.id} className={`card story ${t.hook_count > 0 ? 'has-hook' : ''}`}>
              <div className="story-top">
                <span className="tag" style={{ borderColor: NICHE_COLORS[t.niche], color: NICHE_COLORS[t.niche] }}>{t.niche}</span>
                <span className="muted small mono">{t.region}</span>
                <select className={`status s-${STATUSES.indexOf(st)}`} value={st} aria-label={`Status: ${t.title}`}
                  onChange={(e) => setStatus({ ...status, [t.id]: e.target.value })}>
                  {STATUSES.map((x) => <option key={x}>{x}</option>)}
                </select>
              </div>
              <h3 className="story-title">{t.title}</h3>
              <p className="story-syn">{t.synopsis}</p>
              {t.hook_count > 0 && (
                <p className="hook small">
                  🔥 Dalam berita hari ini{t.hook_count > 1 ? ` (${t.hook_count} berita)` : ''}:{' '}
                  <a href={t.hook_url} target="_blank" rel="noopener noreferrer">{t.hook_title}</a><CopyUrl url={t.hook_url} />
                  <span className="muted"> · {t.hook_source}{t.hook_at ? ` · ${ago(t.hook_at, now)}` : ''}</span>
                </p>
              )}
              <div className="story-actions">
                {t.ref && <span className="src-copy"><a className="small" href={t.ref} target="_blank" rel="noopener noreferrer">Rujukan awal ↗</a><CopyUrl url={t.ref} label /></span>}
                <button className="cbtn ghost" onClick={() => setOpen(isOpen ? '' : t.id)} aria-expanded={isOpen}>
                  {isOpen ? 'Tutup' : 'Jana kisah ini'}
                </button>
              </div>
              {isOpen && <ClaudeButtons article={{ ...t, isTopic: true }} kinds={STORY_KINDS} />}
            </article>
          );
        })}
      </div>
    </section>
  );
}
