import React from 'react';
import { useStudio } from '../context/StudioContext';

const ComposerPanel = () => {
  const {
    input,
    handleInputChange,
    handleKeyDown,
    textareaRef,
    inputVisible,
    loadSample,
    clearInput,
    isPlaying,
  } = useStudio();

  if (!inputVisible) {
    return null;
  }

  return (
    <section className="panel composer">
      <div className="panel-header">
        <div>
          <h2>Code Dock</h2>
          <p>Drop your snippet and tune the pacing.</p>
        </div>
        <div className="panel-actions">
          <button type="button" className="ghost" onClick={loadSample} disabled={isPlaying}>
            Load Sample
          </button>
          <button type="button" className="ghost" onClick={clearInput} disabled={isPlaying}>
            Clear
          </button>
        </div>
      </div>
      <textarea
        ref={textareaRef}
        value={input}
        onChange={handleInputChange}
        onKeyDown={handleKeyDown}
        placeholder="Paste or write your code here."
        className="composer-input"
      />
    </section>
  );
};

export default ComposerPanel;
