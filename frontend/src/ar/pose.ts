export interface Point2D {
  x: number;
  y: number;
}

export interface MarkerCorners {
  topLeftCorner: Point2D;
  topRightCorner: Point2D;
  bottomRightCorner: Point2D;
  bottomLeftCorner: Point2D;
}

/**
 * Marker-relative 2.5D pose estimate derived from 4 QR corner coordinates.
 * NOTE: This provides planar position, apparent distance scale, in-plane roll,
 * and a light foreshortening tilt approximation. It is NOT calibrated 6-DoF PnP.
 */
export interface MarkerPose {
  /** Normalized device coordinates in [-1, 1] matching Three.js camera space */
  ndcX: number;
  ndcY: number;
  /** Apparent marker size as a fraction of viewport min dimension */
  relativeSize: number;
  /** In-plane roll angle in radians (matches QR top edge tilt) */
  rollRad: number;
  /** Subtle horizontal foreshortening tilt approximation in radians */
  yawApproxRad: number;
  /** Subtle vertical foreshortening tilt approximation in radians */
  pitchApproxRad: number;
  /** Pixel centroid on the displayed viewport */
  centerPx: Point2D;
  /** Timestamp (ms) when this sample was captured */
  capturedAtMs: number;
}

function dist(a: Point2D, b: Point2D): number {
  return Math.hypot(b.x - a.x, b.y - a.y);
}

/**
 * Maps a point inside a sampled frame (frameW x frameH) to a CSS `object-cover`
 * viewport (viewW x viewH) so the 3D overlay aligns with the visible video pixels.
 */
export function mapFramePointToViewport(
  pt: Point2D,
  frameW: number,
  frameH: number,
  viewW: number,
  viewH: number,
): Point2D {
  if (frameW <= 0 || frameH <= 0 || viewW <= 0 || viewH <= 0) return { x: viewW / 2, y: viewH / 2 };
  const frameAspect = frameW / frameH;
  const viewAspect = viewW / viewH;

  let renderW = viewW;
  let renderH = viewH;
  let offsetX = 0;
  let offsetY = 0;

  if (frameAspect > viewAspect) {
    // Frame is wider than viewport: cropped left/right
    renderH = viewH;
    renderW = viewH * frameAspect;
    offsetX = (renderW - viewW) / 2;
  } else {
    // Frame is taller than viewport: cropped top/bottom
    renderW = viewW;
    renderH = viewW / frameAspect;
    offsetY = (renderH - viewH) / 2;
  }

  return {
    x: (pt.x / frameW) * renderW - offsetX,
    y: (pt.y / frameH) * renderH - offsetY,
  };
}

export function estimateMarkerPose(
  corners: MarkerCorners,
  frameW: number,
  frameH: number,
  viewW: number,
  viewH: number,
  capturedAtMs: number = Date.now(),
): MarkerPose {
  const tl = mapFramePointToViewport(corners.topLeftCorner, frameW, frameH, viewW, viewH);
  const tr = mapFramePointToViewport(corners.topRightCorner, frameW, frameH, viewW, viewH);
  const br = mapFramePointToViewport(corners.bottomRightCorner, frameW, frameH, viewW, viewH);
  const bl = mapFramePointToViewport(corners.bottomLeftCorner, frameW, frameH, viewW, viewH);

  const centerPx = {
    x: (tl.x + tr.x + br.x + bl.x) / 4,
    y: (tl.y + tr.y + br.y + bl.y) / 4,
  };

  const ndcX = viewW > 0 ? (centerPx.x / viewW) * 2 - 1 : 0;
  const ndcY = viewH > 0 ? -((centerPx.y / viewH) * 2 - 1) : 0;

  const topEdge = dist(tl, tr);
  const bottomEdge = dist(bl, br);
  const leftEdge = dist(tl, bl);
  const rightEdge = dist(tr, br);
  const avgSide = (topEdge + bottomEdge + leftEdge + rightEdge) / 4;
  const minViewDim = Math.max(1, Math.min(viewW, viewH));
  const relativeSize = Math.max(0.08, Math.min(1.1, avgSide / minViewDim));

  // In-plane roll angle (negated for Three.js right-handed +Y-up space)
  const rollRad = -Math.atan2(tr.y - tl.y, tr.x - tl.x);

  // Light foreshortening approximation clamped to [-0.45, 0.45] rad
  const hDiff = (rightEdge - leftEdge) / Math.max(1, rightEdge + leftEdge);
  const vDiff = (topEdge - bottomEdge) / Math.max(1, topEdge + bottomEdge);
  const yawApproxRad = Math.max(-0.45, Math.min(0.45, hDiff * 1.4));
  const pitchApproxRad = Math.max(-0.45, Math.min(0.45, vDiff * 1.4));

  return {
    ndcX,
    ndcY,
    relativeSize,
    rollRad,
    yawApproxRad,
    pitchApproxRad,
    centerPx,
    capturedAtMs,
  };
}

function lerpAngle(prev: number, next: number, alpha: number): number {
  let diff = next - prev;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return prev + diff * alpha;
}

export function smoothPose(prev: MarkerPose | null, next: MarkerPose, alpha = 0.28): MarkerPose {
  if (!prev) return next;
  return {
    ndcX: prev.ndcX + (next.ndcX - prev.ndcX) * alpha,
    ndcY: prev.ndcY + (next.ndcY - prev.ndcY) * alpha,
    relativeSize: prev.relativeSize + (next.relativeSize - prev.relativeSize) * alpha,
    rollRad: lerpAngle(prev.rollRad, next.rollRad, alpha),
    yawApproxRad: lerpAngle(prev.yawApproxRad, next.yawApproxRad, alpha),
    pitchApproxRad: lerpAngle(prev.pitchApproxRad, next.pitchApproxRad, alpha),
    centerPx: {
      x: prev.centerPx.x + (next.centerPx.x - prev.centerPx.x) * alpha,
      y: prev.centerPx.y + (next.centerPx.y - prev.centerPx.y) * alpha,
    },
    capturedAtMs: next.capturedAtMs,
  };
}

export const TRACKING_LOSS_MS = 900;

export function isTrackingFresh(
  lastSeenMs: number | null,
  nowMs: number,
  timeoutMs: number = TRACKING_LOSS_MS,
): boolean {
  if (lastSeenMs === null) return false;
  return nowMs - lastSeenMs <= timeoutMs;
}
