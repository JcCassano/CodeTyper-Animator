import React from 'react';
import { useTheme } from '../context/ThemeContext';
import { themeOrder, themes } from '../theme';
import { useStudio } from '../context/StudioContext';
import { languageOptions } from '../data/samples';

const Header = () => {
  const { themeKey, setThemeKey } = useTheme();
  const { language, setLanguage } = useStudio();

  return (
    <header className="topbar">
      <div className="brand">
        <p className="eyebrow">Typing Animation Studio</p>
        <h1>Keystage</h1>
        <p className="byline">Built by JcCassano</p>
      </div>
      <div className="topbar-controls">
        <label className="select-field" htmlFor="theme-select">
          <span>Theme</span>
          <select
            id="theme-select"
            value={themeKey}
            onChange={(event) => setThemeKey(event.target.value)}
          >
            {themeOrder.map((key) => (
              <option key={key} value={key}>
                {themes[key]?.name || key}
              </option>
            ))}
          </select>
        </label>
        <label className="select-field" htmlFor="language-select">
          <span>Syntax</span>
          <select
            id="language-select"
            value={language}
            onChange={(event) => setLanguage(event.target.value)}
          >
            {languageOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>
    </header>
  );
};

export default Header;
