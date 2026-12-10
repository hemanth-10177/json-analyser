import { useRef, useState } from 'react';
import {
  Download,
  FileJson,
  Loader2,
  Play,
  UploadCloud,
} from 'lucide-react';
import { SAMPLE_LOGS } from '../data/sampleLogs.js';
import { formatFileSize } from '../utils/logParser.js';

export default function FileUpload({
  compact,
  isLoading,
  fileMeta,
  recordCount,
  onStartLoading,
  onFileLoaded,
  onFileError,
  onLoadSample,
}) {
  const inputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  const processFile = (file) => {
    if (!file) return;

    const isJsonExtension = file.name.toLowerCase().endsWith('.json');
    const isJsonMime =
      file.type === 'application/json' || file.type === 'text/json';

    if (!isJsonExtension && !isJsonMime) {
      onFileError(
        `Unsupported file "${file.name}". Please upload a valid .json log file.`
      );
      return;
    }

    onStartLoading();

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result;
      if (typeof content !== 'string') {
        onFileError('Unable to read the uploaded file contents.');
        return;
      }
      onFileLoaded(content, {
        name: file.name,
        size: file.size,
        source: 'upload',
      });
    };
    reader.onerror = () => {
      onFileError('Failed to read the selected file. Please try again.');
    };
    reader.readAsText(file);
  };

  const handleInputChange = (event) => {
    const file = event.target.files?.[0];
    processFile(file);
    event.target.value = '';
  };

  const handleDragOver = (event) => {
    event.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (event) => {
    event.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    processFile(file);
  };

  const handleDownloadSample = () => {
    const blob = new Blob([JSON.stringify(SAMPLE_LOGS, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'sample-enterprise-logs.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <section
      className={`upload-zone ${compact ? 'upload-zone--compact' : ''} ${
        isDragging ? 'upload-zone--dragging' : ''
      }`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      aria-label="JSON log ingestion panel"
    >
      <input
        ref={inputRef}
        type="file"
        accept=".json,application/json"
        className="sr-only"
        onChange={handleInputChange}
        aria-label="Choose JSON log file"
      />

      <div className="upload-content">
        <div className="upload-icon" aria-hidden="true">
          {isLoading ? (
            <Loader2 size={compact ? 20 : 24} className="spin-icon" />
          ) : fileMeta ? (
            <FileJson size={compact ? 20 : 24} />
          ) : (
            <UploadCloud size={compact ? 20 : 24} />
          )}
        </div>

        <div className="upload-text">
          <div className="upload-heading-row">
            <h2 className="upload-title">
              {isLoading
                ? 'Reading and validating JSON log file...'
                : fileMeta
                ? fileMeta.name
                : 'Drop JSON log file here, or browse'}
            </h2>
            {fileMeta && !isLoading && (
              <span className="upload-file-badge">
                {formatFileSize(fileMeta.size)} &bull; {recordCount} records
              </span>
            )}
          </div>

          <p className="upload-hint">
            {fileMeta
              ? 'Drop a new .json file anywhere in this zone to replace the current dataset.'
              : 'Accepts JSON arrays or { "logs": [...] } objects with timestamp, level, message, and optional source.'}
          </p>
        </div>
      </div>

      <div className="upload-actions">
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => inputRef.current?.click()}
          disabled={isLoading}
        >
          <UploadCloud size={15} />
          <span>{fileMeta ? 'Upload New JSON' : 'Choose JSON File'}</span>
        </button>

        <button
          type="button"
          className="btn btn-secondary"
          onClick={onLoadSample}
          disabled={isLoading}
        >
          <Play size={14} />
          <span>Load Sample Data</span>
        </button>

        <button
          type="button"
          className="btn btn-ghost"
          onClick={handleDownloadSample}
          title="Download sample-enterprise-logs.json"
        >
          <Download size={14} />
          <span>Sample .json</span>
        </button>
      </div>
    </section>
  );
}
