import React from 'react';
import { useStudio, RECORDING } from '../context/StudioContext';

const ExportBar = () => {
  const {
    recordOnPlay,
    setRecordOnPlay,
    recordFormat,
    setRecordFormat,
    recordingStatus,
    recordingError,
    capturedFrameCount,
    buildRecording,
    resetRecordingState,
  } = useStudio();

  const statusMessage = {
    [RECORDING.capturing]: 'Recording animation…',
    [RECORDING.captured]: 'Recording complete. Generate the video when ready.',
    [RECORDING.processing]: 'Rendering video…',
    [RECORDING.ready]: 'Video generated.',
    [RECORDING.error]: 'Recording failed',
  }[recordingStatus];

  const canGenerate = recordOnPlay && recordingStatus === RECORDING.captured && capturedFrameCount > 0;
  const isProcessing = recordingStatus === RECORDING.processing;

  const handleDownload = async () => {
    const result = await buildRecording();
    if (!result) {
      return;
    }
    const url = URL.createObjectURL(result.blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = result.filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    resetRecordingState();
  };

  return (
    <section className="panel export">
      <div className="panel-header">
        <div>
          <h2>Export</h2>
          <p>Capture the typing and deliver a video.</p>
        </div>
        <div className="badge">Frames {capturedFrameCount}</div>
      </div>
      <div className="export-controls">
        <label className="toggle">
          <input
            type="checkbox"
            checked={recordOnPlay}
            onChange={(event) => setRecordOnPlay(event.target.checked)}
          />
          <span>Record on play</span>
        </label>

        <label className="select-field" htmlFor="format-select">
          <span>Format</span>
          <select
            id="format-select"
            value={recordFormat}
            onChange={(event) => setRecordFormat(event.target.value)}
            disabled={!recordOnPlay || isProcessing}
          >
            <option value="mp4">MP4</option>
            <option value="mov">MOV</option>
          </select>
        </label>

        <button
          type="button"
          className="primary"
          onClick={handleDownload}
          disabled={!canGenerate || isProcessing}
        >
          {isProcessing ? 'Generating…' : 'Generate & Download'}
        </button>
      </div>
      <div className="export-status">
        {statusMessage && (
          <span className="status-pill">{statusMessage}</span>
        )}
        {recordingError && <span className="status-pill error">{recordingError}</span>}
      </div>
    </section>
  );
};

export default ExportBar;
