/* Kfz-Visualisierungen - Klickbare Bauteil-Hotspots mit Tastaturbedienung */
(function () {
  const KfzViz = (window.KfzViz = window.KfzViz || {});

  KfzViz.initHotspots = function initHotspots(opts) {
    const cfg = opts || {};
    const root = cfg.root || document;
    const titleEl = cfg.infoTitleEl;
    const bodyEl = cfg.infoBodyEl;
    const announcerEl = cfg.announcerEl;
    const parts = cfg.parts || {};
    const getLiveDetail = typeof cfg.getLiveDetail === 'function' ? cfg.getLiveDetail : null;
    const defaultTitle = cfg.defaultTitle || 'Bauteil auswählen';
    const defaultBody = cfg.defaultBody || 'Klicke oder tippe auf ein Bauteil im Schnittbild.';

    let selectedId = null;
    let lastTitle = '';
    let lastBody = '';

    function isInteractive(el) {
      if (!el) return false;
      if (el.getAttribute('aria-hidden') === 'true') return false;
      if (el.getAttribute('visibility') === 'hidden') return false;
      if (el.getAttribute('pointer-events') === 'none') return false;
      return true;
    }

    function setIfChanged(el, text) {
      if (!el) return;
      if (el.textContent !== text) el.textContent = text;
    }

    function renderInfo(announce) {
      let title = defaultTitle;
      let body = defaultBody;
      if (selectedId && parts[selectedId]) {
        const p = parts[selectedId];
        title = p.title || selectedId;
        const base = p.desc || p.text || '';
        const live = getLiveDetail ? getLiveDetail(selectedId) : '';
        body = live ? (base ? base + ' | ' + live : live) : base;
      }
      if (title !== lastTitle || body !== lastBody) {
        lastTitle = title;
        lastBody = body;
        setIfChanged(titleEl, title);
        setIfChanged(bodyEl, body);
        if (announce && announcerEl) {
          setIfChanged(announcerEl, title + ': ' + body);
        }
      }
    }

    function updateSelectionClasses() {
      root.querySelectorAll('[data-part]').forEach(function (el) {
        el.classList.toggle('is-selected', el.getAttribute('data-part') === selectedId);
      });
    }

    function selectPart(id, announce) {
      if (!id || !parts[id]) return;
      selectedId = id;
      updateSelectionClasses();
      renderInfo(announce !== false);
      if (typeof cfg.onSelect === 'function') cfg.onSelect(id);
    }

    function clear() {
      selectedId = null;
      updateSelectionClasses();
      renderInfo(false);
    }

    root.querySelectorAll('[data-part]').forEach(function (el) {
      el.addEventListener('click', function (e) {
        if (!isInteractive(el)) return;
        e.stopPropagation();
        selectPart(el.getAttribute('data-part'), true);
      });
      el.addEventListener('keydown', function (e) {
        if (!isInteractive(el)) return;
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectPart(el.getAttribute('data-part'), true);
        }
      });
    });

    renderInfo(false);

    return {
      selectPart: selectPart,
      refresh: function () {
        renderInfo(false);
      },
      clear: clear,
      getSelected: function () {
        return selectedId;
      },
    };
  };
})();
