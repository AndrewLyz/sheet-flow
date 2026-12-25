/**
 * SheetFlow — 視圖層：水滴透鏡 Canvas 渲染、圓餅圖 SVG、Bottom Sheet 拖曳與左滑手勢
 */

import { computeDragTargetIndex } from '../domain.js';
import {
  computeSheetDismissState,
  prefersReducedMotion,
  shouldPreventSheetPullTouchMove,
  triggerHaptic,
} from '../gestures-and-motion.js';
import { computeSwipeRevealState } from '../tags-and-templates.js';

export function findVerticalScrollTop(target, rootEl) {
  let node = target;
  while (node && node !== rootEl) {
    if (
      typeof node.scrollHeight === 'number' &&
      typeof node.clientHeight === 'number' &&
      node.scrollHeight > node.clientHeight + 1
    ) {
      const ov =
        typeof window !== 'undefined' && typeof window.getComputedStyle === 'function'
          ? window.getComputedStyle(node).overflowY
          : '';
      if (ov === 'auto' || ov === 'scroll') {
        return node.scrollTop || 0;
      }
    }
    node = node.parentElement;
  }
  return rootEl && rootEl.scrollHeight > rootEl.clientHeight + 1 ? rootEl.scrollTop || 0 : 0;
}

export function attachSheetDrag(
  grabEl,
  panelEl,
  onDismiss,
  onProgress = null,
  { fullPanel = false, ignoreSelector = '' } = {},
) {
  if (!grabEl || !panelEl) return;
  const triggerEl = fullPanel ? panelEl : grabEl;
  let startX = 0;
  let startY = 0;
  let lastY = 0;
  let lastTime = 0;
  let vy = 0;
  let rawDy = 0;
  let dragY = 0;
  let fromGrab = false;
  let active = false;
  let lockedOut = false;
  let dragging = false;
  let suppressClick = false;
  let suppressTimer = null;

  const capturePointer = (pointerId) => {
    if (typeof triggerEl.setPointerCapture !== 'function') return;
    try {
      triggerEl.setPointerCapture(pointerId);
    } catch {
      // 測試或部分瀏覽器不支援 pointer capture 時安全忽略
    }
  };

  triggerEl.addEventListener(
    'click',
    (e) => {
      if (!suppressClick) return;
      e.preventDefault();
      e.stopPropagation();
    },
    true,
  );

  triggerEl.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if (e.target.closest('.segmented')) return;
    if (ignoreSelector && e.target.closest(ignoreSelector)) return;
    fromGrab = Boolean(grabEl.contains(e.target));
    if (fromGrab && e.target.closest('button')) return;
    if (!fullPanel && !fromGrab) return;
    if (!fromGrab && findVerticalScrollTop(e.target, panelEl) > 1) return;

    if (suppressTimer) {
      window.clearTimeout(suppressTimer);
      suppressTimer = null;
    }
    suppressClick = false;
    startX = e.clientX;
    startY = e.clientY;
    lastY = e.clientY;
    lastTime = performance.now();
    vy = 0;
    rawDy = 0;
    dragY = 0;
    active = true;
    lockedOut = false;
    dragging = false;

    if (fromGrab) {
      dragging = true;
      panelEl.style.transition = 'none';
      capturePointer(e.pointerId);
    }
  });

  triggerEl.addEventListener('pointermove', (e) => {
    if (!active || lockedOut) return;
    const curDx = e.clientX - startX;
    const curDy = e.clientY - startY;
    const now = performance.now();
    const dt = Math.max(1, now - lastTime);
    vy = (e.clientY - lastY) / dt;
    lastY = e.clientY;
    lastTime = now;

    const scrollTop = dragging || fromGrab ? 0 : findVerticalScrollTop(e.target, panelEl);
    const verdict = computeSheetDismissState({
      dy: curDy,
      dx: curDx,
      vy,
      fromGrab,
      scrollTop,
      dragging,
    });

    if (verdict.action === 'lockout') {
      lockedOut = true;
      active = false;
      return;
    }
    if (verdict.action !== 'drag') return;

    if (!dragging) {
      dragging = true;
      suppressClick = true;
      if (document.activeElement && typeof document.activeElement.blur === 'function') {
        document.activeElement.blur();
      }
      panelEl.style.transition = 'none';
      capturePointer(e.pointerId);
    }

    rawDy = curDy;
    dragY = verdict.dragY;
    panelEl.style.transform = `translateY(${dragY}px)`;
    if (onProgress) {
      onProgress(Math.min(1, dragY / 260));
    }
  });

  if (fullPanel) {
    triggerEl.addEventListener(
      'touchmove',
      (e) => {
        if (!e.cancelable) return;
        const touch = e.touches && e.touches[0];
        const scrollTop =
          dragging || fromGrab ? 0 : findVerticalScrollTop(e.target, panelEl);
        if (
          shouldPreventSheetPullTouchMove({
            active,
            lockedOut,
            dragging,
            dy: touch ? touch.clientY - startY : rawDy,
            dx: touch ? touch.clientX - startX : 0,
            scrollTop,
          })
        ) {
          e.preventDefault();
        }
      },
      { passive: false },
    );
  }

  const finish = () => {
    if (!active) return;
    active = false;
    panelEl.style.transition = '';
    const wasDragging = dragging;
    dragging = false;

    if (wasDragging && suppressClick) {
      suppressTimer = window.setTimeout(() => {
        suppressClick = false;
        suppressTimer = null;
      }, 120);
    }

    if (!wasDragging) return;

    const effectiveVy = performance.now() - lastTime > 90 ? 0 : vy;
    const finalState = computeSheetDismissState({
      dy: rawDy,
      vy: effectiveVy,
      fromGrab,
      dragging: true,
    });
    if (finalState.shouldDismiss) {
      if (onProgress) onProgress(null);
      onDismiss();
    } else {
      panelEl.style.transform = '';
      if (onProgress) onProgress(null);
    }
  };

  triggerEl.addEventListener('pointerup', finish);
  triggerEl.addEventListener('pointercancel', finish);
}

export function applySwipeVisualVars(wrapEl, progress, stretch = 0, offset = 0) {
  const s = Math.max(0, Number(stretch) || 0);
  const openW = Math.max(0, Math.abs(Number(offset) || 0));
  const clamp01 = (v) => Math.max(0, Math.min(1, v));

  // 右側刪除圓：0..44px 內率先彈出，全程不與左側卡片重疊
  const delT = clamp01(openW / 44);
  const delScale = 0.25 + 0.75 * delT;
  const delOpacity = clamp01((openW - 6) / 18);
  const delLabelO = clamp01((openW - 32) / 18);

  // 左側複製圓：展開超過 48px 後才從右側滑出並縮放成形，避免半滑時被硬邊裁切
  const copyT = clamp01((openW - 48) / 54);
  const copyBaseScale = 0.25 + 0.75 * copyT;
  const copyScale = s > 0 ? Math.max(0.72, copyBaseScale - s / 160) : copyBaseScale;
  const copyTx = (1 - copyT) * 28;
  const copyOpacity = clamp01((openW - 48) / 20);
  const copyLabelO = clamp01((openW - 76) / 20);

  wrapEl.style.setProperty('--swipe-stretch', `${s.toFixed(1)}px`);
  wrapEl.style.setProperty('--swipe-del-s', delScale.toFixed(3));
  wrapEl.style.setProperty('--swipe-del-o', delOpacity.toFixed(3));
  wrapEl.style.setProperty('--swipe-del-lo', delLabelO.toFixed(3));
  wrapEl.style.setProperty('--swipe-copy-s', copyScale.toFixed(3));
  wrapEl.style.setProperty('--swipe-copy-tx', `${copyTx.toFixed(1)}px`);
  wrapEl.style.setProperty('--swipe-copy-o', copyOpacity.toFixed(3));
  wrapEl.style.setProperty('--swipe-copy-lo', copyLabelO.toFixed(3));
}

export function closeAllOpenSwipeRows(exceptWrap = null) {
  if (typeof document === 'undefined') return;
  for (const wrap of document.querySelectorAll('.tx-swipe-wrap.is-open, .tx-swipe-wrap.is-swiping')) {
    if (exceptWrap && wrap === exceptWrap) continue;
    wrap.classList.remove('is-open', 'is-swiping');
    applySwipeVisualVars(wrap, 0, 0, 0);
    const fg = wrap.querySelector('.tx-row-fg');
    if (fg) fg.style.transform = 'translate3d(0, 0, 0)';
  }
}

export function bindSwipeRow(wrapEl, fgEl) {
  const ACTION_WIDTH = 102;
  const OVER_PULL_MAX = 44;
  let startX = 0;
  let startY = 0;
  let lockX = 0;
  let lastX = 0;
  let prevX = 0;
  let lastTime = 0;
  let prevTime = 0;
  let activePointerId = null;
  let activeTouchId = null;
  let hasCapture = false;
  let currentX = 0;
  let wasOpen = false;
  let dragging = false;
  let lockedVertical = false;
  let moved = false;

  const releaseCapture = () => {
    if (hasCapture && activePointerId !== null && typeof fgEl.releasePointerCapture === 'function') {
      try {
        fgEl.releasePointerCapture(activePointerId);
      } catch {
        // 安全忽略
      }
    }
    hasCapture = false;
    activePointerId = null;
  };

  const beginGesture = (x, y) => {
    startX = x;
    startY = y;
    lockX = x;
    lastX = x;
    prevX = x;
    lastTime = performance.now();
    prevTime = lastTime;
    wasOpen = wrapEl.classList.contains('is-open');
    currentX = wasOpen ? -ACTION_WIDTH : 0;
    dragging = true;
    lockedVertical = false;
    moved = false;
  };

  const updateGesture = (x, y, onLock = null) => {
    const dx = x - startX;
    const dy = y - startY;
    if (!moved) {
      // 只有明顯直向滑動才放手給垂直捲動，容忍單手拇指弧形左滑
      if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx) * 1.4) {
        lockedVertical = true;
        dragging = false;
        activePointerId = null;
        activeTouchId = null;
        return false;
      }
      if (!wasOpen && dx > 10 && Math.abs(dx) > Math.abs(dy)) {
        lockedVertical = true;
        dragging = false;
        activePointerId = null;
        activeTouchId = null;
        return false;
      }
      if (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(dy) * 0.85) return false;
      if (!wasOpen && dx >= 0) return false;
      moved = true;
      lockX = x;
      lastX = x;
      prevX = x;
      lastTime = performance.now();
      prevTime = lastTime;
      wrapEl.classList.add('is-swiping');
      fgEl.classList.add('is-dragging');
      closeAllOpenSwipeRows(wrapEl);
      if (typeof onLock === 'function') onLock();
    }

    const now = performance.now();
    prevX = lastX;
    prevTime = lastTime;
    lastX = x;
    lastTime = now;

    // 從鎖定瞬間起算位移，避免跨越門檻時突然跳動
    const dragDx = x - lockX;
    const reveal = computeSwipeRevealState({
      deltaX: dragDx,
      wasOpen,
      actionWidth: ACTION_WIDTH,
      overPullMax: OVER_PULL_MAX,
    });
    currentX = reveal.offset;
    fgEl.style.transform = `translate3d(${currentX.toFixed(1)}px, 0, 0)`;
    applySwipeVisualVars(wrapEl, reveal.progress, reveal.stretch, currentX);
    return true;
  };

  const finishGesture = () => {
    if (!dragging) return;
    dragging = false;
    activeTouchId = null;
    releaseCapture();
    wrapEl.classList.remove('is-swiping');
    fgEl.classList.remove('is-dragging');
    if (!moved) return;

    fgEl.dataset.justSwiped = '1';
    window.setTimeout(() => {
      delete fgEl.dataset.justSwiped;
    }, 80);

    const dt = Math.max(1, lastTime - prevTime);
    const velocityX = (lastX - prevX) / dt;
    const base = wasOpen ? -ACTION_WIDTH : 0;
    const { snappedOffset, isOpen } = computeSwipeRevealState({
      deltaX: currentX - base,
      wasOpen,
      actionWidth: ACTION_WIDTH,
      velocityX,
      overPullMax: OVER_PULL_MAX,
    });
    wrapEl.classList.toggle('is-open', isOpen);
    if (!wasOpen && isOpen) triggerHaptic('light');
    applySwipeVisualVars(wrapEl, isOpen ? 1 : 0, 0, isOpen ? snappedOffset : 0);
    fgEl.style.transform = isOpen ? `translate3d(${snappedOffset}px, 0, 0)` : 'translate3d(0, 0, 0)';
  };

  // iOS Safari 觸控專用路徑：同步在 touchmove 呼叫 preventDefault() 防止 pan-y 搶走手勢
  const findTouch = (touchList, id) => {
    if (!touchList) return null;
    for (let i = 0; i < touchList.length; i += 1) {
      if (touchList[i].identifier === id) return touchList[i];
    }
    return null;
  };

  fgEl.addEventListener(
    'touchstart',
    (e) => {
      if (e.touches.length !== 1) return;
      const t = e.touches[0];
      activeTouchId = t.identifier;
      beginGesture(t.clientX, t.clientY);
    },
    { passive: true },
  );

  fgEl.addEventListener(
    'touchmove',
    (e) => {
      if (!dragging || lockedVertical || activeTouchId === null) return;
      const t = findTouch(e.touches, activeTouchId);
      if (!t) return;
      const isHorizontal = updateGesture(t.clientX, t.clientY);
      if (isHorizontal) {
        e.preventDefault();
        e.stopPropagation();
      }
    },
    { passive: false },
  );

  fgEl.addEventListener('touchend', finishGesture);
  fgEl.addEventListener('touchcancel', finishGesture);

  // 滑鼠／觸控筆路徑（略過 touch，避免與 Touch Events 重複觸發）
  fgEl.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'touch') return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    activePointerId = e.pointerId;
    hasCapture = false;
    beginGesture(e.clientX, e.clientY);
  });

  fgEl.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    if (!dragging || lockedVertical) return;
    if (activePointerId !== null && e.pointerId !== activePointerId) return;
    const isHorizontal = updateGesture(e.clientX, e.clientY, () => {
      if (typeof fgEl.setPointerCapture === 'function') {
        try {
          fgEl.setPointerCapture(e.pointerId);
          hasCapture = true;
        } catch {
          hasCapture = false;
        }
      }
    });
    if (isHorizontal) e.stopPropagation();
  });

  fgEl.addEventListener('pointerup', (e) => {
    if (e.pointerType === 'touch') return;
    if (activePointerId !== null && e.pointerId !== activePointerId) return;
    finishGesture();
  });
  fgEl.addEventListener('pointercancel', (e) => {
    if (e.pointerType === 'touch') return;
    if (activePointerId !== null && e.pointerId !== activePointerId) return;
    finishGesture();
  });
  fgEl.addEventListener('lostpointercapture', (e) => {
    if (e.pointerType === 'touch') return;
    finishGesture();
  });
}

export function renderDonutSvg(
  svgEl,
  breakdown,
  totalAmount,
  selectedKey,
  onToggleKey,
  resolveColor = null,
  fallbackColorFn = null,
  animateSweep = true,
) {
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const radius = 70;
  const circumference = 2 * Math.PI * radius;
  svgEl.replaceChildren();

  if (!breakdown.length || totalAmount <= 0) {
    const emptyCircle = document.createElementNS(SVG_NS, 'circle');
    emptyCircle.setAttribute('cx', '94');
    emptyCircle.setAttribute('cy', '94');
    emptyCircle.setAttribute('r', String(radius));
    emptyCircle.setAttribute('fill', 'none');
    emptyCircle.setAttribute('stroke', 'var(--bg-tertiary)');
    emptyCircle.setAttribute('stroke-width', '24');
    svgEl.appendChild(emptyCircle);
    return;
  }

  let offset = 0;
  const shouldSweep =
    Boolean(animateSweep) &&
    typeof window !== 'undefined' &&
    typeof window.requestAnimationFrame === 'function' &&
    !(
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  const sweepTargets = [];
  breakdown.forEach((item, idx) => {
    const itemKey = item.key ?? item.category;
    const color =
      typeof resolveColor === 'function'
        ? resolveColor(item, idx)
        : (typeof fallbackColorFn === 'function' ? fallbackColorFn(itemKey) : 'var(--blue)');
    const segLen = (item.amount / totalAmount) * circumference;
    const finalDash = `${Math.max(2, segLen - 2)} ${circumference}`;
    const circle = document.createElementNS(SVG_NS, 'circle');
    circle.setAttribute('cx', '94');
    circle.setAttribute('cy', '94');
    circle.setAttribute('r', String(radius));
    circle.setAttribute('stroke', color);
    circle.setAttribute('stroke-dasharray', shouldSweep ? `0 ${circumference}` : finalDash);
    circle.setAttribute('stroke-dashoffset', String(-offset));
    const selected = selectedKey === itemKey;
    const dimmed = Boolean(selectedKey && !selected);
    circle.setAttribute(
      'class',
      `donut-seg${selected ? ' is-selected' : ''}${dimmed ? ' is-dimmed' : ''}`,
    );
    circle.addEventListener('click', () => onToggleKey(itemKey));
    svgEl.appendChild(circle);
    if (shouldSweep) sweepTargets.push([circle, finalDash]);
    offset += segLen;
  });
  if (shouldSweep && sweepTargets.length > 0) {
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        for (const [circle, finalDash] of sweepTargets) {
          circle.setAttribute('stroke-dasharray', finalDash);
        }
      });
    });
  }
}

export function createDropletLensRenderer({
  glassTabsEl,
  lensCanvasEl,
  tabBtns,
  tabInners,
  badgeEl,
  getActiveTheme = () => 'paper-light',
}) {
  if (!glassTabsEl || !lensCanvasEl) return null;

  let activeCanvas = lensCanvasEl;
  const srcCanvas = document.createElement('canvas');
  let srcTrackW = 0;
  let srcTrackH = 58;
  let srcDpr = 2;
  let srcBadgeSig = '';
  let srcThemeSig = '';
  let srcImgDataCache = null;
  let cachedCssActiveFg = new Map();

  const isGlassTheme = () => getActiveTheme() === 'glass-flat';
  const isDarkTheme = () => getActiveTheme() !== 'paper-light';

  const getPalette = () => {
    const dark = isDarkTheme();
    const themeKey = dark ? 'dark' : 'light';
    let cssActiveFg = cachedCssActiveFg.get(themeKey);
    if (cssActiveFg === undefined) {
      cssActiveFg =
        typeof window.getComputedStyle === 'function'
          ? window.getComputedStyle(glassTabsEl).getPropertyValue('--tab-active-fg').trim()
          : '';
      cachedCssActiveFg.set(themeKey, cssActiveFg);
    }
    return dark
      ? {
          themeKey: 'dark',
          activeFg: cssActiveFg || '#32ADE6',
          badgeBg: '#FF9F0A',
          trackFill: [0.11, 0.11, 0.125, 0.50],
          trackTopRim: [0.92, 0.96, 1.0],
          trackBotRim: [0.65, 0.72, 0.84],
        }
      : {
          themeKey: 'light',
          activeFg: cssActiveFg || '#0051D5',
          badgeBg: '#EA580C',
          trackFill: [1.0, 1.0, 1.0, 0.44],
          trackTopRim: [0.98, 0.99, 1.0],
          trackBotRim: [0.22, 0.28, 0.56],
        };
  };

  function swapToFresh2DCanvas() {
    const fresh = activeCanvas.cloneNode(false);
    if (activeCanvas.parentNode) {
      activeCanvas.parentNode.replaceChild(fresh, activeCanvas);
    }
    activeCanvas = fresh;
    return { mode: '2d', ctx2d: activeCanvas.getContext('2d') };
  }

  function initLensContext() {
    const gl = activeCanvas.getContext('webgl', {
      alpha: true,
      premultipliedAlpha: true,
      antialias: true,
      preserveDrawingBuffer: true,
    });
    if (!gl) return { mode: '2d', ctx2d: activeCanvas.getContext('2d') };

    const vsSrc = `
      attribute vec2 a_pos;
      varying vec2 v_uv;
      void main() {
        v_uv = vec2(a_pos.x * 0.5 + 0.5, 0.5 - a_pos.y * 0.5);
        gl_Position = vec4(a_pos, 0.0, 1.0);
      }
    `;
    const fsSrc = `
      precision highp float;
      varying vec2 v_uv;
      uniform sampler2D u_src;
      uniform vec2 u_lensSize;
      uniform vec2 u_trackSize;
      uniform vec2 u_center;
      uniform float u_swell;
      uniform vec4 u_trackFill;
      uniform vec3 u_trackTopRim;
      uniform vec3 u_trackBotRim;

      vec4 sampleSrc(vec2 trackPos) {
        vec2 uv = trackPos / u_trackSize;
        if (uv.x <= 0.001 || uv.x >= 0.999 || uv.y <= 0.001 || uv.y >= 0.999) {
          return vec4(0.0);
        }
        return texture2D(u_src, uv);
      }

      vec4 sampleTrack(vec2 trackPos) {
        float tr = u_trackSize.y * 0.5;
        float tSpine = max(0.0, u_trackSize.x * 0.5 - tr);
        vec2 tp = trackPos - u_trackSize * 0.5;
        vec2 tq = tp - vec2(clamp(tp.x, -tSpine, tSpine), 0.0);
        float tDist = length(tq);
        float fillMask = 1.0 - smoothstep(tr - 0.8, tr + 0.5, tDist);
        if (fillMask <= 0.001) return vec4(0.0);
        float rimMask = smoothstep(tr - 2.0, tr - 0.9, tDist) * (1.0 - smoothstep(tr - 0.3, tr + 0.5, tDist));
        float topHint = tp.y < 0.0 ? 0.44 : 0.28;
        vec3 rimCol = tp.y < 0.0 ? u_trackTopRim : u_trackBotRim;
        vec3 col = mix(u_trackFill.rgb, rimCol, rimMask * topHint * 1.45);
        float alpha = clamp(u_trackFill.a * fillMask + rimMask * topHint, 0.0, 0.85);
        return vec4(col, alpha);
      }

      void main() {
        vec2 p = (v_uv - 0.5) * u_lensSize;
        float radius = u_lensSize.y * 0.5;
        float halfSpine = max(0.0, u_lensSize.x * 0.5 - radius);
        vec2 q = p - vec2(clamp(p.x, -halfSpine, halfSpine), 0.0);
        float dist = length(q);
        float d = dist / max(1.0, radius);

        float inside = 1.0 - smoothstep(0.985, 1.005, d);
        if (inside <= 0.001) {
          gl_FragColor = vec4(0.0);
          return;
        }

        vec2 n = dist > 0.0001 ? q / dist : vec2(0.0);

        float zoom = 1.0 + u_swell * 0.16;
        vec2 baseSample = u_center + p / zoom;

        float capWeight = smoothstep(0.14, 0.72, abs(n.x));
        float bevelFan = pow(clamp((d - 0.34) / 0.66, 0.0, 1.0), 1.65) * capWeight * u_swell;

        float topBotWeight = smoothstep(0.42, 0.90, abs(n.y)) * (1.0 - capWeight * 0.85);
        float yNorm = clamp(abs(p.y) / max(1.0, radius), 0.0, 1.0);
        float bevelY = pow(clamp((yNorm - 0.36) / 0.64, 0.0, 1.0), 1.75) * topBotWeight * u_swell;

        vec2 posR = baseSample - n * (6.0 * bevelFan) + vec2(0.0, n.y * (7.5 * bevelY));
        vec2 posG = baseSample - n * (11.5 * bevelFan) + vec2(0.0, n.y * (10.5 * bevelY));
        vec2 posB = baseSample - n * (17.0 * bevelFan) + vec2(0.0, n.y * (13.5 * bevelY));

        float trackXRaw = u_center.x + p.x;
        float nearLeftEnd = 1.0 - smoothstep(14.0, 46.0, trackXRaw);
        float nearRightEnd = 1.0 - smoothstep(14.0, 46.0, u_trackSize.x - trackXRaw);
        float endCapZone = clamp(nearLeftEnd + nearRightEnd, 0.0, 1.0);

        float trackPinch = (2.2 + 3.2 * pow(d, 1.35)) * smoothstep(0.22, 0.78, d) * u_swell;
        vec2 midTrackDispR = -n * (5.0 * bevelFan) + vec2(0.0, n.y * trackPinch * (1.0 - capWeight * 0.55));
        vec2 midTrackDispG = -n * (9.5 * bevelFan) + vec2(0.0, n.y * trackPinch * (1.0 - capWeight * 0.55));
        vec2 midTrackDispB = -n * (14.0 * bevelFan) + vec2(0.0, n.y * trackPinch * (1.0 - capWeight * 0.55));

        vec2 endTrackDispR = n * max(0.0, trackPinch - 0.9);
        vec2 endTrackDispG = n * trackPinch;
        vec2 endTrackDispB = n * (trackPinch + 0.9);

        vec2 trackPosR = u_center + p + mix(midTrackDispR, endTrackDispR, endCapZone);
        vec2 trackPosG = u_center + p + mix(midTrackDispG, endTrackDispG, endCapZone);
        vec2 trackPosB = u_center + p + mix(midTrackDispB, endTrackDispB, endCapZone);

        vec4 tR = sampleTrack(trackPosR);
        vec4 tG = sampleTrack(trackPosG);
        vec4 tB = sampleTrack(trackPosB);
        vec3 trackRgb = vec3(tR.r * tR.a, tG.g * tG.a, tB.b * tB.a);
        float trackAlpha = clamp(max(tR.a, max(tG.a, tB.a)), 0.0, 1.0);

        vec4 sR = sampleSrc(posR);
        vec4 sG = sampleSrc(posG);
        vec4 sB = sampleSrc(posB);
        vec3 iconRgb = vec3(sR.r * sR.a, sG.g * sG.a, sB.b * sB.a);
        vec3 iconChanA = vec3(sR.a, sG.a, sB.a);
        float iconAlpha = clamp(max(sR.a, max(sG.a, sB.a)), 0.0, 1.0);

        float rimBand = smoothstep(0.935, 0.990, d) * inside * u_swell;
        float specAngle = 0.32 + 0.68 * pow(max(0.0, abs(n.y) * 0.85 + max(0.0, -n.x) * 0.35), 1.3);
        vec3 rimRgb = mix(vec3(0.55, 0.90, 1.0), vec3(1.0), smoothstep(0.96, 0.992, d)) * specAngle * rimBand * 0.42;
        float rimAlpha = rimBand * specAngle * 0.42;

        vec3 underRgb = trackRgb * (1.0 - iconChanA) + iconRgb;
        float underAlpha = clamp(iconAlpha + trackAlpha * (1.0 - iconAlpha), 0.0, 1.0);
        vec3 outRgb = underRgb + rimRgb * (1.0 - iconAlpha * 0.5);
        float outAlpha = clamp(max(underAlpha, rimAlpha), 0.0, 1.0) * inside;

        gl_FragColor = vec4(outRgb * inside, outAlpha);
      }
    `;

    const compile = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        gl.deleteShader(s);
        return null;
      }
      return s;
    };
    const vs = compile(gl.VERTEX_SHADER, vsSrc);
    const fs = compile(gl.FRAGMENT_SHADER, fsSrc);
    if (!vs || !fs) {
      if (vs) gl.deleteShader(vs);
      if (fs) gl.deleteShader(fs);
      return swapToFresh2DCanvas();
    }

    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      gl.deleteProgram(prog);
      return swapToFresh2DCanvas();
    }

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(prog, 'a_pos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    return {
      mode: 'webgl',
      gl,
      prog,
      tex,
      uSrc: gl.getUniformLocation(prog, 'u_src'),
      uLensSize: gl.getUniformLocation(prog, 'u_lensSize'),
      uTrackSize: gl.getUniformLocation(prog, 'u_trackSize'),
      uCenter: gl.getUniformLocation(prog, 'u_center'),
      uSwell: gl.getUniformLocation(prog, 'u_swell'),
      uTrackFill: gl.getUniformLocation(prog, 'u_trackFill'),
      uTrackTopRim: gl.getUniformLocation(prog, 'u_trackTopRim'),
      uTrackBotRim: gl.getUniformLocation(prog, 'u_trackBotRim'),
      texReady: false,
      contextLost: false,
    };
  }

  let lensGL = null;
  let contextListenersBound = false;

  function ensureLensContext() {
    if (!isGlassTheme()) return null;
    if (lensGL) return lensGL;
    lensGL = initLensContext();
    if (lensGL && lensGL.mode === 'webgl' && !contextListenersBound) {
      contextListenersBound = true;
      activeCanvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
        if (lensGL && lensGL.mode === 'webgl') {
          lensGL.contextLost = true;
          lensGL.texReady = false;
        }
      });
      activeCanvas.addEventListener('webglcontextrestored', () => {
        lensGL = initLensContext();
        srcTrackW = 0;
      });
    }
    return lensGL;
  }

  function uploadSourceTexture() {
    if (!lensGL || lensGL.mode !== 'webgl') return;
    const { gl, tex } = lensGL;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, srcCanvas);
    lensGL.texReady = true;
  }

  let outImgCache = null;
  let outImgW = 0;
  let outImgH = 0;
  const _chanBuf = new Float64Array(2);
  const _trackR = new Float64Array(4);
  const _trackG = new Float64Array(4);
  const _trackB = new Float64Array(4);

  function rebuildSourceTexture(force = false) {
    const palette = getPalette();
    const badgeSig = badgeEl && !badgeEl.hidden ? badgeEl.textContent.trim() : '';
    if (
      !force &&
      srcTrackW > 0 &&
      srcTrackH > 0 &&
      badgeSig === srcBadgeSig &&
      palette.themeKey === srcThemeSig
    ) {
      return true;
    }

    const trackRect = glassTabsEl.getBoundingClientRect();
    const trackW = Math.round(trackRect.width || glassTabsEl.clientWidth || 0);
    if (trackW <= 0) return false;
    const trackH = Math.max(40, Math.round(trackRect.height || glassTabsEl.clientHeight || 58));
    if (
      !force &&
      Math.abs(trackW - srcTrackW) <= 1 &&
      Math.abs(trackH - srcTrackH) <= 1 &&
      badgeSig === srcBadgeSig &&
      palette.themeKey === srcThemeSig
    ) {
      return true;
    }

    srcDpr = Math.min(3, window.devicePixelRatio || 2);
    srcTrackW = trackW;
    srcTrackH = trackH;
    srcBadgeSig = badgeSig;
    srcThemeSig = palette.themeKey;
    srcCanvas.width = Math.round(trackW * srcDpr);
    srcCanvas.height = Math.round(trackH * srcDpr);

    const ctx = srcCanvas.getContext('2d');
    if (!ctx) return false;
    ctx.setTransform(srcDpr, 0, 0, srcDpr, 0, 0);
    ctx.clearRect(0, 0, trackW, trackH);

    const prevScales = tabInners.map((el) => el.style.getPropertyValue('--mag'));
    for (const el of tabInners) el.style.setProperty('--mag', '1');

    for (let i = 0; i < tabBtns.length; i += 1) {
      const btn = tabBtns[i];
      const svg = btn.querySelector('svg');
      const labelSpan = btn.querySelector('.tab-inner > span');
      if (svg) {
        const sr = svg.getBoundingClientRect();
        if (sr.width > 0) {
          const ix = sr.left - trackRect.left;
          const iy = sr.top - trackRect.top;
          const sx = sr.width / 24;
          const sy = sr.height / 24;
          ctx.save();
          ctx.translate(ix, iy);
          ctx.scale(sx, sy);
          ctx.strokeStyle = palette.activeFg;
          ctx.fillStyle = palette.activeFg;
          ctx.lineWidth = 2.25;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          if (i === 0) {
            ctx.stroke(new Path2D('M8 6H21 M8 12H21 M8 18H21'));
            for (const cyPos of [6, 12, 18]) {
              const dot = new Path2D();
              dot.arc(3.5, cyPos, 1.1, 0, Math.PI * 2);
              ctx.fill(dot);
              ctx.stroke(dot);
            }
          } else if (i === 1) {
            ctx.stroke(new Path2D('M21.21 15.89A10 10 0 1 1 8 2.83'));
            ctx.stroke(new Path2D('M22 12A10 10 0 0 0 12 2v10z'));
          } else {
            const outer = new Path2D();
            outer.arc(12, 12, 9, 0, Math.PI * 2);
            ctx.stroke(outer);
            const inner = new Path2D();
            inner.arc(12, 12, 5, 0, Math.PI * 2);
            ctx.stroke(inner);
            const dot = new Path2D();
            dot.arc(12, 12, 1.4, 0, Math.PI * 2);
            ctx.fill(dot);
          }
          ctx.restore();
        }
      }
      if (labelSpan) {
        const lr = labelSpan.getBoundingClientRect();
        if (lr.width > 0) {
          const cs = window.getComputedStyle(labelSpan);
          const tx = lr.left + lr.width / 2 - trackRect.left;
          const ty = lr.top + lr.height / 2 - trackRect.top + 0.5;
          ctx.save();
          ctx.fillStyle = palette.activeFg;
          ctx.font = `${cs.fontWeight || '700'} ${cs.fontSize || '11px'} ${cs.fontFamily}`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(labelSpan.textContent.trim(), tx, ty);
          ctx.restore();
        }
      }
    }

    if (badgeEl && !badgeEl.hidden) {
      const br = badgeEl.getBoundingClientRect();
      if (br.width > 0) {
        const bx = br.left - trackRect.left;
        const by = br.top - trackRect.top;
        const bw = br.width;
        const bh = br.height;
        const brRadius = bh / 2;
        ctx.save();
        ctx.fillStyle = palette.badgeBg;
        ctx.beginPath();
        ctx.roundRect(bx, by, bw, bh, brRadius);
        ctx.fill();
        const bcs =
          typeof window.getComputedStyle === 'function' ? window.getComputedStyle(badgeEl) : null;
        ctx.fillStyle = (bcs && bcs.color) || '#121216';
        ctx.font = bcs
          ? `${bcs.fontWeight || '700'} ${bcs.fontSize || '10px'} ${bcs.fontFamily}`
          : '700 10px -apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(badgeEl.textContent.trim(), bx + bw / 2, by + bh / 2 + 0.5);
        ctx.restore();
      }
    }

    for (let i = 0; i < tabInners.length; i += 1) {
      if (prevScales[i]) tabInners[i].style.setProperty('--mag', prevScales[i]);
      else tabInners[i].style.removeProperty('--mag');
    }

    if (lensGL.mode === '2d') {
      srcImgDataCache = ctx.getImageData(0, 0, srcCanvas.width, srcCanvas.height);
    } else {
      srcImgDataCache = null;
      const maxLensW = Math.max(2, Math.ceil(((trackW - 8) / 2) * 1.38 * srcDpr));
      const maxLensH = Math.max(2, Math.ceil(50 * 1.62 * srcDpr));
      if (activeCanvas.width !== maxLensW || activeCanvas.height !== maxLensH) {
        activeCanvas.width = maxLensW;
        activeCanvas.height = maxLensH;
      }
      uploadSourceTexture();
    }
    return true;
  }

  function render({ curW, curH, cx, cy, swell }) {
    const ctxObj = ensureLensContext();
    if (!ctxObj || ctxObj.contextLost || curW <= 0 || curH <= 0) return;
    if (!rebuildSourceTexture(false)) return;

    const palette = getPalette();
    if (lensGL.mode === 'webgl') {
      if (!lensGL.texReady) uploadSourceTexture();
      const { gl, prog } = lensGL;
      gl.viewport(0, 0, activeCanvas.width, activeCanvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(prog);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, lensGL.tex);
      gl.uniform1i(lensGL.uSrc, 0);
      gl.uniform2f(lensGL.uLensSize, curW, curH);
      gl.uniform2f(lensGL.uTrackSize, srcTrackW || 220, srcTrackH || 58);
      gl.uniform2f(lensGL.uCenter, cx, cy);
      gl.uniform1f(lensGL.uSwell, swell);
      gl.uniform4fv(lensGL.uTrackFill, palette.trackFill);
      gl.uniform3fv(lensGL.uTrackTopRim, palette.trackTopRim);
      gl.uniform3fv(lensGL.uTrackBotRim, palette.trackBotRim);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      return;
    }

    const ctx = lensGL.ctx2d;
    if (!ctx || !srcImgDataCache) return;
    const dpr = Math.min(3, window.devicePixelRatio || 2);
    const targetW = Math.max(2, Math.round(curW * dpr));
    const targetH = Math.max(2, Math.round(curH * dpr));
    if (activeCanvas.width !== targetW || activeCanvas.height !== targetH) {
      activeCanvas.width = targetW;
      activeCanvas.height = targetH;
    }
    if (!outImgCache || outImgW !== targetW || outImgH !== targetH) {
      outImgCache = ctx.createImageData(targetW, targetH);
      outImgW = targetW;
      outImgH = targetH;
    } else {
      outImgCache.data.fill(0);
    }
    const outImg = outImgCache;
    const out = outImg.data;
    const src = srcImgDataCache.data;
    const sw = srcImgDataCache.width;
    const sh = srcImgDataCache.height;
    const radius = curH * 0.5;
    const halfSpine = Math.max(0, curW * 0.5 - radius);
    const zoom = 1 + swell * 0.16;
    const tw = srcTrackW || 291;
    const th = srcTrackH || 58;
    const tr = th * 0.5;
    const tSpine = Math.max(0, tw * 0.5 - tr);
    const [tfR, tfG, tfB, tfA] = palette.trackFill;
    const [topR, topG, topB] = palette.trackTopRim;
    const [botR, botG, botB] = palette.trackBotRim;

    const sampleChanInto = (tx, ty, ch) => {
      const sx = Math.round(tx * srcDpr);
      const sy = Math.round(ty * srcDpr);
      if (sx < 0 || sx >= sw || sy < 0 || sy >= sh) {
        _chanBuf[0] = 0;
        _chanBuf[1] = 0;
        return;
      }
      const idx = (sy * sw + sx) * 4;
      _chanBuf[0] = src[idx + ch] / 255;
      _chanBuf[1] = src[idx + 3] / 255;
    };

    const smoothstep = (e0, e1, v) => {
      const t = Math.max(0, Math.min(1, (v - e0) / (e1 - e0)));
      return t * t * (3 - 2 * t);
    };

    const sampleTrackInto = (tx, ty, dst) => {
      const tpX = tx - tw * 0.5;
      const tpY = ty - th * 0.5;
      const tqX = tpX - Math.max(-tSpine, Math.min(tSpine, tpX));
      const tDist = Math.hypot(tqX, tpY);
      const fillMask = 1 - smoothstep(tr - 0.8, tr + 0.5, tDist);
      if (fillMask <= 0.001) {
        dst[0] = 0;
        dst[1] = 0;
        dst[2] = 0;
        dst[3] = 0;
        return;
      }
      const rimMask =
        smoothstep(tr - 2.0, tr - 0.9, tDist) * (1 - smoothstep(tr - 0.3, tr + 0.5, tDist));
      const isTop = tpY < 0;
      const topHint = isTop ? 0.44 : 0.28;
      const trR = isTop ? topR : botR;
      const trG = isTop ? topG : botG;
      const trB = isTop ? topB : botB;
      const mixAmt = rimMask * topHint * 1.45;
      dst[0] = tfR + (trR - tfR) * mixAmt;
      dst[1] = tfG + (trG - tfG) * mixAmt;
      dst[2] = tfB + (trB - tfB) * mixAmt;
      dst[3] = Math.min(0.85, tfA * fillMask + rimMask * topHint);
    };

    for (let py = 0; py < targetH; py += 1) {
      const ly = (py + 0.5) / dpr - curH * 0.5;
      for (let px = 0; px < targetW; px += 1) {
        const lx = (px + 0.5) / dpr - curW * 0.5;
        const cxSpine = Math.max(-halfSpine, Math.min(halfSpine, lx));
        const qx = lx - cxSpine;
        const qy = ly;
        const dist = Math.hypot(qx, qy);
        const d = dist / Math.max(1, radius);
        const inside = 1 - smoothstep(0.985, 1.005, d);
        if (inside <= 0.001) continue;

        const nx = dist > 0.0001 ? qx / dist : 0;
        const ny = dist > 0.0001 ? qy / dist : 0;
        const capWeight = smoothstep(0.14, 0.72, Math.abs(nx));
        const bevelFan =
          Math.pow(Math.max(0, Math.min(1, (d - 0.34) / 0.66)), 1.65) * capWeight * swell;
        const topBotWeight = smoothstep(0.42, 0.90, Math.abs(ny)) * (1 - capWeight * 0.85);
        const yNorm = Math.max(0, Math.min(1, Math.abs(ly) / Math.max(1, radius)));
        const bevelY =
          Math.pow(Math.max(0, Math.min(1, (yNorm - 0.36) / 0.64)), 1.75) *
          topBotWeight *
          swell;

        const bx = cx + lx / zoom;
        const by = cy + ly / zoom;
        const pRx = bx - nx * 6 * bevelFan;
        const pRy = by - ny * 6 * bevelFan + ny * 7.5 * bevelY;
        const pGx = bx - nx * 11.5 * bevelFan;
        const pGy = by - ny * 11.5 * bevelFan + ny * 10.5 * bevelY;
        const pBx = bx - nx * 17 * bevelFan;
        const pBy = by - ny * 17 * bevelFan + ny * 13.5 * bevelY;

        const trackXRaw = cx + lx;
        const nearLeftEnd = 1 - smoothstep(14.0, 46.0, trackXRaw);
        const nearRightEnd = 1 - smoothstep(14.0, 46.0, tw - trackXRaw);
        const endCapZone = Math.min(1, nearLeftEnd + nearRightEnd);
        const trackPinch =
          (2.2 + 3.2 * Math.pow(d, 1.35)) * smoothstep(0.22, 0.78, d) * swell;
        const vertScale = 1 - capWeight * 0.55;

        const mRx = -nx * 5 * bevelFan;
        const mRy = -ny * 5 * bevelFan + ny * trackPinch * vertScale;
        const mGx = -nx * 9.5 * bevelFan;
        const mGy = -ny * 9.5 * bevelFan + ny * trackPinch * vertScale;
        const mBx = -nx * 14 * bevelFan;
        const mBy = -ny * 14 * bevelFan + ny * trackPinch * vertScale;

        const eRx = nx * Math.max(0, trackPinch - 0.9);
        const eRy = ny * Math.max(0, trackPinch - 0.9);
        const eGx = nx * trackPinch;
        const eGy = ny * trackPinch;
        const eBx = nx * (trackPinch + 0.9);
        const eBy = ny * (trackPinch + 0.9);

        sampleTrackInto(cx + lx + mRx + (eRx - mRx) * endCapZone, cy + ly + mRy + (eRy - mRy) * endCapZone, _trackR);
        sampleTrackInto(cx + lx + mGx + (eGx - mGx) * endCapZone, cy + ly + mGy + (eGy - mGy) * endCapZone, _trackG);
        sampleTrackInto(cx + lx + mBx + (eBx - mBx) * endCapZone, cy + ly + mBy + (eBy - mBy) * endCapZone, _trackB);
        const tAlpha = Math.max(_trackR[3], _trackG[3], _trackB[3]);

        sampleChanInto(pRx, pRy, 0);
        const sRr = _chanBuf[0];
        const sRa = _chanBuf[1];
        sampleChanInto(pGx, pGy, 1);
        const sGg = _chanBuf[0];
        const sGa = _chanBuf[1];
        sampleChanInto(pBx, pBy, 2);
        const sBb = _chanBuf[0];
        const sBa = _chanBuf[1];
        const iAlpha = Math.min(1, Math.max(sRa, sGa, sBa));

        const rimBand = smoothstep(0.935, 0.99, d) * inside * swell;
        const specAngle =
          0.32 +
          0.68 *
            Math.pow(Math.max(0, Math.abs(ny) * 0.85 + Math.max(0, -nx) * 0.35), 1.3);
        const rimMix = smoothstep(0.96, 0.992, d);
        const rimBase = specAngle * rimBand * 0.42;
        const rimR = (0.55 + (1 - 0.55) * rimMix) * rimBase;
        const rimG = (0.9 + (1 - 0.9) * rimMix) * rimBase;
        const rimB = rimBase;
        const rimAlpha = rimBase;

        const underR = _trackR[0] * _trackR[3] * (1 - sRa) + sRr * sRa;
        const underG = _trackG[1] * _trackG[3] * (1 - sGa) + sGg * sGa;
        const underB = _trackB[2] * _trackB[3] * (1 - sBa) + sBb * sBa;
        const underAlpha = Math.min(1, iAlpha + tAlpha * (1 - iAlpha));

        const rimFade = 1 - iAlpha * 0.5;
        const premulR = (underR + rimR * rimFade) * inside;
        const premulG = (underG + rimG * rimFade) * inside;
        const premulB = (underB + rimB * rimFade) * inside;
        const outAlpha = Math.min(1, Math.max(underAlpha, rimAlpha)) * inside;

        const idx = (py * targetW + px) * 4;
        if (outAlpha > 0.001) {
          out[idx] = Math.min(255, Math.round((premulR / outAlpha) * 255));
          out[idx + 1] = Math.min(255, Math.round((premulG / outAlpha) * 255));
          out[idx + 2] = Math.min(255, Math.round((premulB / outAlpha) * 255));
          out[idx + 3] = Math.min(255, Math.round(outAlpha * 255));
        }
      }
    }
    ctx.putImageData(outImg, 0, 0);
  }

  return {
    warmup() {
      if (!ensureLensContext()) return;
      rebuildSourceTexture(false);
    },
    invalidate() {
      srcTrackW = 0;
      cachedCssActiveFg.clear();
    },
    render,
  };
}

/**
 * 共用垂直清單拖曳排序引擎（供設定頁目錄與常用範本共用）。
 * - 支援 pointerId 隔離、setPointerCapture、間距感知 dragStep、可選邊緣自動捲動
 * - 支援視窗失焦／切背景／外部 cancel() 完整清理監聽器與樣式，避免雙重結算
 */
export function attachVerticalListReorder({
  handleEl,
  rowEl,
  listEl,
  rowSelector,
  indexAttr,
  fromIndex,
  autoScroll = true,
  onReorder,
  onRegisterCancel,
}) {
  if (!handleEl || !rowEl || !listEl || !rowSelector) return;
  handleEl.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if (listEl.classList.contains('is-reordering')) return;
    e.preventDefault();
    e.stopPropagation();

    const allRows = Array.from(listEl.querySelectorAll(rowSelector));
    const dragPos = allRows.indexOf(rowEl);
    const fromIdx = Number.isFinite(fromIndex) ? fromIndex : dragPos;
    if (dragPos === -1 || allRows.length < 2) return;

    const listRect = listEl.getBoundingClientRect();
    const initialScrollTop = listEl.scrollTop || 0;
    const rowRects = allRows.map((el) => {
      const r = el.getBoundingClientRect();
      const top = r.top - listRect.top + initialScrollTop;
      const bottom = r.bottom - listRect.top + initialScrollTop;
      return { top, bottom, height: r.height, midY: (top + bottom) / 2 };
    });
    const fromRect = rowRects[dragPos];
    const rowGap = rowRects.length >= 2 ? Math.max(0, rowRects[1].top - rowRects[0].bottom) : 0;
    const dragStep = fromRect.height + rowGap;
    const minDy = rowRects[0].top - fromRect.top - 10;
    const maxDy = rowRects[rowRects.length - 1].bottom - fromRect.bottom + 10;
    const startY = e.clientY;
    const pointerId = e.pointerId;
    let lastClientY = e.clientY;
    let targetPos = dragPos;
    let dragging = true;
    let finished = false;
    let autoScrollRaf = 0;
    let settleTimerId = 0;

    if (typeof handleEl.setPointerCapture === 'function' && pointerId !== undefined) {
      try {
        handleEl.setPointerCapture(pointerId);
      } catch {}
    }
    triggerHaptic('selection');

    listEl.classList.add('is-reordering');
    for (let k = 0; k < allRows.length; k += 1) {
      if (k === dragPos) allRows[k].classList.add('is-dragging-item');
      else allRows[k].classList.add('is-reorder-sibling');
    }
    rowEl.style.transform = 'translate3d(0, 0, 0) scale(1.025)';

    const updateDragLayout = () => {
      const scrollDelta = (listEl.scrollTop || 0) - initialScrollTop;
      const dy = Math.max(minDy, Math.min(maxDy, lastClientY - startY + scrollDelta));
      rowEl.style.transform = `translate3d(0, ${dy.toFixed(1)}px, 0) scale(1.025)`;
      const nextTarget = computeDragTargetIndex({
        fromIndex: dragPos,
        draggedCenterY: fromRect.midY + dy,
        rowRects,
      });
      if (nextTarget !== targetPos) {
        targetPos = nextTarget;
        triggerHaptic('selection');
      }
      for (let k = 0; k < allRows.length; k += 1) {
        if (k === dragPos) continue;
        let shiftY = 0;
        if (targetPos > dragPos && k > dragPos && k <= targetPos) {
          shiftY = -dragStep;
        } else if (targetPos < dragPos && k >= targetPos && k < dragPos) {
          shiftY = dragStep;
        }
        allRows[k].style.transform = `translate3d(0, ${shiftY}px, 0)`;
      }
    };

    const EDGE_ZONE = 36;
    const MAX_SCROLL_SPEED = 8;
    const stepAutoScroll = () => {
      if (!dragging) return;
      if (listEl.scrollHeight > listEl.clientHeight + 2) {
        let delta = 0;
        if (lastClientY < listRect.top + EDGE_ZONE) {
          delta = -Math.ceil(((listRect.top + EDGE_ZONE - lastClientY) / EDGE_ZONE) * MAX_SCROLL_SPEED);
        } else if (lastClientY > listRect.bottom - EDGE_ZONE) {
          delta = Math.ceil(((lastClientY - (listRect.bottom - EDGE_ZONE)) / EDGE_ZONE) * MAX_SCROLL_SPEED);
        }
        if (delta !== 0) {
          const prevScrollTop = listEl.scrollTop;
          listEl.scrollTop = prevScrollTop + delta;
          if (listEl.scrollTop !== prevScrollTop) updateDragLayout();
        }
      }
      autoScrollRaf = window.requestAnimationFrame(stepAutoScroll);
    };
    if (autoScroll && typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
      autoScrollRaf = window.requestAnimationFrame(stepAutoScroll);
    }

    const cleanupVisuals = () => {
      listEl.classList.remove('is-reordering');
      for (const r of allRows) {
        r.classList.remove('is-dragging-item', 'is-settling-item', 'is-reorder-sibling');
        r.style.transform = '';
      }
    };

    const onMove = (ev) => {
      if (pointerId !== undefined && ev.pointerId !== pointerId) return;
      lastClientY = ev.clientY;
      updateDragLayout();
    };

    const cleanupListeners = () => {
      if (autoScrollRaf) {
        window.cancelAnimationFrame(autoScrollRaf);
        autoScrollRaf = 0;
      }
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onCancel);
      window.removeEventListener('blur', onCancel);
      document.removeEventListener('visibilitychange', onVisibilityCancel);
      if (typeof handleEl.releasePointerCapture === 'function' && pointerId !== undefined) {
        try {
          handleEl.releasePointerCapture(pointerId);
        } catch {}
      }
    };

    const finishDrag = (cancelled, immediate = false) => {
      if (finished) return;
      finished = true;
      dragging = false;
      cleanupListeners();
      if (settleTimerId) {
        window.clearTimeout(settleTimerId);
        settleTimerId = 0;
      }
      if (immediate) {
        if (typeof onRegisterCancel === 'function') onRegisterCancel(null);
        cleanupVisuals();
        return;
      }

      const finalPos = cancelled ? dragPos : targetPos;
      const finalDataIdx =
        indexAttr && allRows[finalPos]?.dataset
          ? Number(allRows[finalPos].dataset[indexAttr] ?? fromIdx)
          : finalPos;
      const settleDy =
        finalPos === dragPos
          ? 0
          : finalPos > dragPos
          ? rowRects[finalPos].bottom - fromRect.bottom
          : rowRects[finalPos].top - fromRect.top;

      rowEl.classList.remove('is-dragging-item');
      rowEl.classList.add('is-settling-item');
      rowEl.style.transform = `translate3d(0, ${settleDy.toFixed(1)}px, 0) scale(1)`;

      if (cancelled) {
        for (let k = 0; k < allRows.length; k += 1) {
          if (k !== dragPos) allRows[k].style.transform = 'translate3d(0, 0, 0)';
        }
      }

      const settleMs = prefersReducedMotion() ? 0 : 220;
      settleTimerId = window.setTimeout(() => {
        settleTimerId = 0;
        if (typeof onRegisterCancel === 'function') onRegisterCancel(null);
        cleanupVisuals();
        if (!cancelled && finalDataIdx !== fromIdx && typeof onReorder === 'function') {
          onReorder(fromIdx, finalDataIdx);
        }
      }, settleMs);
    };

    const onUp = (ev) => {
      if (pointerId !== undefined && ev.pointerId !== pointerId) return;
      finishDrag(false);
    };
    const onCancel = (ev) => {
      if (
        ev &&
        ev.type === 'pointercancel' &&
        pointerId !== undefined &&
        ev.pointerId !== pointerId
      ) {
        return;
      }
      finishDrag(true);
    };
    const onVisibilityCancel = () => {
      if (document.visibilityState === 'hidden') finishDrag(true, true);
    };
    if (typeof onRegisterCancel === 'function') {
      onRegisterCancel(() => finishDrag(true, true));
    }

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onCancel);
    window.addEventListener('blur', onCancel);
    document.addEventListener('visibilitychange', onVisibilityCancel);
  });
}
