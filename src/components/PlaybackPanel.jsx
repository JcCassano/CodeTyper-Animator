import React from 'react';
import { useStudio } from '../context/StudioContext';

const PlaybackPanel = () => {
  const {
    animateCode,
    stopPlayback,
    animationSpeed,
    handleSpeedChange,
    isPlaying,
    code,
    input,
  } = useStudio();

  const totalChars = Math.max(1, input.length);
  const progress = Math.min(100, Math.round((code.length / totalChars) * 100));

  return (
    <section className="panel playback">
      <div className="panel-header">
        <div>
          <h2>Playback</h2>
          <p>Fire the animation and watch it build.</p>
        </div>
        <div className="badge">{progress}%</div>
      </div>
      <div className="playback-controls">
        <button type="button" className="primary" onClick={animateCode}>
          {isPlaying ? 'Restart' : 'Play'}
        </button>
        <button type="button" className="secondary" onClick={stopPlayback} disabled={!isPlaying}>
          Stop
        </button>
      </div>
      <div className="slider">
        <div className="slider-labels">
          <span>Speed</span>
          <span>{animationSpeed} bpm</span>
        </div>
        <input
          type="range"
          min="10"
          max="500"
          value={animationSpeed}
          onChange={handleSpeedChange}
        />
      </div>
    </section>
  );
};

export default PlaybackPanel;
