import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3 } from 'lucide-react';
import { computeSourceCounts } from '../utils/logParser.js';

const LEVEL_COLORS = {
  INFO: '#16A34A',
  WARNING: '#F59E0B',
  ERROR: '#DC2626',
  DEBUG: '#111111',
  UNKNOWN: '#64748B',
};

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0];
  const levelName = label || item.name;
  const color = item.payload?.color || item.color || '#F97316';

  return (
    <div className="chart-tooltip">
      <div className="chart-tooltip-title" style={{ color }}>
        {levelName}
      </div>
      <div className="chart-tooltip-value">
        <strong>{item.value}</strong> log{item.value === 1 ? '' : 's'}
        {typeof item.payload?.percent === 'number' && (
          <span> ({item.payload.percent}%)</span>
        )}
      </div>
    </div>
  );
}

export default function LogAnalytics({
  logs,
  counts,
  compact = false,
  onLoadSample,
}) {
  if (logs.length === 0) {
    return (
      <section className="analytics-card">
        <div className="empty-state">
          <div className="empty-icon" aria-hidden="true">
            <BarChart3 size={24} />
          </div>
          <h3 className="empty-title">No log analytics available</h3>
          <p className="empty-description">
            Upload a JSON log file or load sample data to visualize real-time
            severity distribution and source telemetry.
          </p>
          {onLoadSample && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={onLoadSample}
            >
              Load Sample Data
            </button>
          )}
        </div>
      </section>
    );
  }

  const total = counts.total || 1;
  const chartData = [
    {
      name: 'INFO',
      count: counts.INFO,
      percent: Math.round((counts.INFO / total) * 100),
      color: LEVEL_COLORS.INFO,
    },
    {
      name: 'WARNING',
      count: counts.WARNING,
      percent: Math.round((counts.WARNING / total) * 100),
      color: LEVEL_COLORS.WARNING,
    },
    {
      name: 'ERROR',
      count: counts.ERROR,
      percent: Math.round((counts.ERROR / total) * 100),
      color: LEVEL_COLORS.ERROR,
    },
    {
      name: 'DEBUG',
      count: counts.DEBUG,
      percent: Math.round((counts.DEBUG / total) * 100),
      color: LEVEL_COLORS.DEBUG,
    },
  ];

  if (counts.UNKNOWN > 0) {
    chartData.push({
      name: 'UNKNOWN',
      count: counts.UNKNOWN,
      percent: Math.round((counts.UNKNOWN / total) * 100),
      color: LEVEL_COLORS.UNKNOWN,
    });
  }

  const pieData = chartData.filter((entry) => entry.count > 0);
  const sourceCounts = computeSourceCounts(logs);

  return (
    <section className="analytics-section" aria-label="Log analytics">
      <div className="analytics-grid">
        <div className="analytics-card">
          <div className="analytics-card-header">
            <div>
              <h3 className="analytics-title">Log Level Distribution</h3>
              <p className="analytics-subtitle">
                Dynamic breakdown across {counts.total} parsed log events
              </p>
            </div>
          </div>

          <div className="chart-container">
            <ResponsiveContainer width="100%" height={compact ? 240 : 290}>
              <BarChart
                data={chartData}
                margin={{ top: 12, right: 16, left: -12, bottom: 4 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#E5E7EB"
                  vertical={false}
                />
                <XAxis
                  dataKey="name"
                  stroke="#64748B"
                  tick={{ fill: '#64748B', fontSize: 12 }}
                  axisLine={{ stroke: '#E5E7EB' }}
                />
                <YAxis
                  allowDecimals={false}
                  stroke="#64748B"
                  tick={{ fill: '#64748B', fontSize: 12 }}
                  axisLine={{ stroke: '#E5E7EB' }}
                />
                <Tooltip
                  content={<CustomTooltip />}
                  cursor={{ fill: 'rgba(249, 115, 22, 0.08)' }}
                />
                <Legend
                  formatter={(value) => (
                    <span style={{ color: '#64748B', fontSize: '12px' }}>
                      {value}
                    </span>
                  )}
                />
                <Bar
                  dataKey="count"
                  name="Log Events"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={54}
                >
                  {chartData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="analytics-card">
          <div className="analytics-card-header">
            <div>
              <h3 className="analytics-title">Severity Share</h3>
              <p className="analytics-subtitle">
                Proportional distribution by log severity
              </p>
            </div>
          </div>

          <div className="chart-container">
            <ResponsiveContainer width="100%" height={compact ? 240 : 290}>
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="count"
                  nameKey="name"
                  cx="50%"
                  cy="48%"
                  innerRadius={compact ? 52 : 64}
                  outerRadius={compact ? 82 : 98}
                  paddingAngle={3}
                  stroke="#F8FAFC"
                  strokeWidth={2}
                >
                  {pieData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend
                  verticalAlign="bottom"
                  formatter={(value) => (
                    <span style={{ color: '#111111', fontSize: '12px' }}>
                      {value}
                    </span>
                  )}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {!compact && (
        <div className="analytics-bottom-grid">
          <div className="analytics-card">
            <div className="analytics-card-header">
              <div>
                <h3 className="analytics-title">Severity Breakdown</h3>
                <p className="analytics-subtitle">
                  Exact counts and ratio per severity level
                </p>
              </div>
            </div>

            <div className="breakdown-list">
              {chartData.map((item) => (
                <div key={item.name} className="breakdown-row">
                  <div className="breakdown-row-top">
                    <span
                      className={`level-badge level-badge--${item.name.toLowerCase()}`}
                    >
                      {item.name}
                    </span>
                    <span className="breakdown-numbers">
                      <strong>{item.count}</strong> ({item.percent}%)
                    </span>
                  </div>
                  <div className="breakdown-track">
                    <div
                      className="breakdown-fill"
                      style={{
                        width: `${item.percent}%`,
                        backgroundColor: item.color,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {sourceCounts.length > 0 && (
            <div className="analytics-card">
              <div className="analytics-card-header">
                <div>
                  <h3 className="analytics-title">Events by Source</h3>
                  <p className="analytics-subtitle">
                    Services &amp; components detected in dataset
                  </p>
                </div>
              </div>

              <div className="breakdown-list">
                {sourceCounts.map((item) => {
                  const pct = Math.round((item.count / total) * 100);
                  return (
                    <div key={item.source} className="breakdown-row">
                      <div className="breakdown-row-top">
                        <span className="source-tag">{item.source}</span>
                        <span className="breakdown-numbers">
                          <strong>{item.count}</strong> ({pct}%)
                        </span>
                      </div>
                      <div className="breakdown-track">
                        <div
                          className="breakdown-fill"
                          style={{
                            width: `${pct}%`,
                            backgroundColor: '#F97316',
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
