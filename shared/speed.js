/* Kfz-Visualisierungen - Gemeinsame Geschwindigkeitssteuerung (3 Stufen) */
(function () {
  const KfzViz = (window.KfzViz = window.KfzViz || {});

  const SPEED_MODES = [
    { id: 'medium', label: 'Mittel', factor: 0.5, cssMult: 2 },
    { id: 'slow', label: 'Sehr langsam', factor: 0.15, cssMult: 5 },
    { id: 'fast', label: 'Schnell', factor: 1.0, cssMult: 1 },
  ];

  KfzViz.SPEED_MODES = SPEED_MODES;

  KfzViz.initSpeed = function initSpeed(opts) {
    const cfg = opts || {};
    const button = cfg.button || document.getElementById('btnSpeed');
    const target = cfg.target || document.documentElement;
    const prefix = typeof cfg.prefix === 'string' ? cfg.prefix : 'Tempo: ';
    const modes = SPEED_MODES;

    let index = 0;

    function resolveIndex(idOrIndex) {
      if (typeof idOrIndex === 'number' && idOrIndex >= 0 && idOrIndex < modes.length) {
        return idOrIndex;
      }
      const found = modes.findIndex(function (m) {
        return m.id === idOrIndex;
      });
      return found >= 0 ? found : 0;
    }

    function apply(nextIndex, notify) {
      index = resolveIndex(nextIndex);
      const mode = modes[index];
      const nextMode = modes[(index + 1) % modes.length];

      if (target && target.style) {
        target.style.setProperty('--anim-mult', String(mode.cssMult));
        target.setAttribute('data-speed', mode.id);
      }

      if (button) {
        button.textContent = prefix + mode.label;
        button.setAttribute('data-speed', mode.id);
        button.setAttribute(
          'aria-label',
          'Geschwindigkeit: ' + mode.label + '. Klicken für ' + nextMode.label + '.'
        );
        button.setAttribute('title', 'Nächste Stufe: ' + nextMode.label);
        button.classList.toggle('is-slow', mode.id === 'slow');
        button.classList.toggle('is-fast', mode.id === 'fast');
      }

      if (notify && typeof cfg.onChange === 'function') {
        cfg.onChange({
          id: mode.id,
          label: mode.label,
          factor: mode.factor,
          cssMult: mode.cssMult,
        });
      }
    }

    function cycle() {
      apply((index + 1) % modes.length, true);
      return getState();
    }

    function setMode(idOrIndex) {
      apply(idOrIndex, true);
      return getState();
    }

    function reset() {
      apply(resolveIndex(cfg.defaultMode || 'medium'), true);
      return getState();
    }

    function getState() {
      const mode = modes[index];
      return {
        id: mode.id,
        label: mode.label,
        factor: mode.factor,
        cssMult: mode.cssMult,
      };
    }

    function getFactor() {
      return modes[index].factor;
    }

    if (button) {
      button.addEventListener('click', function () {
        cycle();
      });
    }

    apply(resolveIndex(cfg.defaultMode || 'medium'), false);

    return {
      getFactor: getFactor,
      getState: getState,
      cycle: cycle,
      setMode: setMode,
      reset: reset,
    };
  };
})();
