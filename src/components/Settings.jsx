import React, { useState } from 'react';

export default function Settings({ initial, firstRun, onSave, onCancel }) {
  const [apiUrl, setApiUrl] = useState(initial.apiUrl || '');
  const [apiKey, setApiKey] = useState(initial.apiKey || '');
  const valid = /^https:\/\/script\.google(usercontent)?\.com\//.test(apiUrl.trim()) && apiKey.trim().length > 0;

  return (
    <div className="settings-wrap">
      <form className="settings card" onSubmit={(e) => { e.preventDefault(); if (valid) onSave({ apiUrl, apiKey, demo: false }); }}>
        <div className="brand">
          <img className="logo" src="/icons/icon-192.png" alt="" width="36" height="36" />
          <div><div className="brand-name">KAKI FOWARD</div><div className="brand-sub">INTELLIGENCE TERMINAL</div></div>
        </div>
        <h1 className="settings-h">{firstRun ? 'Sambung ke data berita anda' : 'Tetapan'}</h1>
        <p className="muted small">
          Masukkan URL Web App Apps Script (berakhir <code>/exec</code>) dan <code>API_KEY</code> dari Script properties.
          Tetapan ini disimpan di peranti ini sahaja. Berita tidak disimpan di peranti.
        </p>
        <label htmlFor="apiUrl">URL Apps Script</label>
        <input id="apiUrl" type="url" value={apiUrl} onChange={(e) => setApiUrl(e.target.value)}
          placeholder="https://script.google.com/macros/s/…/exec" autoComplete="off" spellCheck="false" />
        <label htmlFor="apiKey">API_KEY (kunci baca)</label>
        <input id="apiKey" type="password" value={apiKey} onChange={(e) => setApiKey(e.target.value)} autoComplete="off" />
        {apiUrl && !valid && <p className="error-text small">URL mesti bermula dengan https://script.google.com/ dan API_KEY tidak boleh kosong.</p>}
        <div className="settings-actions">
          <button type="submit" className="btn primary" disabled={!valid}>Simpan &amp; sambung</button>
          {onCancel && <button type="button" className="btn" onClick={onCancel}>Batal</button>}
          <button type="button" className="btn ghost" onClick={() => onSave({ apiUrl, apiKey, demo: true })}>Cuba dengan data contoh</button>
        </div>
        <p className="muted small">Gunakan <code>API_KEY</code> (baca sahaja), bukan <code>WRITE_KEY</code>.</p>
        <p className="muted small">Versi app: {__BUILD__}</p>
      </form>
    </div>
  );
}
