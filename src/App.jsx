import React from 'react';
import Header from './components/Header';
import ComposerPanel from './components/ComposerPanel';
import PlaybackPanel from './components/PlaybackPanel';
import PreviewStage from './components/PreviewStage';
import ExportBar from './components/ExportBar';

const App = () => {
  return (
    <div className="app-shell">
      <div className="app-backdrop" aria-hidden="true" />
      <div className="app-content">
        <Header />
        <main className="studio-grid">
          <aside className="studio-left" aria-label="Composer panel">
            <ComposerPanel />
            <PlaybackPanel />
          </aside>
          <section className="studio-right" aria-label="Preview and export">
            <PreviewStage />
            <ExportBar />
          </section>
        </main>
        <footer className="footer">
          <span>Keystage Studio by JcCassano</span>
          <span>Crafted for animated code stories.</span>
        </footer>
      </div>
    </div>
  );
};

export default App;
