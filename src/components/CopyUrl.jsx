import React, { useEffect, useRef, useState } from 'react';

async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* cuba cara lama di bawah */ }
  const t = document.createElement('textarea');
  t.value = text;
  t.setAttribute('readonly', '');
  t.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
  document.body.appendChild(t);
  t.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch { /* pelayar tidak benarkan salin */ }
  t.remove();
  return ok;
}

const ICON = {
  idle: <><rect x="9" y="9" width="12" height="12" rx="2" /><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1" /></>,
  ok: <path d="M4 12.5l5 5L20 6.5" />,
  fail: <path d="M5 5l14 14M19 5L5 19" />
};
const TEXT = { idle: 'Salin URL', ok: 'URL disalin', fail: 'Gagal salin' };

/** Butang salin URL. `label` memaparkan teks; tanpanya hanya ikon kecil di sebelah pautan. */
export default function CopyUrl({ url, label = false }) {
  const [state, setState] = useState('idle');
  const timer = useRef(0);
  useEffect(() => { setState('idle'); return () => clearTimeout(timer.current); }, [url]);
  if (!url) return null;

  async function copy() {
    const ok = await copyText(url);
    setState(ok ? 'ok' : 'fail');
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState('idle'), 2000);
  }

  return (
    <button type="button" className={`${label ? 'cbtn ghost' : 'copy-ico'} copy-${state}`} onClick={copy} title={TEXT[state]} aria-label={label ? undefined : TEXT[state]}>
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{ICON[state]}</svg>
      {label && <span aria-live="polite">{TEXT[state]}</span>}
    </button>
  );
}
