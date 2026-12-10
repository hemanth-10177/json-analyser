import { AlertCircle, AlertTriangle, X } from 'lucide-react';

export default function StatusBanner({ type = 'error', message, onDismiss }) {
  if (!message) return null;

  const isError = type === 'error';

  return (
    <div
      className={`status-banner ${
        isError ? 'status-banner--error' : 'status-banner--warning'
      }`}
      role={isError ? 'alert' : 'status'}
    >
      <div className="status-banner-body">
        {isError ? (
          <AlertCircle size={18} className="status-banner-icon" />
        ) : (
          <AlertTriangle size={18} className="status-banner-icon" />
        )}
        <span className="status-banner-badge">
          {isError ? 'Error' : 'Notice'}
        </span>
        <p className="status-banner-text">{message}</p>
      </div>

      <button
        type="button"
        className="status-banner-close"
        onClick={onDismiss}
        aria-label="Dismiss notification"
      >
        <X size={16} />
      </button>
    </div>
  );
}
