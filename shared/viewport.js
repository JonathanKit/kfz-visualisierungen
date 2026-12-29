/* Kfz-Visualisierungen - Pan, Zoom, 2-Finger-Pinch, Fokus-Views und Vollbild */
(function () {
  const KfzViz = (window.KfzViz = window.KfzViz || {});

  KfzViz.createViewport = function createViewport(opts) {
    const cfg = opts || {};
    const svg = cfg.svg;
    const viewportGroup = cfg.viewportGroup;
    const stage = cfg.stage;
    const fullscreenTarget = cfg.fullscreenTarget || stage;
    const vbW = (cfg.viewBox && cfg.viewBox.w) || 980;
    const vbH = (cfg.viewBox && cfg.viewBox.h) || 640;
    const minScale = cfg.minScale || 0.75;
    const maxScale = cfg.maxScale || 3.5;
    const focusButtons = Array.from(cfg.focusButtons || []);
    const focusMap = cfg.focusMap || {};

    const state = {
      scale: 1,
      tx: 0,
      ty: 0,
      targetScale: 1,
      targetTx: 0,
      targetTy: 0,
      activeFocus: 'all',
    };

    let rafId = null;
    let pinchState = null;
    let dragState = null;
    const pointers = new Map();
    let suppressedClick = false;
    let pseudoFs = false;

    function clamp(v, lo, hi) {
      return Math.max(lo, Math.min(hi, v));
    }

    function clampPan(scale, tx, ty) {
      const marginX = Math.max(120, vbW * 0.28);
      const marginY = Math.max(90, vbH * 0.28);
      const minTx = vbW - vbW * scale - marginX;
      const maxTx = marginX;
      const minTy = vbH - vbH * scale - marginY;
      const maxTy = marginY;
      if (minTx > maxTx) {
        const cx = (vbW - vbW * scale) / 2;
        return {
          tx: clamp(tx, cx - marginX, cx + marginX),
          ty: clamp(ty, Math.min(minTy, maxTy), Math.max(minTy, maxTy)),
        };
      }
      return {
        tx: clamp(tx, minTx, maxTx),
        ty: clamp(ty, minTy, maxTy),
      };
    }

    function clientToSvg(clientX, clientY) {
      if (!svg || !svg.createSVGPoint || !svg.getScreenCTM) {
        const rect = svg ? svg.getBoundingClientRect() : { left: 0, top: 0, width: vbW, height: vbH };
        return {
          x: ((clientX - rect.left) / (rect.width || 1)) * vbW,
          y: ((clientY - rect.top) / (rect.height || 1)) * vbH,
        };
      }
      const ctm = svg.getScreenCTM();
      if (!ctm) return { x: vbW / 2, y: vbH / 2 };
      const pt = svg.createSVGPoint();
      pt.x = clientX;
      pt.y = clientY;
      const inv = pt.matrixTransform(ctm.inverse());
      return { x: inv.x, y: inv.y };
    }

    function isFullscreen() {
      return Boolean(document.fullscreenElement === fullscreenTarget || pseudoFs);
    }

    function updateReadout() {
      if (cfg.zoomReadout) {
        cfg.zoomReadout.textContent = Math.round(state.scale * 100) + '%';
      }
      if (stage) {
        stage.classList.toggle('is-zoomed', state.scale > 1.02);
      }
    }

    function updateFocusButtons(activeId) {
      focusButtons.forEach(function (btn) {
        const id = btn.getAttribute('data-focus');
        const active = id === activeId;
        btn.classList.toggle('is-active', active);
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
    }

    function applyTransform() {
      if (viewportGroup) {
        viewportGroup.setAttribute(
          'transform',
          'translate(' + state.tx.toFixed(2) + ' ' + state.ty.toFixed(2) + ') scale(' + state.scale.toFixed(4) + ')'
        );
      }
      updateReadout();
      if (typeof cfg.onViewChange === 'function') cfg.onViewChange({ scale: state.scale, tx: state.tx, ty: state.ty, activeFocus: state.activeFocus });
    }

    function cancelAnimation() {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    function setImmediate(scale, tx, ty, focusId) {
      cancelAnimation();
      const s = clamp(scale, minScale, maxScale);
      const p = clampPan(s, tx, ty);
      state.scale = state.targetScale = s;
      state.tx = state.targetTx = p.tx;
      state.ty = state.targetTy = p.ty;
      if (focusId !== undefined) {
        state.activeFocus = focusId;
        updateFocusButtons(focusId);
      }
      applyTransform();
    }

    function animateTo(scale, tx, ty, focusId) {
      cancelAnimation();
      const s = clamp(scale, minScale, maxScale);
      const p = clampPan(s, tx, ty);
      state.targetScale = s;
      state.targetTx = p.tx;
      state.targetTy = p.ty;
      if (focusId !== undefined) {
        state.activeFocus = focusId;
        updateFocusButtons(focusId);
      }

      const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduce) {
        state.scale = s;
        state.tx = p.tx;
        state.ty = p.ty;
        applyTransform();
        return;
      }

      function step() {
        const k = 0.24;
        state.scale += (state.targetScale - state.scale) * k;
        state.tx += (state.targetTx - state.tx) * k;
        state.ty += (state.targetTy - state.ty) * k;
        const done =
          Math.abs(state.targetScale - state.scale) < 0.002 &&
          Math.abs(state.targetTx - state.tx) < 0.4 &&
          Math.abs(state.targetTy - state.ty) < 0.4;
        if (done) {
          state.scale = state.targetScale;
          state.tx = state.targetTx;
          state.ty = state.targetTy;
          applyTransform();
          rafId = null;
          return;
        }
        applyTransform();
        rafId = window.requestAnimationFrame(step);
      }
      rafId = window.requestAnimationFrame(step);
    }

    function zoomAround(point, nextScale, focusId) {
      const s0 = state.targetScale;
      const s1 = clamp(nextScale, minScale, maxScale);
      const worldX = (point.x - state.targetTx) / s0;
      const worldY = (point.y - state.targetTy) / s0;
      const tx = point.x - worldX * s1;
      const ty = point.y - worldY * s1;
      animateTo(s1, tx, ty, focusId);
    }

    function zoomToBox(box, focusId) {
      if (!box) return;
      const s = clamp(box.scale || Math.min(vbW / (box.w || vbW), vbH / (box.h || vbH)), minScale, maxScale);
      const cx = box.cx !== undefined ? box.cx : (box.x || 0) + (box.w || vbW) / 2;
      const cy = box.cy !== undefined ? box.cy : (box.y || 0) + (box.h || vbH) / 2;
      const tx = vbW / 2 - cx * s;
      const ty = vbH / 2 - cy * s;
      animateTo(s, tx, ty, focusId);
    }

    function reset() {
      animateTo(1, 0, 0, 'all');
    }

    function zoomIn() {
      zoomAround({ x: vbW / 2, y: vbH / 2 }, state.targetScale * 1.25, '');
    }

    function zoomOut() {
      zoomAround({ x: vbW / 2, y: vbH / 2 }, state.targetScale / 1.25, '');
    }

    function setFullscreenBtn() {
      if (!cfg.fullscreenBtn) return;
      const active = isFullscreen();
      cfg.fullscreenBtn.textContent = active ? 'Vollbild beenden' : 'Vollbild';
      cfg.fullscreenBtn.setAttribute('aria-pressed', active ? 'true' : 'false');
    }

    function toggleFullscreen() {
      if (!fullscreenTarget) return;
      if (document.fullscreenElement === fullscreenTarget) {
        if (document.exitFullscreen) document.exitFullscreen().catch(function () {});
        return;
      }
      if (pseudoFs) {
        pseudoFs = false;
        fullscreenTarget.classList.remove('is-pseudo-fullscreen');
        setFullscreenBtn();
        return;
      }
      if (fullscreenTarget.requestFullscreen) {
        fullscreenTarget.requestFullscreen().catch(function () {
          pseudoFs = true;
          fullscreenTarget.classList.add('is-pseudo-fullscreen');
          setFullscreenBtn();
        });
      } else {
        pseudoFs = true;
        fullscreenTarget.classList.add('is-pseudo-fullscreen');
        setFullscreenBtn();
      }
    }

    function onPointerDown(e) {
      if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;
      cancelAnimation();
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.size === 1) {
        const pt = clientToSvg(e.clientX, e.clientY);
        dragState = {
          id: e.pointerId,
          startClientX: e.clientX,
          startClientY: e.clientY,
          startSvgX: pt.x,
          startSvgY: pt.y,
          startTx: state.tx,
          startTy: state.ty,
          moved: false,
        };
        pinchState = null;
      } else if (pointers.size === 2) {
        const arr = Array.from(pointers.values());
        const dist = Math.hypot(arr[1].x - arr[0].x, arr[1].y - arr[0].y) || 1;
        const midClient = { x: (arr[0].x + arr[1].x) / 2, y: (arr[0].y + arr[1].y) / 2 };
        const midSvg = clientToSvg(midClient.x, midClient.y);
        pinchState = {
          startDist: dist,
          startScale: state.scale,
          worldX: (midSvg.x - state.tx) / state.scale,
          worldY: (midSvg.y - state.ty) / state.scale,
        };
        dragState = null;
        suppressedClick = true;
        if (stage) stage.classList.add('is-panning');
      }
    }

    function onPointerMove(e) {
      if (!pointers.has(e.pointerId)) return;
      if (e.pointerType === 'mouse' && e.buttons === 0) {
        onPointerEnd(e);
        return;
      }
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pinchState && pointers.size >= 2) {
        const arr = Array.from(pointers.values());
        const dist = Math.hypot(arr[1].x - arr[0].x, arr[1].y - arr[0].y) || 1;
        const midClient = { x: (arr[0].x + arr[1].x) / 2, y: (arr[0].y + arr[1].y) / 2 };
        const midSvg = clientToSvg(midClient.x, midClient.y);
        const s = clamp(pinchState.startScale * (dist / pinchState.startDist), minScale, maxScale);
        const tx = midSvg.x - pinchState.worldX * s;
        const ty = midSvg.y - pinchState.worldY * s;
        setImmediate(s, tx, ty, '');
        return;
      }
      if (!dragState || dragState.id !== e.pointerId) return;
      const dxPx = e.clientX - dragState.startClientX;
      const dyPx = e.clientY - dragState.startClientY;
      if (!dragState.moved && Math.hypot(dxPx, dyPx) > 5) {
        dragState.moved = true;
        suppressedClick = true;
        if (stage) {
          stage.classList.add('is-panning');
          if (stage.setPointerCapture) {
            try {
              stage.setPointerCapture(e.pointerId);
            } catch (_err) {
              // ignore
            }
          }
        }
      }
      if (dragState.moved) {
        const pt = clientToSvg(e.clientX, e.clientY);
        const tx = dragState.startTx + (pt.x - dragState.startSvgX);
        const ty = dragState.startTy + (pt.y - dragState.startSvgY);
        setImmediate(state.scale, tx, ty, '');
      }
    }

    function onPointerEnd(e) {
      pointers.delete(e.pointerId);
      if (pointers.size < 2) pinchState = null;
      if (pointers.size === 1) {
        const remaining = pointers.entries().next().value;
        const pt = clientToSvg(remaining[1].x, remaining[1].y);
        dragState = {
          id: remaining[0],
          startClientX: remaining[1].x,
          startClientY: remaining[1].y,
          startSvgX: pt.x,
          startSvgY: pt.y,
          startTx: state.tx,
          startTy: state.ty,
          moved: true,
        };
      } else {
        dragState = null;
        if (stage) stage.classList.remove('is-panning');
      }
      if (suppressedClick) {
        window.setTimeout(function () {
          suppressedClick = false;
        }, 60);
      }
    }

    function onWheel(e) {
      if (!e.ctrlKey && !e.metaKey && !isFullscreen()) return;
      e.preventDefault();
      cancelAnimation();
      const pt = clientToSvg(e.clientX, e.clientY);
      const factor = e.deltaY < 0 ? 1.14 : 1 / 1.14;
      const s = clamp(state.scale * factor, minScale, maxScale);
      const wx = (pt.x - state.tx) / state.scale;
      const wy = (pt.y - state.ty) / state.scale;
      setImmediate(s, pt.x - wx * s, pt.y - wy * s, '');
    }

    function onDblClick(e) {
      if (e.target && e.target.closest && e.target.closest('[data-part]')) return;
      reset();
    }

    function onClickCapture(e) {
      if (suppressedClick) {
        e.stopPropagation();
        e.preventDefault();
      }
    }

    function onKeyDown(e) {
      if (e.key === 'Escape' && pseudoFs) {
        pseudoFs = false;
        if (fullscreenTarget) fullscreenTarget.classList.remove('is-pseudo-fullscreen');
        setFullscreenBtn();
      }
    }

    function onFullscreenChange() {
      setFullscreenBtn();
    }

    if (stage) {
      stage.addEventListener('pointerdown', onPointerDown);
      stage.addEventListener('pointermove', onPointerMove);
      stage.addEventListener('pointerup', onPointerEnd);
      stage.addEventListener('pointercancel', onPointerEnd);
      stage.addEventListener('wheel', onWheel, { passive: false });
      stage.addEventListener('dblclick', onDblClick);
      stage.addEventListener('click', onClickCapture, true);
    }

    if (cfg.zoomInBtn) cfg.zoomInBtn.addEventListener('click', zoomIn);
    if (cfg.zoomOutBtn) cfg.zoomOutBtn.addEventListener('click', zoomOut);
    if (cfg.resetBtn) cfg.resetBtn.addEventListener('click', reset);
    if (cfg.fullscreenBtn) cfg.fullscreenBtn.addEventListener('click', toggleFullscreen);
    document.addEventListener('fullscreenchange', onFullscreenChange);
    document.addEventListener('keydown', onKeyDown);

    focusButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        const id = btn.getAttribute('data-focus');
        if (id === 'all') {
          reset();
          return;
        }
        const target = typeof cfg.resolveFocus === 'function' ? cfg.resolveFocus(id) : focusMap[id];
        if (target) zoomToBox(target, id);
      });
    });

    setFullscreenBtn();
    applyTransform();
    updateFocusButtons('all');

    return {
      zoomIn: zoomIn,
      zoomOut: zoomOut,
      reset: reset,
      zoomToBox: zoomToBox,
      setImmediate: setImmediate,
      getState: function () {
        return {
          scale: state.scale,
          tx: state.tx,
          ty: state.ty,
          activeFocus: state.activeFocus,
        };
      },
      isFullscreen: isFullscreen,
      clientToSvg: clientToSvg,
      cancelAnimation: cancelAnimation,
      destroy: function () {
        cancelAnimation();
        if (stage) {
          stage.removeEventListener('pointerdown', onPointerDown);
          stage.removeEventListener('pointermove', onPointerMove);
          stage.removeEventListener('pointerup', onPointerEnd);
          stage.removeEventListener('pointercancel', onPointerEnd);
          stage.removeEventListener('wheel', onWheel);
          stage.removeEventListener('dblclick', onDblClick);
          stage.removeEventListener('click', onClickCapture, true);
        }
        document.removeEventListener('fullscreenchange', onFullscreenChange);
        document.removeEventListener('keydown', onKeyDown);
      },
    };
  };
})();
