import { useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import Sidebar from './components/Sidebar.jsx';
import Header from './components/Header.jsx';
import FileUpload from './components/FileUpload.jsx';
import StatusBanner from './components/StatusBanner.jsx';
import SummaryCards from './components/SummaryCards.jsx';
import FilterBar from './components/FilterBar.jsx';
import LogTable from './components/LogTable.jsx';
import LogAnalytics from './components/LogAnalytics.jsx';
import SettingsPanel from './components/SettingsPanel.jsx';
import { SAMPLE_LOGS } from './data/sampleLogs.js';
import {
  computeLogCounts,
  filterLogs,
  parseLogJson,
} from './utils/logParser.js';

const DEFAULT_SETTINGS = {
  timestampMode: 'utc',
  pageSize: 10,
  hideDuplicates: false,
  wrapMessages: true,
};

export default function App() {
  const [activeView, setActiveView] = useState('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const [rawLogs, setRawLogs] = useState([]);
  const [parseStats, setParseStats] = useState({
    skippedCount: 0,
    missingFieldRecords: 0,
    duplicateCount: 0,
  });
  const [fileMeta, setFileMeta] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [warning, setWarning] = useState(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [searchField, setSearchField] = useState('all');
  const [levelFilter, setLevelFilter] = useState('ALL');
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);

  const handleFileLoaded = (rawContent, meta) => {
    const result = parseLogJson(rawContent);
    setIsLoading(false);

    if (result.error) {
      setError(result.error);
      setWarning(null);
      return;
    }

    setRawLogs(result.logs);
    setParseStats(result.stats);
    setFileMeta(meta);
    setError(null);
    setWarning(result.warning);
    setSearchQuery('');
    setSearchField('all');
    setLevelFilter('ALL');
  };

  const handleFileError = (errorMessage) => {
    setIsLoading(false);
    setError(errorMessage);
    setWarning(null);
  };

  const handleLoadSample = () => {
    const sampleJson = JSON.stringify(SAMPLE_LOGS);
    const sampleBytes = new Blob([sampleJson]).size;
    const result = parseLogJson(sampleJson);

    setIsLoading(false);
    setRawLogs(result.logs);
    setParseStats(result.stats);
    setFileMeta({
      name: 'sample-enterprise-logs.json',
      size: sampleBytes,
      source: 'sample',
    });
    setError(null);
    setWarning(result.warning);
    setSearchQuery('');
    setSearchField('all');
    setLevelFilter('ALL');
  };

  const handleClearAll = () => {
    setRawLogs([]);
    setParseStats({
      skippedCount: 0,
      missingFieldRecords: 0,
      duplicateCount: 0,
    });
    setFileMeta(null);
    setIsLoading(false);
    setError(null);
    setWarning(null);
    setSearchQuery('');
    setSearchField('all');
    setLevelFilter('ALL');
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setSearchField('all');
    setLevelFilter('ALL');
  };

  const activeLogs = useMemo(() => {
    if (!settings.hideDuplicates) return rawLogs;
    return rawLogs.filter((log) => !log.isDuplicate);
  }, [rawLogs, settings.hideDuplicates]);

  const counts = useMemo(() => computeLogCounts(activeLogs), [activeLogs]);

  const hasSourceColumn = useMemo(
    () => activeLogs.some((log) => Boolean(log.source)),
    [activeLogs]
  );

  const filteredLogs = useMemo(
    () =>
      filterLogs(
        activeLogs,
        searchQuery,
        levelFilter,
        searchField,
        settings.timestampMode
      ),
    [activeLogs, searchQuery, levelFilter, searchField, settings.timestampMode]
  );

  const handleExportFiltered = () => {
    if (filteredLogs.length === 0) return;
    const exportPayload = filteredLogs.map((log) => log.raw);
    const blob = new Blob([JSON.stringify(exportPayload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'filtered-logs.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleSelectSummaryCard = (levelKey) => {
    setLevelFilter(levelKey);
    if (activeView === 'dashboard') {
      setActiveView('explorer');
    }
  };

  const updateSettings = (patch) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  };

  const hasLoadedSource = fileMeta !== null;
  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    levelFilter !== 'ALL' ||
    searchField !== 'all';

  return (
    <div className="enterprise-layout">
      <Sidebar
        activeView={activeView}
        onSelectView={setActiveView}
        fileMeta={fileMeta}
        totalLogs={activeLogs.length}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      <div className="enterprise-workspace">
        <Header
          activeView={activeView}
          fileMeta={fileMeta}
          hasLogs={hasLoadedSource}
          isLoading={isLoading}
          error={error}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onClearAll={handleClearAll}
          onOpenSidebar={() => setIsSidebarOpen(true)}
        />

        <main className="workspace-main">
          {activeView !== 'settings' && (
            <>
              <StatusBanner
                type="error"
                message={error}
                onDismiss={() => setError(null)}
              />

              <StatusBanner
                type="warning"
                message={warning}
                onDismiss={() => setWarning(null)}
              />
            </>
          )}

          {activeView === 'dashboard' && (
            <>
              <FileUpload
                compact={hasLoadedSource}
                isLoading={isLoading}
                fileMeta={fileMeta}
                recordCount={activeLogs.length}
                onStartLoading={() => setIsLoading(true)}
                onFileLoaded={handleFileLoaded}
                onFileError={handleFileError}
                onLoadSample={handleLoadSample}
              />

              <SummaryCards
                counts={counts}
                activeLevel={levelFilter}
                onSelectLevel={handleSelectSummaryCard}
              />

              <LogAnalytics
                logs={activeLogs}
                counts={counts}
                compact
                onLoadSample={handleLoadSample}
              />

              <div className="section-header-row">
                <div>
                  <h2 className="section-title">Recent &amp; Filtered Logs</h2>
                  <p className="section-subtitle">
                    Quick operational table view — open Log Explorer for full
                    multi-field search and exports
                  </p>
                </div>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setActiveView('explorer')}
                >
                  <span>Open Log Explorer</span>
                  <ArrowRight size={14} />
                </button>
              </div>

              <LogTable
                hasLoadedSource={hasLoadedSource}
                totalLogs={activeLogs.length}
                filteredLogs={filteredLogs}
                hasSourceColumn={hasSourceColumn}
                hasActiveFilters={hasActiveFilters}
                timestampMode={settings.timestampMode}
                wrapMessages={settings.wrapMessages}
                pageSize={settings.pageSize}
                onPageSizeChange={(size) => updateSettings({ pageSize: size })}
                onResetFilters={handleResetFilters}
                onLoadSample={handleLoadSample}
              />
            </>
          )}

          {activeView === 'explorer' && (
            <>
              <FileUpload
                compact={hasLoadedSource}
                isLoading={isLoading}
                fileMeta={fileMeta}
                recordCount={activeLogs.length}
                onStartLoading={() => setIsLoading(true)}
                onFileLoaded={handleFileLoaded}
                onFileError={handleFileError}
                onLoadSample={handleLoadSample}
              />

              <SummaryCards
                counts={counts}
                activeLevel={levelFilter}
                onSelectLevel={setLevelFilter}
              />

              <FilterBar
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                searchField={searchField}
                onSearchFieldChange={setSearchField}
                levelFilter={levelFilter}
                onLevelChange={setLevelFilter}
                counts={counts}
                filteredCount={filteredLogs.length}
                onResetFilters={handleResetFilters}
                onExportFiltered={handleExportFiltered}
              />

              <LogTable
                hasLoadedSource={hasLoadedSource}
                totalLogs={activeLogs.length}
                filteredLogs={filteredLogs}
                hasSourceColumn={hasSourceColumn}
                hasActiveFilters={hasActiveFilters}
                timestampMode={settings.timestampMode}
                wrapMessages={settings.wrapMessages}
                pageSize={settings.pageSize}
                onPageSizeChange={(size) => updateSettings({ pageSize: size })}
                onResetFilters={handleResetFilters}
                onLoadSample={handleLoadSample}
              />
            </>
          )}

          {activeView === 'analytics' && (
            <>
              <SummaryCards
                counts={counts}
                activeLevel={levelFilter}
                onSelectLevel={handleSelectSummaryCard}
              />

              <LogAnalytics
                logs={activeLogs}
                counts={counts}
                onLoadSample={handleLoadSample}
              />
            </>
          )}

          {activeView === 'settings' && (
            <SettingsPanel
              settings={settings}
              onUpdateSettings={updateSettings}
              onResetSettings={() => setSettings(DEFAULT_SETTINGS)}
              duplicateCount={parseStats.duplicateCount}
            />
          )}
        </main>
      </div>
    </div>
  );
}
