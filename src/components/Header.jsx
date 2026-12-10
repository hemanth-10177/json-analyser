import { Menu, Search, Trash2, X } from 'lucide-react';
import { formatFileSize } from '../utils/logParser.js';

export default function Header({
  activeView,
  fileMeta,
  hasLogs,
  isLoading,
  error,
  searchQuery,
  onSearchChange,
  onClearAll,
  onOpenSidebar,
}) {
  const viewTitles = {
    dashboard: 'Security & Operations Overview',
    explorer: 'Interactive Log Explorer',
    analytics: 'Log Distribution & Analytics',
    settings: 'Console Preferences',
  };

  let statusClass = 'status-badge--idle';
  let statusText = 'Awaiting JSON Input';

  if (isLoading) {
    statusClass = 'status-badge--loading';
    statusText = 'Parsing JSON...';
  } else if (error) {
    statusClass = 'status-badge--error';
    statusText = 'Validation Error';
  } else if (fileMeta) {
    statusClass = 'status-badge--active';
    statusText = `Active • ${fileMeta.name} (${formatFileSize(fileMeta.size)})`;
  }

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="topbar-menu-btn"
          onClick={onOpenSidebar}
          aria-label="Open navigation menu"
        >
          <Menu size={20} />
        </button>

        <div className="topbar-title-group">
          <h1 className="topbar-title">JSON Log Viewer – Enterprise Edition</h1>
          <p className="topbar-subtitle">
            {viewTitles[activeView] || 'Enterprise Log Console'}
          </p>
        </div>
      </div>

      <div className="topbar-search">
        <Search size={15} className="topbar-search-icon" aria-hidden="true" />
        <input
          type="search"
          className="topbar-search-input"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Global search (message, level, timestamp)..."
          aria-label="Global log search"
        />
        {searchQuery && (
          <button
            type="button"
            className="topbar-search-clear"
            onClick={() => onSearchChange('')}
            aria-label="Clear global search"
          >
            <X size={14} />
          </button>
        )}
      </div>

      <div className="topbar-right">
        <div
          className={`status-badge ${statusClass}`}
          role="status"
          title={statusText}
        >
          <span className="status-badge-dot" aria-hidden="true" />
          <span className="status-badge-text">{statusText}</span>
        </div>

        <button
          type="button"
          className="btn btn-danger-ghost"
          onClick={onClearAll}
          disabled={!hasLogs && !error}
          title="Clear uploaded logs and reset view"
        >
          <Trash2 size={15} />
          <span>Clear Logs</span>
        </button>
      </div>
    </header>
  );
}
