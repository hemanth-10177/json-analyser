import { RotateCcw } from 'lucide-react';

export default function SettingsPanel({
  settings,
  onUpdateSettings,
  onResetSettings,
  duplicateCount,
}) {
  return (
    <section className="settings-section" aria-label="Console settings">
      <div className="settings-card">
        <div className="settings-header">
          <div>
            <h2 className="settings-title">Dashboard &amp; Log Display Settings</h2>
            <p className="settings-subtitle">
              Configure timestamp formatting, pagination density, duplicate
              filtering, and table presentation. Changes apply immediately.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-reset"
            onClick={onResetSettings}
          >
            <RotateCcw size={14} />
            <span>Reset Defaults</span>
          </button>
        </div>

        <div className="settings-grid">
          <div className="setting-item">
            <div className="setting-info">
              <label htmlFor="timestamp-mode" className="setting-label">
                Timestamp Format
              </label>
              <p className="setting-desc">
                Choose how timestamps are formatted in the log table and
                timeline search.
              </p>
            </div>
            <select
              id="timestamp-mode"
              className="setting-select"
              value={settings.timestampMode}
              onChange={(e) =>
                onUpdateSettings({ timestampMode: e.target.value })
              }
            >
              <option value="utc">Consistent UTC (YYYY-MM-DD HH:mm:ss UTC)</option>
              <option value="local">Local Browser Time</option>
              <option value="raw">Original Raw JSON Timestamp</option>
            </select>
          </div>

          <div className="setting-item">
            <div className="setting-info">
              <label htmlFor="default-page-size" className="setting-label">
                Rows Per Page
              </label>
              <p className="setting-desc">
                Control how many log rows appear per page in the Log Explorer.
              </p>
            </div>
            <select
              id="default-page-size"
              className="setting-select"
              value={settings.pageSize}
              onChange={(e) =>
                onUpdateSettings({ pageSize: Number(e.target.value) })
              }
            >
              <option value={10}>10 rows</option>
              <option value={25}>25 rows</option>
              <option value={50}>50 rows</option>
              <option value={100}>100 rows</option>
            </select>
          </div>

          <div className="setting-item">
            <div className="setting-info">
              <span className="setting-label">Deduplicate Exact Log Matches</span>
              <p className="setting-desc">
                Hide repeated records with identical timestamp, level, source,
                and message.
                {duplicateCount > 0 && (
                  <>
                    {' '}
                    <strong>({duplicateCount} duplicate(s) in current dataset)</strong>
                  </>
                )}
              </p>
            </div>
            <label className="toggle-switch">
              <input
                type="checkbox"
                checked={settings.hideDuplicates}
                onChange={(e) =>
                  onUpdateSettings({ hideDuplicates: e.target.checked })
                }
              />
              <span className="toggle-slider" />
            </label>
          </div>

          <div className="setting-item">
            <div className="setting-info">
              <span className="setting-label">Wrap Long Log Messages</span>
              <p className="setting-desc">
                Display full multi-line messages in table cells instead of
                single-line truncation.
              </p>
            </div>
            <label className="toggle-switch">
              <input
                type="checkbox"
                checked={settings.wrapMessages}
                onChange={(e) =>
                  onUpdateSettings({ wrapMessages: e.target.checked })
                }
              />
              <span className="toggle-slider" />
            </label>
          </div>
        </div>
      </div>
    </section>
  );
}
