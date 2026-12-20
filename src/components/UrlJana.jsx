import React, { useMemo, useState } from 'react';
import ClaudeButtons from './ClaudeButtons.jsx';

const clean = (u) => u.trim().replace(/[?#].*$/, '').replace(/\/$/, '').toLowerCase();

function parseUrl(text) {
  const t = text.trim();
  if (!t) return null;
  try {
    const u = new URL(t);
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return null;
    return u;
  } catch {
    return null;
  }
}

/** Tampal URL berita sendiri, kemudian tekan butang Jana yang sama seperti di suapan. */
export default function UrlJana({ articles }) {
  const [text, setText] = useState('');
  const url = parseUrl(text);
  const article = useMemo(() => {
    if (!url) return null;
    const key = clean(url.href);
    const known = articles.find((a) => clean(a.url) === key || (a.other_sources || []).some((o) => clean(o.url || '') === key));
    if (known) return known;                       // berita yang sudah ada dalam terminal: guna data penuhnya
    return {
      fromUrl: true, url: url.href, title: '', summary: '',
      source: url.hostname.replace(/^www\./, ''), other_sources: [], sources_count: 1,
      published_at: new Date().toISOString()
    };
  }, [url?.href, articles]);

  return (
    <section className="card urljana" aria-label="Jana dari URL">
      <div className="urljana-row">
        <span className="side-label flush">JANA DARI URL</span>
        <input
          type="url" inputMode="url" value={text} onChange={(e) => setText(e.target.value)}
          placeholder="Tampal URL berita di sini, contoh https://www.bernama.com/..."
          aria-label="URL berita" spellCheck={false}
        />
        {text && <button className="round" onClick={() => setText('')} aria-label="Kosongkan URL">✕</button>}
      </div>
      {text && !url && <p className="muted small">URL tidak sah. Pastikan ia bermula dengan https://</p>}
      {article && (
        <div className="urljana-out">
          <p className="small">
            {article.fromUrl
              ? <>Portal: <strong>{article.source}</strong> · Claude akan buka URL ini dan baca isinya dahulu.</>
              : <>Berita ini sudah ada dalam terminal: <strong>{article.title}</strong> ({article.source})</>}
          </p>
          <ClaudeButtons article={article} />
        </div>
      )}
    </section>
  );
}
