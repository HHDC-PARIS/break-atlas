import { useRef, useState, type ChangeEvent } from 'react';
import {
  Check,
  Cloud,
  CloudOff,
  Download,
  Moon,
  RotateCcw,
  Sun,
  Upload,
} from 'lucide-react';
import { useAtlas } from '../context/atlasContext';
import { firebaseProjectId } from '../services/firebase';

const ACCENTS = [
  { name: 'Vermilion', hex: '#E84D24' },
  { name: 'Cobalt', hex: '#2563EB' },
  { name: 'Emerald', hex: '#059669' },
  { name: 'Crimson', hex: '#E11D48' },
];

export function SettingsView() {
  const {
    settings,
    updateSettings,
    firebaseReady,
    exportData,
    importData,
    resetLocalData,
    pushToast,
  } = useAtlas();

  const [confirmReset, setConfirmReset] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const handleImportFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      importData(text);
    } catch (err) {
      pushToast(
        `Import failed: ${err instanceof Error ? err.message : 'Invalid file'}`,
        'warning'
      );
    } finally {
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  return (
    <main className="page-shell">
      <div className="page-header">
        <div>
          <h1>Settings &amp; Data</h1>
          <p className="page-subtitle">
            Customize map style, accent palette, cloud sync, and offline JSON backups.
          </p>
        </div>
      </div>

      <div className="settings-grid">
        <section className="panel-card">
          <h2>Appearance &amp; Map Style</h2>
          <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginBottom: 14 }}>
            Switch between Dark Asphalt and Warm Light mode (updates the Leaflet CARTO map
            tiles automatically).
          </p>

          <div style={{ display: 'flex', gap: 10 }}>
            <button
              id="theme-dark-btn"
              className={`btn ${settings.theme === 'dark' ? 'btn-primary' : ''}`}
              style={{ flex: 1 }}
              onClick={() => updateSettings({ theme: 'dark', mapBasemap: 'dark' })}
            >
              <Moon size={16} /> Dark Mode
            </button>
            <button
              id="theme-light-btn"
              className={`btn ${settings.theme === 'light' ? 'btn-primary' : ''}`}
              style={{ flex: 1 }}
              onClick={() => updateSettings({ theme: 'light', mapBasemap: 'street' })}
            >
              <Sun size={16} /> Light Mode
            </button>
          </div>

          <div style={{ marginTop: 20 }}>
            <div style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: 8 }}>
              Map Basemap Layer
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              {(
                [
                  ['dark', 'Dark Gray'],
                  ['street', 'Street Map'],
                  ['satellite', 'Satellite'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  className={`btn btn-sm ${(settings.mapBasemap || 'dark') === id ? 'btn-primary' : ''}`}
                  style={{ flex: 1 }}
                  onClick={() => updateSettings({ mapBasemap: id })}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div style={{ marginTop: 22 }}>
            <div style={{ fontSize: '0.85rem', fontWeight: 600 }}>Accent Color</div>
            <div className="accent-swatches">
              {ACCENTS.map((a) => {
                const selected = settings.accentColor.toLowerCase() === a.hex.toLowerCase();
                return (
                  <button
                    key={a.hex}
                    type="button"
                    className={`swatch-btn ${selected ? 'selected' : ''}`}
                    style={{ background: a.hex }}
                    title={a.name}
                    aria-label={`Set accent color to ${a.name}`}
                    onClick={() => updateSettings({ accentColor: a.hex })}
                  >
                    {selected && <Check size={16} />}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        <section className="panel-card">
          <h2>Cloud Sync Status</h2>
          <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginBottom: 14 }}>
            Break Atlas automatically uses Firebase Auth &amp; Firestore when configured,
            and seamlessly falls back to full Local Mode offline.
          </p>

          <div className="status-row">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontWeight: 600 }}>
              {firebaseReady ? (
                <>
                  <Cloud size={17} style={{ color: '#10B981' }} />
                  Firebase Connected
                </>
              ) : (
                <>
                  <CloudOff size={17} style={{ color: '#F59E0B' }} />
                  Local Offline Mode
                </>
              )}
            </span>
            <span
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.76rem',
                color: 'var(--text-muted)',
              }}
            >
              {firebaseReady ? firebaseProjectId : 'localStorage'}
            </span>
          </div>

          {!firebaseReady && (
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 12 }}>
              To enable live cloud sync and Google Sign-In, copy <code>.env.example</code>{' '}
              to <code>.env.local</code> and add your Firebase Web App keys.
            </p>
          )}
        </section>

        <section className="panel-card">
          <h2>Offline Backup (JSON)</h2>
          <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginBottom: 14 }}>
            Export your custom spots, crews, favorites, RSVPs, reviews, and profile to a
            portable JSON file, or restore a previous backup.
          </p>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button id="export-json-btn" className="btn" onClick={exportData}>
              <Download size={16} /> Export JSON
            </button>
            <button
              id="import-json-btn"
              className="btn"
              onClick={() => fileRef.current?.click()}
            >
              <Upload size={16} /> Import JSON
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json"
              style={{ display: 'none' }}
              onChange={handleImportFile}
            />
          </div>
        </section>

        <section className="panel-card">
          <h2>Reset Local Data</h2>
          <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginBottom: 14 }}>
            Clear all locally stored custom spots, favorites, RSVPs, reviews, and settings
            from this browser. Curated spots remain intact.
          </p>

          {!confirmReset ? (
            <button
              id="reset-data-btn"
              className="btn btn-danger"
              onClick={() => setConfirmReset(true)}
            >
              <RotateCcw size={15} /> Reset Local Data
            </button>
          ) : (
            <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
              <button
                className="btn btn-danger"
                onClick={() => {
                  resetLocalData();
                  setConfirmReset(false);
                }}
              >
                Confirm Reset
              </button>
              <button className="btn" onClick={() => setConfirmReset(false)}>
                Cancel
              </button>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
