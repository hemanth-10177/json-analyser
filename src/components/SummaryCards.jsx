import { AlertTriangle, Info, Layers, ShieldAlert } from 'lucide-react';

export default function SummaryCards({ counts, activeLevel, onSelectLevel }) {
  const cards = [
    {
      key: 'ALL',
      label: 'Total Logs',
      value: counts.total,
      accent: 'total',
      description: 'Parsed log events in dataset',
      icon: Layers,
    },
    {
      key: 'INFO',
      label: 'INFO Logs',
      value: counts.INFO,
      accent: 'info',
      description: 'Standard operational telemetry',
      icon: Info,
    },
    {
      key: 'WARNING',
      label: 'WARNING Logs',
      value: counts.WARNING,
      accent: 'warning',
      description: 'Degraded or threshold alerts',
      icon: AlertTriangle,
    },
    {
      key: 'ERROR',
      label: 'ERROR Logs',
      value: counts.ERROR,
      accent: 'error',
      description: 'Failures & security incidents',
      icon: ShieldAlert,
    },
  ];

  return (
    <section className="summary-grid" aria-label="Log count summary">
      {cards.map((card) => {
        const Icon = card.icon;
        const isActive = activeLevel === card.key;
        const pct =
          counts.total > 0 && card.key !== 'ALL'
            ? `${Math.round((card.value / counts.total) * 100)}% of total`
            : card.description;

        return (
          <button
            key={card.key}
            type="button"
            className={`summary-card summary-card--${card.accent} ${
              isActive ? 'summary-card--active' : ''
            }`}
            onClick={() => onSelectLevel(card.key)}
            aria-pressed={isActive}
          >
            <div className="summary-card-header">
              <span className="summary-card-label">{card.label}</span>
              <span className="summary-card-icon" aria-hidden="true">
                <Icon size={18} />
              </span>
            </div>
            <div className="summary-card-value">{card.value}</div>
            <div className="summary-card-desc">{pct}</div>
          </button>
        );
      })}
    </section>
  );
}
