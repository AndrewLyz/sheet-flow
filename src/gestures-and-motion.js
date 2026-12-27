/**
 * SheetFlow — 手勢仲裁、分頁切換、液態玻璃彈簧與捲動收合計算模組（純函式 / 無 DOM 依賴）
 */

const SYNC_STATUS_REF = Object.freeze({
  synced: 'synced',
  pending: 'pending',
  failed: 'failed',
});

/**
 * 依水平拖曳距離、視窗寬度與手勢速度判定橫向分頁目標（鉗制於 0 到 pageCount - 1）。
 */
export function computeSwipeTargetPage({
  currentPage = 0,
  deltaX = 0,
  viewportWidth = 390,
  velocityX = 0,
  pageCount = 2,
}) {
  const maxPage = Math.max(0, Math.floor(Number(pageCount) || 2) - 1);
  const current = Math.max(0, Math.min(maxPage, Math.round(Number(currentPage) || 0)));
  const width = Math.max(1, Number(viewportWidth) || 390);
  const ratio = deltaX / width;
  const absDx = Math.abs(deltaX);

  if (deltaX < 0 && (ratio <= -0.3 || (absDx >= 40 && velocityX <= -0.55))) {
    return Math.min(maxPage, current + 1);
  }
  if (deltaX > 0 && (ratio >= 0.3 || (absDx >= 40 && velocityX >= 0.55))) {
    return Math.max(0, current - 1);
  }
  return current;
}

/**
 * 依水平拖曳距離、視窗寬度與手勢速度判定設定分頁目標（鉗制於 0 到 pageCount - 1）。
 */
export function computeSettingsTabPage({
  currentPage = 0,
  deltaX = 0,
  viewportWidth = 390,
  velocityX = 0,
  pageCount = 3,
}) {
  const maxPage = Math.max(0, Number(pageCount) - 1);
  const current = Math.max(0, Math.min(maxPage, Math.round(Number(currentPage) || 0)));
  const width = Math.max(1, Number(viewportWidth) || 390);
  const ratio = deltaX / width;

  if (deltaX < 0 && (ratio <= -0.22 || velocityX <= -0.35)) {
    return Math.min(maxPage, current + 1);
  }
  if (deltaX > 0 && (ratio >= 0.22 || velocityX >= 0.35)) {
    return Math.max(0, current - 1);
  }
  return current;
}

/**
 * 依分段控制器橫向拖曳距離與速度解析目標分頁索引（鉗制於 0 到 count - 1）。
 */
export function computeSegmentedDragTarget({
  startIndex = 0,
  deltaX = 0,
  segmentWidth = 60,
  count = 2,
  velocityX = 0,
}) {
  const maxIndex = Math.max(0, Math.floor(Number(count) || 1) - 1);
  const start = Math.max(0, Math.min(maxIndex, Math.round(Number(startIndex) || 0)));
  const segW = Math.max(20, Number(segmentWidth) || 60);
  const dx = Number(deltaX) || 0;
  const vx = Number(velocityX) || 0;
  const raw = Math.max(0, Math.min(maxIndex, start + dx / segW));
  let target = Math.round(raw);
  if (target === start && Math.abs(dx) >= 10) {
    if (vx >= 0.28) target = Math.min(maxIndex, start + 1);
    else if (vx <= -0.28) target = Math.max(0, start - 1);
  }
  return Math.max(0, Math.min(maxIndex, target));
}

/**
 * 比較前後帳務月份字串，回傳方向（1 = 往未來月、-1 = 往過去月、0 = 未變）。
 */
export function computeMonthSlideDirection(prevMonth, nextMonth) {
  const prev = String(prevMonth || '');
  const next = String(nextMonth || '');
  if (next > prev) return 1;
  if (next < prev) return -1;
  return 0;
}

/**
 * 決定單筆明細列的同步標籤：已同步時隱藏（回傳 null），僅待同步或失敗時提示。
 */
export function getTransactionSyncBadge(syncStatus) {
  if (syncStatus === SYNC_STATUS_REF.failed) {
    return { cls: ' is-failed', label: '失敗' };
  }
  if (syncStatus === SYNC_STATUS_REF.pending) {
    return { cls: ' is-pending', label: '待同步' };
  }
  return null;
}

/**
 * 推進 App Store iOS 26 液態水滴切換的阻尼彈簧物理狀態（含加減速細長／寬短形變）。
 */
export function stepDropletSpring(phys, dt = 1 / 60) {
  const stepDt = Math.min(0.032, Math.max(0.004, Number(dt) || 1 / 60));
  let x = Number(phys.x) || 0;
  let vx = Number(phys.vx) || 0;
  let swell = Math.max(0, Number(phys.swell) || 0);
  let vSwell = Number(phys.vSwell) || 0;
  let deform = Number(phys.deform) || 0;
  let vDeform = Number(phys.vDeform) || 0;
  const targetX = Number(phys.targetX) || 0;
  const dragTargetX = Number(phys.dragTargetX) || 0;
  const targetSwell = Number(phys.targetSwell) || 0;
  const dragging = Boolean(phys.dragging);

  const prevSpeed = Math.abs(vx);
  const fx = dragging
    ? (dragTargetX - x) * 320 - vx * 23
    : (targetX - x) * 95 - vx * 14.5;
  vx += fx * stepDt;
  x += vx * stepDt;

  const nextSpeed = Math.abs(vx);
  const speedAccel = (nextSpeed - prevSpeed) / stepDt;
  const targetDeform = Math.max(-1, Math.min(1, speedAccel / 16));
  const fDeform = (targetDeform - deform) * 190 - vDeform * 14.5;
  vDeform += fDeform * stepDt;
  deform = Math.max(-1, Math.min(1, deform + vDeform * stepDt));

  const desiredSwell = dragging
    ? 1
    : Math.min(1, Math.max(targetSwell, nextSpeed * 0.55));
  const fs = (desiredSwell - swell) * 150 - vSwell * 16.5;
  vSwell += fs * stepDt;
  swell = Math.max(0, swell + vSwell * stepDt);

  const settled =
    !dragging &&
    Math.abs(targetX - x) < 0.0015 &&
    Math.abs(vx) < 0.004 &&
    Math.abs(desiredSwell - swell) < 0.004 &&
    Math.abs(vSwell) < 0.004 &&
    Math.abs(deform) < 0.004 &&
    Math.abs(vDeform) < 0.006;

  if (settled) {
    return {
      ...phys,
      x: targetX,
      vx: 0,
      swell: 0,
      vSwell: 0,
      deform: 0,
      vDeform: 0,
      settled: true,
    };
  }

  return {
    ...phys,
    x,
    vx,
    swell,
    vSwell,
    deform,
    vDeform,
    settled: false,
  };
}

/**
 * 計算液態水滴切換每一幀的幾何與不透明度狀態：
 * 一旦啟動挖空（cutoutActive），水滴容器即刻維持不透明（lensOpacity === 1），
 * 防止按下第一幀尚未升滿前穿透顯示底部文字；邊框反光則由 rimOpacity 隨 swell 平滑淡入。
 */
export function computeDropletVisualState({
  x = 0,
  swell = 0,
  deform = 0,
  trackW = 220,
  trackH = 58,
  tabCount = 2,
  reducedMotion = false,
} = {}) {
  const safeTabCount = Math.max(1, Math.floor(Number(tabCount) || 2));
  const safeTrackW = Math.max(80, Number(trackW) || 220);
  const safeTrackH = Math.max(40, Number(trackH) || 58);
  const slotW = (safeTrackW - 8) / safeTabCount;
  const safeX = Number(x) || 0;
  const safeSwell = Math.max(0, Number(swell) || 0);
  const safeDeform = Math.max(-1, Math.min(1, Number(deform) || 0));
  const cy = safeTrackH / 2;
  const cx = 4 + slotW * (0.5 + safeX);

  if (reducedMotion || safeSwell <= 0.015) {
    return {
      active: false,
      cutoutActive: false,
      lensOpacity: 0,
      restOpacity: 1,
      rimOpacity: 0,
      x: safeX,
      swell: safeSwell,
      deform: 0,
      deformState: 'neutral',
      curW: slotW,
      curH: 50,
      cx,
      cy,
      lensLeft: 4 + slotW * safeX,
      lensTop: (safeTrackH - 50) / 2,
    };
  }

  const deformX = 1 + safeDeform * 0.15;
  const deformY = 1 - safeDeform * 0.14;
  const curW = slotW * (1 + safeSwell * 0.16) * deformX;
  const curH = 50 * (1 + safeSwell * 0.36) * deformY;
  const lensLeft = cx - curW / 2;
  const lensTop = cy - curH / 2;
  const deformState = safeDeform > 0.12 ? 'stretch' : safeDeform < -0.12 ? 'squash' : 'neutral';

  return {
    active: true,
    cutoutActive: true,
    lensOpacity: 1,
    restOpacity: Math.max(0, 1 - safeSwell * 2.2),
    rimOpacity: Math.min(1, Math.max(0, safeSwell * 1.45)),
    x: safeX,
    swell: safeSwell,
    deform: safeDeform,
    deformState,
    curW,
    curH,
    cx,
    cy,
    lensLeft,
    lensTop,
  };
}

/**
 * 計算頂部帳本大標題隨頁面捲動收合與漸進霧化幕狀態（方案 A）：
 * scrollTop >= 38px 視為進入收合態（大標題淡出、緊湊帳本膠囊進駐頂列）。
 */
export function computeHeaderCollapseState(scrollTop = 0, { reducedMotion = false } = {}) {
  const y = Math.max(0, Number(scrollTop) || 0);
  if (reducedMotion) {
    const collapsed = y >= 26;
    return {
      progress: collapsed ? 1 : 0,
      collapsed,
      largeOpacity: collapsed ? 0 : 1,
      largeTranslateY: 0,
      compactOpacity: collapsed ? 1 : 0,
      compactTranslateY: 0,
      compactScale: 1,
      curtainOpacity: collapsed ? 1 : 0.65,
    };
  }
  const progress = Math.max(0, Math.min(1, y / 52));
  const largeOpacity = Math.max(0, 1 - progress * 1.45);
  const largeTranslateY = Number((-progress * 18).toFixed(2));
  const compactProgress = Math.max(0, Math.min(1, (progress - 0.35) / 0.65));
  return {
    progress,
    collapsed: y >= 38,
    largeOpacity,
    largeTranslateY,
    compactOpacity: Number(compactProgress.toFixed(3)),
    compactTranslateY: Number(((1 - compactProgress) * 6).toFixed(2)),
    compactScale: Number((0.94 + compactProgress * 0.06).toFixed(3)),
    curtainOpacity: Number((0.65 + progress * 0.35).toFixed(3)),
  };
}

/**
 * 計算 Bottom Sheet 向下拖曳關閉仲裁狀態：
 * 支援頂部把手立即拖曳，或於內部捲動位於頂端時自表身任一處向下滑動關閉（水平滑動／內部捲動互不衝突）。
 */
const SHEET_DISMISS_AXIS_SLOPE = 1.15;
const SHEET_DISMISS_MAX_SCROLL_TOP = 1;

export function computeSheetDismissState({
  dy = 0,
  dx = 0,
  vy = 0,
  fromGrab = false,
  scrollTop = 0,
  dragging = false,
} = {}) {
  const numDy = Number(dy) || 0;
  const numDx = Number(dx) || 0;
  const numVy = Number(vy) || 0;
  const numScrollTop = Math.max(0, Number(scrollTop) || 0);
  const startThreshold = fromGrab ? 0 : 10;
  const makeDragResult = (rawDragY) => {
    const dragY = Math.max(0, rawDragY);
    const shouldDismiss = dragY > 85 || (dragY > 36 && numVy >= 0.45);
    return { action: 'drag', dragY, shouldDismiss };
  };

  if (dragging || fromGrab) {
    return makeDragResult(numDy - startThreshold);
  }
  if (Math.abs(numDx) > 10 && Math.abs(numDx) >= Math.abs(numDy)) {
    return { action: 'lockout', dragY: 0, shouldDismiss: false };
  }
  if (numDy < -6 && Math.abs(numDy) > Math.abs(numDx)) {
    return { action: 'lockout', dragY: 0, shouldDismiss: false };
  }
  if (numScrollTop > SHEET_DISMISS_MAX_SCROLL_TOP) {
    return { action: 'ignore', dragY: 0, shouldDismiss: false };
  }
  if (numDy >= startThreshold && numDy > Math.abs(numDx) * SHEET_DISMISS_AXIS_SLOPE) {
    return makeDragResult(numDy - startThreshold);
  }

  return { action: 'pending', dragY: 0, shouldDismiss: false };
}

export function shouldPreventSheetPullTouchMove({
  active = false,
  lockedOut = false,
  dragging = false,
  dy = 0,
  dx = 0,
  scrollTop = 0,
} = {}) {
  if (dragging) return true;
  if (!active || lockedOut) return false;
  if ((Number(scrollTop) || 0) > SHEET_DISMISS_MAX_SCROLL_TOP) return false;
  const numDy = Number(dy) || 0;
  const numDx = Number(dx) || 0;
  return numDy > 6 && numDy > Math.abs(numDx) * SHEET_DISMISS_AXIS_SLOPE;
}

export function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export const HAPTIC_PATTERNS = Object.freeze({
  light: 10,
  medium: 16,
  success: Object.freeze([10, 45, 14]),
  warning: Object.freeze([18, 35, 18]),
});

/**
 * 統一高頻操作觸覺回饋（Android 震動 API，iOS／減少動態模式下安全靜默略過）。
 */
export function triggerHaptic(
  kind = 'light',
  {
    navigatorObj = typeof navigator !== 'undefined' ? navigator : null,
    reducedMotion = prefersReducedMotion(),
  } = {},
) {
  if (reducedMotion || !navigatorObj || typeof navigatorObj.vibrate !== 'function') {
    return false;
  }
  const pattern = Object.prototype.hasOwnProperty.call(HAPTIC_PATTERNS, kind)
    ? HAPTIC_PATTERNS[kind]
    : HAPTIC_PATTERNS.light;
  try {
    navigatorObj.vibrate(Array.isArray(pattern) ? [...pattern] : pattern);
    return true;
  } catch {
    return false;
  }
}
