/* Kfz-Visualisierungen - Theme-Umschalter und Abfrage-Modus */
(function () {
  const KfzViz = (window.KfzViz = window.KfzViz || {});

  KfzViz.STORAGE_THEME_KEY = 'kfz-viz-theme';

  KfzViz.initTheme = function initTheme(opts) {
    const cfg = opts || {};
    const button = cfg.button || document.getElementById('themeToggle');
    const storageKey = cfg.storageKey || KfzViz.STORAGE_THEME_KEY;
    const root = document.documentElement;

    function apply(theme) {
      const isDark = theme === 'dark';
      if (isDark) {
        root.setAttribute('data-theme', 'dark');
      } else {
        root.removeAttribute('data-theme');
      }
      if (button) {
        button.textContent = isDark ? 'Hellmodus' : 'Dunkelmodus';
        button.setAttribute('aria-label', isDark ? 'In den Hellmodus wechseln' : 'In den Dunkelmodus wechseln');
      }
      if (typeof cfg.onChange === 'function') cfg.onChange(isDark ? 'dark' : 'light');
    }

    let saved = 'light';
    try {
      saved = window.localStorage.getItem(storageKey) || 'light';
    } catch (_err) {
      saved = 'light';
    }
    apply(saved);

    if (button) {
      button.addEventListener('click', function () {
        const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        apply(next);
        try {
          window.localStorage.setItem(storageKey, next);
        } catch (_err) {
          // Speicher unter file:// ggf. eingeschraenkt
        }
      });
    }

    return {
      get: function () {
        return root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      },
      set: apply,
    };
  };

  KfzViz.initQuizMode = function initQuizMode(opts) {
    const cfg = opts || {};
    const button = cfg.button;
    const target = cfg.target || document.documentElement;
    const cls = cfg.className || 'hide-labels';
    const labelOff = cfg.labelOff || 'Abfrage-Modus';
    const labelOn = cfg.labelOn || 'Beschriftung zeigen';

    function setHidden(hidden) {
      target.classList.toggle(cls, Boolean(hidden));
      if (button) {
        button.textContent = hidden ? labelOn : labelOff;
        button.setAttribute('aria-pressed', hidden ? 'true' : 'false');
        button.classList.toggle('is-active', Boolean(hidden));
      }
      if (typeof cfg.onToggle === 'function') cfg.onToggle(Boolean(hidden));
    }

    if (button) {
      button.addEventListener('click', function () {
        setHidden(!target.classList.contains(cls));
      });
    }

    setHidden(false);

    return {
      isHidden: function () {
        return target.classList.contains(cls);
      },
      setHidden: setHidden,
      reset: function () {
        setHidden(false);
      },
    };
  };
})();
