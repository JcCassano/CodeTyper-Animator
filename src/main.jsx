import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { ThemeProvider } from './context/ThemeContext';
import { StudioProvider } from './context/StudioContext';
import 'prismjs/plugins/line-numbers/prism-line-numbers.css';
import './index.css';

const rootElement = document.getElementById('root');
if (rootElement) {
  createRoot(rootElement).render(
    <React.StrictMode>
      <ThemeProvider>
        <StudioProvider>
          <App />
        </StudioProvider>
      </ThemeProvider>
    </React.StrictMode>
  );
}
