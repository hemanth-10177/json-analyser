import { Download, RotateCcw, Search, X } from 'lucide-react';

const BASE_LEVEL_OPTIONS = [
  { key: 'ALL', label: 'All' },
  { key: 'INFO', label: 'INFO' },
  { key: 'WARNING', label: 'WARNING' },
  { key: 'ERROR', label: 'ERROR' },
  { key: 'DEBUG', label: 'DEBUG' },
];

export default function FilterBar({
  searchQuery,
  onSearchChange,
  searchField,
  onSearchFieldChange,
  levelFilter,
  onLevelChange,
  counts,
  filteredCount,
  onResetFilters,
  onExportFiltered,
}) {
  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    levelFilter !== 'ALL' ||
    searchField !== 'all';

  const levelOptions =
    counts.UNKNOWN > 0
      ? [...BASE_LEVEL_OPTIONS, { key: 'UNKNOWN', label: 'UNKNOWN' }]
      : BASE_LEVEL_OPTIONS;

  const getCountForOption = (key) => {
    if (key === 'ALL') return counts.total;
    return counts[key] ?? 0;
  };

  return (
    <section className="filter-bar" aria-label="Advanced search and filters">
      <div className="filter-top-row">
        <div className="search-combo">
          <div className="search-field">
            <Search size={16} className="search-icon" aria-hidden="true" />
            <input
              type="search"
              className="search-input"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search by message, log level, or timestamp..."
              aria-label="Search logs"
            />
            {searchQuery && (
              <button
                type="button"
                className="search-clear"
                onClick={() => onSearchChange('')}
                aria-label="Clear search text"
              >
                <X size={14} />
              </button>
            )}
          </div>

          <select
            className="search-scope-select"
            value={searchField}
            onChange={(e) => onSearchFieldChange(e.target.value)}
            aria-label="Search field scope"
          >
            <option value="all">All Fields</option>
            <option value="message">Message Only</option>
            <option value="level">Level Only</option>
            <option value="timestamp">Timestamp Only</option>
          </select>
        </div>

        <div className="filter-actions">
          <div className="result-count-pill">
            <strong>{filteredCount}</strong>
            <span>of {counts.total} matching</span>
          </div>

          <button
            type="button"
            className="btn btn-reset"
            onClick={onResetFilters}
            disabled={!hasActiveFilters}
          >
            <RotateCcw size={14} />
            <span>Reset Filters</span>
          </button>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={onExportFiltered}
            disabled={filteredCount === 0}
            title="Download currently filtered logs as JSON"
          >
            <Download size={14} />
            <span>Export JSON</span>
          </button>
        </div>
      </div>

      <div className="level-pills" role="group" aria-label="Filter by log level">
        {levelOptions.map((option) => {
          const isActive = levelFilter === option.key;
          return (
            <button
              key={option.key}
              type="button"
              className={`level-pill level-pill--${option.key.toLowerCase()} ${
                isActive ? 'level-pill--active' : ''
              }`}
              onClick={() => onLevelChange(option.key)}
              aria-pressed={isActive}
            >
              <span>{option.label}</span>
              <span className="level-pill-count">
                {getCountForOption(option.key)}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
