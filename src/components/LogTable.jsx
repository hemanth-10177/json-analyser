import { Fragment, useEffect, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Copy,
  FileJson,
} from 'lucide-react';
import { formatTimestampDisplay } from '../utils/logParser.js';

export default function LogTable({
  hasLoadedSource,
  totalLogs,
  filteredLogs,
  hasSourceColumn,
  hasActiveFilters,
  timestampMode,
  wrapMessages,
  pageSize,
  onPageSizeChange,
  onResetFilters,
  onLoadSample,
}) {
  const [currentPage, setCurrentPage] = useState(1);
  const [expandedKeys, setExpandedKeys] = useState(() => new Set());
  const [copiedKey, setCopiedKey] = useState(null);

  useEffect(() => {
    setCurrentPage(1);
  }, [filteredLogs.length, pageSize]);

  const toggleRow = (rowKey) => {
    setExpandedKeys((prev) => {
      const next = new Set(prev);
      if (next.has(rowKey)) {
        next.delete(rowKey);
      } else {
        next.add(rowKey);
      }
      return next;
    });
  };

  const handleCopyJson = async (log) => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(log.raw, null, 2));
      setCopiedKey(log.rowKey);
      setTimeout(() => {
        setCopiedKey((current) => (current === log.rowKey ? null : current));
      }, 1800);
    } catch {
      // Clipboard API may be unavailable in restricted contexts; fail silently
    }
  };

  if (!hasLoadedSource) {
    return (
      <section className="table-card">
        <div className="empty-state">
          <div className="empty-icon" aria-hidden="true">
            <FileJson size={26} />
          </div>
          <h3 className="empty-title">No JSON logs loaded yet</h3>
          <p className="empty-description">
            Upload a JSON log file above or load the built-in SECUDE sample
            dataset to inspect events, view analytics, and filter records.
          </p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={onLoadSample}
          >
            Load Sample Data
          </button>
        </div>
      </section>
    );
  }

  if (totalLogs === 0) {
    return (
      <section className="table-card">
        <div className="empty-state">
          <h3 className="empty-title">No logs available</h3>
          <p className="empty-description">
            The uploaded JSON dataset contains zero valid log records. Upload
            another JSON file or load the sample dataset.
          </p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={onLoadSample}
          >
            Load Sample Data
          </button>
        </div>
      </section>
    );
  }

  if (filteredLogs.length === 0) {
    return (
      <section className="table-card">
        <div className="empty-state">
          <h3 className="empty-title">No matching logs found</h3>
          <p className="empty-description">
            No log records matched your current search query or severity level
            filter.
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onResetFilters}
            >
              Reset Filters
            </button>
          )}
        </div>
      </section>
    );
  }

  const totalPages = Math.max(1, Math.ceil(filteredLogs.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, filteredLogs.length);
  const paginatedLogs = filteredLogs.slice(startIndex, endIndex);
  const colSpan = hasSourceColumn ? 5 : 4;

  return (
    <section className="table-card" aria-label="Log records table">
      <div className="table-scroll">
        <table className="log-table">
          <thead>
            <tr>
              <th scope="col" className="col-timestamp">
                Timestamp
              </th>
              <th scope="col" className="col-level">
                Log Level
              </th>
              {hasSourceColumn && (
                <th scope="col" className="col-source">
                  Source
                </th>
              )}
              <th scope="col" className="col-message">
                Message
              </th>
              <th scope="col" className="col-action">
                Action
              </th>
            </tr>
          </thead>
          <tbody>
            {paginatedLogs.map((log) => {
              const isExpanded = expandedKeys.has(log.rowKey);
              const formattedTime = formatTimestampDisplay(
                log.timestamp,
                timestampMode
              );

              return (
                <Fragment key={log.rowKey}>
                  <tr
                    className={`log-row ${
                      log.hasMissingField ? 'log-row--incomplete' : ''
                    } ${isExpanded ? 'log-row--expanded' : ''}`}
                  >
                    <td className="cell-timestamp" data-label="Timestamp">
                      <span title={log.timestamp}>{formattedTime}</span>
                    </td>

                    <td className="cell-level" data-label="Log Level">
                      <span
                        className={`level-badge level-badge--${log.level.toLowerCase()}`}
                      >
                        {log.level}
                      </span>
                    </td>

                    {hasSourceColumn && (
                      <td className="cell-source" data-label="Source">
                        {log.source ? (
                          <span className="source-tag">{log.source}</span>
                        ) : (
                          <span className="text-muted">—</span>
                        )}
                      </td>
                    )}

                    <td
                      className={`cell-message ${
                        wrapMessages ? '' : 'cell-message--truncate'
                      }`}
                      data-label="Message"
                      title={wrapMessages ? undefined : log.message}
                    >
                      {log.message}
                    </td>

                    <td className="cell-action" data-label="Action">
                      <button
                        type="button"
                        className="btn-table-action"
                        onClick={() => toggleRow(log.rowKey)}
                        aria-expanded={isExpanded}
                      >
                        <span>{isExpanded ? 'Hide' : 'Details'}</span>
                        {isExpanded ? (
                          <ChevronUp size={14} />
                        ) : (
                          <ChevronDown size={14} />
                        )}
                      </button>
                    </td>
                  </tr>

                  {isExpanded && (
                    <tr className="log-detail-row">
                      <td colSpan={colSpan}>
                        <div className="log-detail-panel">
                          <div className="detail-meta-grid">
                            <div className="detail-meta-item">
                              <span className="detail-meta-label">
                                Event ID
                              </span>
                              <span className="detail-meta-value">
                                {String(log.id)}
                              </span>
                            </div>
                            <div className="detail-meta-item">
                              <span className="detail-meta-label">
                                Raw Timestamp
                              </span>
                              <span className="detail-meta-value">
                                {log.timestamp}
                              </span>
                            </div>
                            <div className="detail-meta-item">
                              <span className="detail-meta-label">
                                Severity
                              </span>
                              <span className="detail-meta-value">
                                {log.level}
                              </span>
                            </div>
                            {log.source && (
                              <div className="detail-meta-item">
                                <span className="detail-meta-label">
                                  Source
                                </span>
                                <span className="detail-meta-value">
                                  {log.source}
                                </span>
                              </div>
                            )}
                            <div className="detail-meta-item">
                              <span className="detail-meta-label">
                                Data Integrity
                              </span>
                              <span className="detail-meta-value">
                                {log.hasMissingField
                                  ? 'Default fallbacks applied'
                                  : 'Complete'}
                                {log.isDuplicate ? ' • Duplicate' : ''}
                              </span>
                            </div>
                          </div>

                          <div className="detail-json-header">
                            <span>Raw JSON Payload</span>
                            <button
                              type="button"
                              className="btn-copy-json"
                              onClick={() => handleCopyJson(log)}
                            >
                              {copiedKey === log.rowKey ? (
                                <>
                                  <Check size={13} />
                                  <span>Copied</span>
                                </>
                              ) : (
                                <>
                                  <Copy size={13} />
                                  <span>Copy JSON</span>
                                </>
                              )}
                            </button>
                          </div>

                          <pre className="detail-json-pre">
                            {JSON.stringify(log.raw, null, 2)}
                          </pre>
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="table-footer">
        <div className="table-footer-info">
          Showing <strong>{startIndex + 1}</strong>–<strong>{endIndex}</strong>{' '}
          of <strong>{filteredLogs.length}</strong> matching logs
          {filteredLogs.length !== totalLogs && (
            <span className="text-muted"> ({totalLogs} total)</span>
          )}
        </div>

        <div className="pagination-controls">
          <label className="page-size-label">
            <span>Rows:</span>
            <select
              className="page-size-select"
              value={pageSize}
              onChange={(e) => onPageSizeChange(Number(e.target.value))}
              aria-label="Rows per page"
            >
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
          </label>

          <div className="page-buttons">
            <button
              type="button"
              className="btn-page"
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={safePage <= 1}
              aria-label="Previous page"
            >
              <ChevronLeft size={15} />
              <span>Prev</span>
            </button>

            <span className="page-indicator">
              Page <strong>{safePage}</strong> of <strong>{totalPages}</strong>
            </span>

            <button
              type="button"
              className="btn-page"
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={safePage >= totalPages}
              aria-label="Next page"
            >
              <span>Next</span>
              <ChevronRight size={15} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
