import React, { useState } from 'react';
import { claudeDesktopLink, copyAndOpenClaude, isMobile } from '../lib.js';

const KINDS = [['combo', 'Jana SEO + Poster'], ['seo', 'SEO sahaja'], ['poster', 'Poster sahaja'], ['video', 'Skrip video']];

/**
 * Tiada apa dijana secara automatik.
 * Desktop: membuka Claude Desktop dengan prompt siap diisi; anda tekan Hantar sendiri.
 * Telefon / tiada Claude Desktop: salin prompt dan buka claude.ai, kemudian tampal.
 */
export default function ClaudeButtons({ article, compact = false, kinds: kindsProp }) {
  const [copied, setCopied] = useState('');
  const mobile = isMobile();
  const all = kindsProp || KINDS;
  const kinds = compact ? all.slice(0, 1) : all;

  async function copyOpen(kind) {
    await copyAndOpenClaude(kind, article);
    setCopied(kind);
    setTimeout(() => setCopied(''), 4000);
  }

  return (
    <div className={`claude-btns ${compact ? 'compact' : ''}`}>
      {kinds.map(([kind, label], i) =>
        mobile ? (
          <button key={kind} className={`cbtn ${i === 0 ? 'primary' : ''}`} onClick={() => copyOpen(kind)}>
            {i === 0 && <span className="cdot" aria-hidden="true" />}
            {copied === kind ? 'Prompt disalin, tampal di Claude' : compact ? 'Jana + Poster' : `${label} dengan Claude`}
          </button>
        ) : (
          <a key={kind} className={`cbtn ${i === 0 ? 'primary' : ''}`} href={claudeDesktopLink(kind, article)}
            title="Buka Claude Desktop dengan prompt siap diisi. Tiada apa dijana sehingga anda tekan Hantar.">
            {i === 0 && <span className="cdot" aria-hidden="true" />}
            {compact ? 'Jana + Poster' : i === 0 ? `${label} dengan Claude` : label}
          </a>
        )
      )}
      {!mobile && !compact && (
        <button className="cbtn ghost" onClick={() => copyOpen(all[0][0])} title="Untuk claude.ai di pelayar: salin prompt SEO + Poster dan buka Claude">
          {copied === all[0][0] ? 'Disalin ✓' : 'Salin prompt'}
        </button>
      )}
    </div>
  );
}
