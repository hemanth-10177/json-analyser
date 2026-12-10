import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  computeLogCounts,
  computeSourceCounts,
  filterLogs,
  formatFileSize,
  formatTimestampDisplay,
  normalizeLogLevel,
  parseLogJson,
} from '../src/utils/logParser.js';
import { SAMPLE_LOGS } from '../src/data/sampleLogs.js';

describe('logParser enterprise utility', () => {
  it('parses a valid JSON array of logs including optional source', () => {
    const result = parseLogJson(JSON.stringify(SAMPLE_LOGS));
    assert.equal(result.error, null);
    assert.equal(result.warning, null);
    assert.equal(result.logs.length, SAMPLE_LOGS.length);
    assert.equal(result.logs[0].level, 'INFO');
    assert.equal(result.logs[0].source, 'api-gateway');
  });

  it('supports wrapper object with a logs array', () => {
    const payload = JSON.stringify({
      logs: [
        { timestamp: '2026-12-06T10:00:00Z', level: 'ERROR', message: 'Boom' },
      ],
    });
    const result = parseLogJson(payload);
    assert.equal(result.error, null);
    assert.equal(result.logs.length, 1);
    assert.equal(result.logs[0].level, 'ERROR');
    assert.equal(result.logs[0].source, null);
  });

  it('returns an error for invalid JSON syntax', () => {
    const result = parseLogJson('{ broken json');
    assert.equal(result.logs.length, 0);
    assert.match(result.error, /Invalid JSON syntax/i);
  });

  it('returns an error for empty input or unsupported structure', () => {
    assert.match(parseLogJson('   ').error, /empty/i);
    assert.match(
      parseLogJson(JSON.stringify({ hello: 'world' })).error,
      /Unsupported JSON structure/i
    );
  });

  it('normalizes missing fields, aliases, duplicates, and skips non-object entries', () => {
    const payload = JSON.stringify([
      { level: 'warn', message: 'Missing timestamp' },
      { level: 'warn', message: 'Missing timestamp' },
      { timestamp: 1765000000000 },
      'invalid-string-entry',
      null,
    ]);
    const result = parseLogJson(payload);
    assert.equal(result.error, null);
    assert.equal(result.logs.length, 3);
    assert.equal(result.logs[0].level, 'WARNING');
    assert.equal(result.logs[0].timestamp, 'N/A');
    assert.equal(result.logs[0].isDuplicate, false);
    assert.equal(result.logs[1].isDuplicate, true);
    assert.equal(result.stats.duplicateCount, 1);
    assert.equal(result.stats.skippedCount, 2);
    assert.equal(result.logs[2].level, 'UNKNOWN');
    assert.equal(result.logs[2].message, '(No message provided)');
    assert.ok(result.warning);
  });

  it('computes accurate summary and source counts', () => {
    const { logs } = parseLogJson(JSON.stringify(SAMPLE_LOGS));
    const counts = computeLogCounts(logs);
    assert.equal(counts.total, 12);
    assert.equal(counts.INFO, 4);
    assert.equal(counts.WARNING, 3);
    assert.equal(counts.ERROR, 3);
    assert.equal(counts.DEBUG, 2);

    const sources = computeSourceCounts(logs);
    assert.ok(sources.length > 0);
    assert.equal(
      sources.reduce((sum, s) => sum + s.count, 0),
      12
    );
  });

  it('filters logs by message, level, timestamp, and combined level pills', () => {
    const { logs } = parseLogJson(JSON.stringify(SAMPLE_LOGS));

    // Message search + ERROR level pill
    const byMsg = filterLogs(logs, 'JWT', 'ERROR', 'message', 'utc');
    assert.equal(byMsg.length, 1);
    assert.match(byMsg[0].message, /JWT signature expired/);

    // Timestamp search
    const byTime = filterLogs(logs, '09:13:44', 'ALL', 'timestamp', 'utc');
    assert.equal(byTime.length, 1);
    assert.equal(byTime[0].id, 'evt-1005');

    // Level search via text query
    const byLevelText = filterLogs(logs, 'debug', 'ALL', 'level', 'utc');
    assert.equal(byLevelText.length, 2);
  });

  it('formats file sizes and timestamps consistently', () => {
    assert.equal(formatFileSize(512), '512 B');
    assert.equal(formatFileSize(2048), '2.0 KB');
    assert.equal(formatFileSize(1048576), '1.00 MB');
    assert.equal(
      formatTimestampDisplay('2026-12-06T09:10:04.112Z', 'utc'),
      '2026-12-06 09:10:04 UTC'
    );
    assert.equal(
      formatTimestampDisplay('2026-12-06T09:10:04.112Z', 'raw'),
      '2026-12-06T09:10:04.112Z'
    );
    assert.equal(normalizeLogLevel('ERR'), 'ERROR');
  });
});
