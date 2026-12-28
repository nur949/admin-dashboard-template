/**
 * ApexStore - Theme Management Engine
 * Supports: Light, Dark, and System (Auto OS preference)
 */

(function () {
  'use strict';

  const STORAGE_KEY = 'apex_theme_mode';
  const THEMES = {
    LIGHT: 'light',
    DARK: 'dark',
    SYSTEM: 'system'
  };

  const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

  // Get current saved theme or default to system
  function getSavedTheme() {
    return localStorage.getItem(STORAGE_KEY) || THEMES.SYSTEM;
  }

  // Determine actual effective theme (light or dark)
  function resolveEffectiveTheme(mode) {
    if (mode === THEMES.SYSTEM) {
      return mediaQuery.matches ? THEMES.DARK : THEMES.LIGHT;
    }
    return mode;
  }

  // Apply theme to document
  function applyTheme(mode) {
    const effectiveTheme = resolveEffectiveTheme(mode);
    const html = document.documentElement;

    html.setAttribute('data-theme', effectiveTheme);
    html.setAttribute('data-theme-mode', mode);

    // Update active state in UI dropdown
    updateThemeUI(mode, effectiveTheme);

    // Dispatch event for other components (like Chart.js) to re-render
    window.dispatchEvent(new CustomEvent('apexThemeChanged', {
      detail: { mode, effectiveTheme }
    }));
  }

  // Update Theme icons & checkmarks in the DOM
  function updateThemeUI(mode, effectiveTheme) {
    // Update theme toggle button icon
    const themeIconContainers = document.querySelectorAll('.theme-toggle-icon');
    themeIconContainers.forEach(container => {
      let iconName = 'sun';
      if (mode === THEMES.SYSTEM) {
        iconName = 'laptop';
      } else if (effectiveTheme === THEMES.DARK) {
        iconName = 'moon';
      }
      container.setAttribute('data-lucide', iconName);
    });

    // Update checkmark in dropdown
    document.querySelectorAll('[data-theme-value]').forEach(item => {
      const val = item.getAttribute('data-theme-value');
      if (val === mode) {
        item.classList.add('active');
      } else {
        item.classList.remove('active');
      }
    });

    // Re-render Lucide icons if available
    if (window.lucide) {
      window.lucide.createIcons();
    }
  }

  // Set new theme and save to localStorage
  window.setThemeMode = function (newMode) {
    if (!Object.values(THEMES).includes(newMode)) return;
    localStorage.setItem(STORAGE_KEY, newMode);
    applyTheme(newMode);
  };

  // Listen to OS preference changes in real-time
  mediaQuery.addEventListener('change', () => {
    const currentMode = getSavedTheme();
    if (currentMode === THEMES.SYSTEM) {
      applyTheme(THEMES.SYSTEM);
    }
  });

  // Initialize theme on DOM ready
  document.addEventListener('DOMContentLoaded', () => {
    const initialMode = getSavedTheme();
    applyTheme(initialMode);

    // Bind click events on theme options
    document.querySelectorAll('[data-theme-value]').forEach(item => {
      item.addEventListener('click', (e) => {
        e.preventDefault();
        const selectedMode = item.getAttribute('data-theme-value');
        window.setThemeMode(selectedMode);

        // Close dropdown
        const dropdown = item.closest('.dropdown');
        if (dropdown) dropdown.classList.remove('open');
      });
    });
  });

  // Apply immediately before DOM render to prevent flash of wrong theme
  applyTheme(getSavedTheme());
})();
