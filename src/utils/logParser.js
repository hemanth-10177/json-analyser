export const SUPPORTED_LEVELS = ['INFO', 'WARNING', 'ERROR', 'DEBUG'];

const LEVEL_ALIASES = {
  INFO: 'INFO',
  INFORMATION: 'INFO',
  WARN: 'WARNING',
  WARNING: 'WARNING',
  ERR: 'ERROR',
  ERROR: 'ERROR',
  FATAL: 'ERROR',
  CRITICAL: 'ERROR',
  DBG: 'DEBUG',
  DEBUG: 'DEBUG',
  TRACE: 'DEBUG',
};

/**
 * Formats byte sizes into human-readable units (B, KB, MB).
 */
export function formatFileSize(bytes) {
  if (typeof bytes !== 'number' || !Number.isFinite(bytes) || bytes < 0) {
    return '0 B';
  }
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

/**
 * Normalizes raw log severity strings into canonical dashboard levels.
 * Unknown or missing levels safely fall back to 'UNKNOWN'.
 */
export function normalizeLogLevel(rawLevel) {
  if (typeof rawLevel !== 'string') {
    return 'UNKNOWN';
  }
  const normalizedKey = rawLevel.trim().toUpperCase();
  return LEVEL_ALIASES[normalizedKey] || 'UNKNOWN';
}

/**
 * Normalizes a timestamp value into a clean canonical string.
 */
export function normalizeTimestamp(rawTimestamp) {
  if (typeof rawTimestamp === 'string' && rawTimestamp.trim() !== '') {
    return rawTimestamp.trim();
  }
  if (typeof rawTimestamp === 'number' && Number.isFinite(rawTimestamp)) {
    const asDate = new Date(rawTimestamp);
    if (!Number.isNaN(asDate.getTime())) {
      return asDate.toISOString();
    }
    return String(rawTimestamp);
  }
  return 'N/A';
}

/**
 * Formats a normalized timestamp according to user display preferences.
 * Falls back cleanly if the timestamp cannot be parsed as a Date.
 *
 * @param {string} rawTimestamp
 * @param {'utc'|'local'|'raw'} mode
 */
export function formatTimestampDisplay(rawTimestamp, mode = 'utc') {
  if (!rawTimestamp || rawTimestamp === 'N/A') {
    return 'N/A';
  }
  if (mode === 'raw') {
    return rawTimestamp;
  }

  const parsed = new Date(rawTimestamp);
  if (Number.isNaN(parsed.getTime())) {
    return rawTimestamp;
  }

  if (mode === 'local') {
    const pad = (n) => String(n).padStart(2, '0');
    return `${parsed.getFullYear()}-${pad(parsed.getMonth() + 1)}-${pad(
      parsed.getDate()
    )} ${pad(parsed.getHours())}:${pad(parsed.getMinutes())}:${pad(
      parsed.getSeconds()
    )}`;
  }

  // Default: consistent UTC format YYYY-MM-DD HH:mm:ss UTC
  const iso = parsed.toISOString();
  return `${iso.slice(0, 10)} ${iso.slice(11, 19)} UTC`;
}

/**
 * Normalizes a log message field into a safe readable string.
 */
export function normalizeMessage(rawMessage) {
  if (typeof rawMessage === 'string' && rawMessage.trim() !== '') {
    return rawMessage;
  }
  if (
    rawMessage !== null &&
    rawMessage !== undefined &&
    typeof rawMessage !== 'object'
  ) {
    return String(rawMessage);
  }
  if (typeof rawMessage === 'object' && rawMessage !== null) {
    return JSON.stringify(rawMessage);
  }
  return '(No message provided)';
}

/**
 * Extracts an optional source/service name if provided in the log entry.
 */
export function normalizeSource(entry) {
  const candidate =
    entry.source ?? entry.service ?? entry.component ?? entry.logger ?? null;
  if (typeof candidate === 'string' && candidate.trim() !== '') {
    return candidate.trim();
  }
  return null;
}

/**
 * Extracts a log array from supported JSON root structures
 * (either a top-level array or an object with a `.logs` array).
 */
function extractRawArray(parsed) {
  if (Array.isArray(parsed)) {
    return parsed;
  }
  if (parsed && typeof parsed === 'object' && Array.isArray(parsed.logs)) {
    return parsed.logs;
  }
  return null;
}

/**
 * Parses and normalizes raw JSON text into structured dashboard log items.
 * Detects malformed JSON, missing fields, skipped non-objects, and duplicate records.
 *
 * @param {string} jsonText
 * @returns {{ logs: Array, error: string|null, warning: string|null, stats: { skippedCount: number, missingFieldRecords: number, duplicateCount: number } }}
 */
export function parseLogJson(jsonText) {
  const emptyStats = {
    skippedCount: 0,
    missingFieldRecords: 0,
    duplicateCount: 0,
  };

  if (typeof jsonText !== 'string' || jsonText.trim() === '') {
    return {
      logs: [],
      error: 'The selected file is empty. Please upload a valid JSON log file.',
      warning: null,
      stats: emptyStats,
    };
  }

  let parsed;
  try {
    parsed = JSON.parse(jsonText);
  } catch (err) {
    return {
      logs: [],
      error: `Invalid JSON syntax: ${err.message}`,
      warning: null,
      stats: emptyStats,
    };
  }

  const rawEntries = extractRawArray(parsed);
  if (!rawEntries) {
    return {
      logs: [],
      error:
        'Unsupported JSON structure. Expected a JSON array of log objects or an object containing a "logs" array.',
      warning: null,
      stats: emptyStats,
    };
  }

  const logs = [];
  const seenSignatures = new Set();
  let skippedCount = 0;
  let missingFieldRecords = 0;
  let duplicateCount = 0;

  rawEntries.forEach((entry, index) => {
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
      skippedCount += 1;
      return;
    }

    const rawTimestamp =
      entry.timestamp ?? entry.time ?? entry.createdAt ?? entry.date;
    const rawLevel = entry.level ?? entry.severity ?? entry.type;
    const rawMessage = entry.message ?? entry.msg ?? entry.details;

    const timestamp = normalizeTimestamp(rawTimestamp);
    const level = normalizeLogLevel(rawLevel);
    const message = normalizeMessage(rawMessage);
    const source = normalizeSource(entry);

    const hasMissingField =
      timestamp === 'N/A' ||
      level === 'UNKNOWN' ||
      message === '(No message provided)';

    if (hasMissingField) {
      missingFieldRecords += 1;
    }

    const signature = `${timestamp}|${level}|${source ?? ''}|${message}`;
    const isDuplicate = seenSignatures.has(signature);
    if (isDuplicate) {
      duplicateCount += 1;
    } else {
      seenSignatures.add(signature);
    }

    logs.push({
      id: entry.id ?? `log-${index + 1}`,
      rowKey: `${entry.id ?? 'log'}-${index}`,
      timestamp,
      level,
      message,
      source,
      hasMissingField,
      isDuplicate,
      raw: entry,
    });
  });

  const warningParts = [];
  if (skippedCount > 0) {
    warningParts.push(
      `${skippedCount} invalid non-object ${
        skippedCount === 1 ? 'entry was' : 'entries were'
      } skipped`
    );
  }
  if (missingFieldRecords > 0) {
    warningParts.push(
      `${missingFieldRecords} ${
        missingFieldRecords === 1 ? 'record had' : 'records had'
      } missing or unrecognized fields and used default fallbacks`
    );
  }
  if (duplicateCount > 0) {
    warningParts.push(
      `${duplicateCount} duplicate log ${
        duplicateCount === 1 ? 'entry was' : 'entries were'
      } detected`
    );
  }

  return {
    logs,
    error: null,
    warning: warningParts.length > 0 ? `${warningParts.join('; ')}.` : null,
    stats: { skippedCount, missingFieldRecords, duplicateCount },
  };
}

/**
 * Computes summary counts across all normalized logs.
 */
export function computeLogCounts(logs) {
  return logs.reduce(
    (acc, log) => {
      acc.total += 1;
      if (log.level === 'INFO') acc.INFO += 1;
      else if (log.level === 'WARNING') acc.WARNING += 1;
      else if (log.level === 'ERROR') acc.ERROR += 1;
      else if (log.level === 'DEBUG') acc.DEBUG += 1;
      else acc.UNKNOWN += 1;
      return acc;
    },
    { total: 0, INFO: 0, WARNING: 0, ERROR: 0, DEBUG: 0, UNKNOWN: 0 }
  );
}

/**
 * Computes dynamic source distribution sorted descending by count.
 */
export function computeSourceCounts(logs) {
  const map = new Map();
  logs.forEach((log) => {
    if (log.source) {
      map.set(log.source, (map.get(log.source) ?? 0) + 1);
    }
  });
  return Array.from(map.entries())
    .map(([source, count]) => ({ source, count }))
    .sort((a, b) => b.count - a.count);
}

/**
 * Filters logs simultaneously by active level filter and keyword search query
 * across message, level, timestamp (raw and formatted), and optional source.
 */
export function filterLogs(
  logs,
  searchQuery,
  levelFilter,
  searchField = 'all',
  timestampMode = 'utc'
) {
  const normalizedQuery = searchQuery.trim().toLowerCase();

  return logs.filter((log) => {
    const matchesLevel = levelFilter === 'ALL' || log.level === levelFilter;
    if (!matchesLevel) return false;
    if (normalizedQuery === '') return true;

    const messageText = log.message.toLowerCase();
    const levelText = log.level.toLowerCase();
    const rawTimeText = log.timestamp.toLowerCase();
    const formattedTimeText = formatTimestampDisplay(
      log.timestamp,
      timestampMode
    ).toLowerCase();
    const sourceText = (log.source ?? '').toLowerCase();

    if (searchField === 'message') {
      return messageText.includes(normalizedQuery);
    }
    if (searchField === 'level') {
      return levelText.includes(normalizedQuery);
    }
    if (searchField === 'timestamp') {
      return (
        rawTimeText.includes(normalizedQuery) ||
        formattedTimeText.includes(normalizedQuery)
      );
    }

    return (
      messageText.includes(normalizedQuery) ||
      levelText.includes(normalizedQuery) ||
      rawTimeText.includes(normalizedQuery) ||
      formattedTimeText.includes(normalizedQuery) ||
      sourceText.includes(normalizedQuery)
    );
  });
}
