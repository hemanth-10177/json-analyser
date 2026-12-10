import {
  BarChart3,
  FileSearch,
  LayoutDashboard,
  Settings,
  ShieldCheck,
  X,
} from 'lucide-react';
import { formatFileSize } from '../utils/logParser.js';

const NAV_ITEMS = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: LayoutDashboard,
    description: 'Overview & KPI summary',
  },
  {
    id: 'explorer',
    label: 'Log Explorer',
    icon: FileSearch,
    description: 'Search, filter & inspect',
  },
  {
    id: 'analytics',
    label: 'Log Analytics',
    icon: BarChart3,
    description: 'Distribution & trends',
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: Settings,
    description: 'Display & parser options',
  },
];

export default function Sidebar({
  activeView,
  onSelectView,
  fileMeta,
  totalLogs,
  isOpen,
  onClose,
}) {
  const handleNavigate = (viewId) => {
    onSelectView(viewId);
    onClose();
  };

  return (
    <>
      {isOpen && (
        <div
          className="sidebar-backdrop"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`enterprise-sidebar ${
          isOpen ? 'enterprise-sidebar--open' : ''
        }`}
        aria-label="Primary navigation"
      >
        <div className="sidebar-brand">
          <div className="sidebar-brand-left">
            <div className="sidebar-logo" aria-hidden="true">
              <ShieldCheck size={20} />
            </div>
            <div>
              <div className="sidebar-brand-title">SECUDE</div>
            </div>
          </div>

          <button
            type="button"
            className="sidebar-close-btn"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-nav">
          <div className="sidebar-section-label">Workspace</div>
          <ul className="sidebar-nav-list">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.id;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    className={`sidebar-nav-item ${
                      isActive ? 'sidebar-nav-item--active' : ''
                    }`}
                    onClick={() => handleNavigate(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                  >
                    <Icon size={18} className="sidebar-nav-icon" />
                    <span className="sidebar-nav-text">
                      <span className="sidebar-nav-label">{item.label}</span>
                      <span className="sidebar-nav-desc">
                        {item.description}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-dataset-card">
            <div className="sidebar-dataset-label">Active Dataset</div>
            {fileMeta ? (
              <>
                <div
                  className="sidebar-dataset-name"
                  title={fileMeta.name}
                >
                  {fileMeta.name}
                </div>
                <div className="sidebar-dataset-meta">
                  <span>{formatFileSize(fileMeta.size)}</span>
                  <span>&bull;</span>
                  <span>{totalLogs} logs</span>
                </div>
              </>
            ) : (
              <div className="sidebar-dataset-empty">No JSON file loaded</div>
            )}
          </div>
          <div className="sidebar-privacy-note">
            100% Client-Side Processing
          </div>
        </div>
      </aside>
    </>
  );
}
