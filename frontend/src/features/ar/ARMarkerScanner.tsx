import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import jsQR from 'jsqr';
import {
  ArrowRight,
  Bot,
  CameraOff,
  Lock,
  Pause,
  Play,
  RotateCcw,
  Tag,
  Unlock,
  X,
} from 'lucide-react';
import {
  checkARCameraSupport,
  findARExperienceByPayload,
  type ARExperience,
} from '../../ar/registry';
import {
  estimateMarkerPose,
  isTrackingFresh,
  mapFramePointToViewport,
  smoothPose,
  TRACKING_LOSS_MS,
  type MarkerPose,
} from '../../ar/pose';
import { ARMarkerOverlay } from './ARMarkerOverlay';

type ScannerState =
  | 'requesting'
  | 'scanning'
  | 'tracking'
  | 'lost'
  | 'permission-denied'
  | 'unavailable'
  | 'unsupported';

interface Props {
  onExit: () => void;
}

export default function ARMarkerScanner({ onExit }: Props) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const sampleCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const quadCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number>(0);

  const poseRef = useRef<MarkerPose | null>(null);
  const lastSeenRef = useRef<number | null>(null);
  const detectedRef = useRef<ARExperience | null>(null);

  const [state, setState] = useState<ScannerState>('requesting');
  const [errorMsg, setErrorMsg] = useState('');
  const [detected, setDetected] = useState<ARExperience | null>(null);
  const [pose, setPose] = useState<MarkerPose | null>(null);
  const [trackingPaused, setTrackingPaused] = useState(false);
  const [lockToCenter, setLockToCenter] = useState(false);
  const [showAnnotations, setShowAnnotations] = useState(true);
  const [unknownCode, setUnknownCode] = useState<string | null>(null);

  const clearQuadCanvas = useCallback(() => {
    const qc = quadCanvasRef.current;
    if (!qc) return;
    const ctx = qc.getContext('2d');
    ctx?.clearRect(0, 0, qc.width, qc.height);
  }, []);

  const stopCamera = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    clearQuadCanvas();
  }, [clearQuadCanvas]);

  useEffect(() => {
    let cancelled = false;
    const support = checkARCameraSupport();
    if (!support.supported) {
      setState('unsupported');
      setErrorMsg(support.reason || 'Camera not supported in this browser.');
      return () => stopCamera();
    }

    async function start() {
      setState('requesting');
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        const video = videoRef.current;
        if (!video) return;
        video.srcObject = stream;
        await video.play();
        if (!cancelled) setState('scanning');
      } catch (err) {
        if (cancelled) return;
        const name = err instanceof DOMException ? err.name : '';
        if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
          setState('permission-denied');
          setErrorMsg('Camera permission was denied. Allow camera access in your browser settings to scan markers.');
        } else {
          setState('unavailable');
          setErrorMsg('No camera is available or it is already in use by another app.');
        }
      }
    }

    start();
    return () => {
      cancelled = true;
      stopCamera();
    };
  }, [stopCamera]);

  // Continuous marker scanning & 2.5D pose tracking loop (~15 fps)
  useEffect(() => {
    const canRun =
      (state === 'scanning' || state === 'tracking' || state === 'lost') && !trackingPaused;
    if (!canRun) return;

    let lastScan = 0;
    const tick = (time: number) => {
      rafRef.current = requestAnimationFrame(tick);
      if (time - lastScan < 66) return;
      lastScan = time;

      const video = videoRef.current;
      const sampleCanvas = sampleCanvasRef.current;
      const quadCanvas = quadCanvasRef.current;
      const container = containerRef.current;
      if (!video || !sampleCanvas || !container || video.readyState < 2) return;

      const frameW = 480;
      const frameH = Math.round((video.videoHeight / (video.videoWidth || 1)) * frameW) || 360;
      if (sampleCanvas.width !== frameW || sampleCanvas.height !== frameH) {
        sampleCanvas.width = frameW;
        sampleCanvas.height = frameH;
      }
      const viewW = container.clientWidth || 640;
      const viewH = container.clientHeight || 480;
      if (quadCanvas && (quadCanvas.width !== viewW || quadCanvas.height !== viewH)) {
        quadCanvas.width = viewW;
        quadCanvas.height = viewH;
      }

      const ctx = sampleCanvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) return;
      ctx.drawImage(video, 0, 0, frameW, frameH);
      const imageData = ctx.getImageData(0, 0, frameW, frameH);
      const code = jsQR(imageData.data, frameW, frameH, { inversionAttempts: 'dontInvert' });
      const nowMs = Date.now();

      if (code?.data && code.location) {
        const exp = findARExperienceByPayload(code.data);
        if (exp) {
          setUnknownCode(null);
          if (detectedRef.current?.id !== exp.id) {
            detectedRef.current = exp;
            setDetected(exp);
            poseRef.current = null;
          }

          const rawPose = estimateMarkerPose(code.location, frameW, frameH, viewW, viewH, nowMs);
          const smoothed = smoothPose(poseRef.current, rawPose, 0.28);
          poseRef.current = smoothed;
          lastSeenRef.current = nowMs;
          setPose(smoothed);
          setState('tracking');

          // Draw real detected QR corner quad on viewport overlay
          if (quadCanvas) {
            const qctx = quadCanvas.getContext('2d');
            if (qctx) {
              qctx.clearRect(0, 0, viewW, viewH);
              const pts = [
                code.location.topLeftCorner,
                code.location.topRightCorner,
                code.location.bottomRightCorner,
                code.location.bottomLeftCorner,
              ].map((pt) => mapFramePointToViewport(pt, frameW, frameH, viewW, viewH));
              qctx.strokeStyle = 'rgba(52, 211, 153, 0.9)';
              qctx.lineWidth = 3;
              qctx.beginPath();
              qctx.moveTo(pts[0].x, pts[0].y);
              for (let i = 1; i < pts.length; i += 1) qctx.lineTo(pts[i].x, pts[i].y);
              qctx.closePath();
              qctx.stroke();
            }
          }
          return;
        }
        setUnknownCode(code.data.slice(0, 60));
      }

      // No registered marker in this frame — clear corner quad & check tracking-loss timeout
      clearQuadCanvas();
      if (detectedRef.current && !isTrackingFresh(lastSeenRef.current, nowMs, TRACKING_LOSS_MS)) {
        setState('lost');
      }
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
    };
  }, [state, trackingPaused, clearQuadCanvas]);

  const handleExit = () => {
    stopCamera();
    onExit();
  };

  const handleReset = () => {
    detectedRef.current = null;
    poseRef.current = null;
    lastSeenRef.current = null;
    setDetected(null);
    setPose(null);
    setUnknownCode(null);
    setTrackingPaused(false);
    setLockToCenter(false);
    clearQuadCanvas();
    setState('scanning');
  };

  const isTracking = state === 'tracking';

  return (
    <div
      ref={containerRef}
      className="relative flex h-[540px] w-full flex-col overflow-hidden rounded-3xl border border-slate-300 bg-slate-950 shadow-xl sm:h-[620px]"
    >
      {/* Live Camera Feed */}
      <video ref={videoRef} playsInline muted className="h-full w-full object-cover" />
      <canvas ref={sampleCanvasRef} className="hidden" />
      {/* Detected marker corner outline */}
      <canvas ref={quadCanvasRef} className="pointer-events-none absolute inset-0 z-[5]" />

      {/* Marker-anchored 3D GLB Overlay */}
      {detected && (
        <ARMarkerOverlay
          experience={detected}
          showAnnotations={showAnnotations}
          pose={pose}
          isTracking={isTracking}
          lockToCenter={lockToCenter}
        />
      )}

      {/* Scanning / Re-acquiring Reticle */}
      {(state === 'scanning' || (state === 'lost' && !lockToCenter)) && !trackingPaused && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div
            className={`relative h-52 w-52 rounded-3xl border-2 shadow-[0_0_0_9999px_rgba(2,6,23,0.3)] sm:h-64 sm:w-64 ${
              state === 'lost' ? 'border-amber-400/90' : 'border-indigo-400/90'
            }`}
          >
            <div className="absolute inset-x-0 -bottom-9 text-center text-xs font-semibold text-white">
              {state === 'lost'
                ? 'Tracking lost — point back at the marker'
                : 'Point camera at a LearnSphere printable marker'}
            </div>
          </div>
        </div>
      )}

      {/* Top Controls Bar */}
      <div className="absolute left-3 right-3 top-3 z-20 flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-2 rounded-full bg-slate-900/80 px-3 py-1.5 text-[11px] font-semibold text-white backdrop-blur-md">
          <span
            className={`h-2 w-2 rounded-full ${
              isTracking
                ? 'bg-emerald-400'
                : state === 'lost'
                  ? 'bg-amber-400'
                  : state === 'scanning'
                    ? 'animate-pulse bg-indigo-400'
                    : 'bg-rose-400'
            }`}
          />
          {state === 'requesting' && 'Requesting camera…'}
          {state === 'scanning' && (trackingPaused ? 'Tracking paused' : 'Scanning for marker…')}
          {state === 'tracking' && detected && `Tracking: ${detected.title}`}
          {state === 'lost' && (lockToCenter ? 'View locked (marker lost)' : 'Marker lost — re-acquiring…')}
          {(state === 'permission-denied' || state === 'unavailable' || state === 'unsupported') &&
            'Camera unavailable'}
        </span>

        <div className="flex flex-wrap items-center gap-1.5">
          {detected && (
            <>
              <button
                type="button"
                onClick={() => setLockToCenter((v) => !v)}
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-semibold backdrop-blur-md transition ${
                  lockToCenter
                    ? 'bg-indigo-600 text-white'
                    : 'bg-white/15 text-white hover:bg-white/25'
                }`}
                title="Lock 3D model to screen center for easy reading"
              >
                {lockToCenter ? <Unlock size={12} /> : <Lock size={12} />}
                {lockToCenter ? 'Follow marker' : 'Lock view'}
              </button>
              <button
                type="button"
                onClick={() => setShowAnnotations((v) => !v)}
                className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1.5 text-[11px] font-semibold text-white backdrop-blur-md hover:bg-white/25"
              >
                <Tag size={12} />
                {showAnnotations ? 'Hide label' : 'Show label'}
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1.5 text-[11px] font-semibold text-white backdrop-blur-md hover:bg-white/25"
              >
                <RotateCcw size={12} />
                Reset
              </button>
            </>
          )}
          {(state === 'scanning' || state === 'tracking' || state === 'lost') && (
            <button
              type="button"
              onClick={() => setTrackingPaused((p) => !p)}
              className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1.5 text-[11px] font-semibold text-white backdrop-blur-md hover:bg-white/25"
            >
              {trackingPaused ? <Play size={12} /> : <Pause size={12} />}
              {trackingPaused ? 'Resume' : 'Pause'}
            </button>
          )}
          <button
            type="button"
            onClick={handleExit}
            className="inline-flex items-center gap-1 rounded-full bg-rose-600/90 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-rose-700"
          >
            <X size={13} />
            Exit AR
          </button>
        </div>
      </div>

      {/* Unknown QR Warning */}
      {state === 'scanning' && unknownCode && (
        <div className="absolute inset-x-4 bottom-4 z-20 rounded-xl border border-amber-300/40 bg-amber-950/90 px-3.5 py-2 text-xs text-amber-100 backdrop-blur-md">
          Marker detected, but not registered in LearnSphere AI:{' '}
          <code className="font-mono">{unknownCode}</code>
        </div>
      )}

      {/* Detected / Tracking Action Card */}
      {detected && (
        <div className="absolute inset-x-3 bottom-3 z-20 rounded-2xl border border-white/15 bg-slate-900/85 p-4 text-white backdrop-blur-md sm:inset-x-5 sm:bottom-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                {lockToCenter
                  ? 'Locked view · manual inspection'
                  : isTracking
                    ? '2.5D Marker-anchored tracking active'
                    : 'Marker lost — model hidden'}
              </p>
              <h3 className="mt-0.5 text-base font-extrabold">{detected.title}</h3>
              <p className="mt-0.5 text-[11px] text-slate-300">
                Follows marker position, distance scale &amp; roll (not full 6-DoF SLAM).
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                to={detected.lessonRoute}
                onClick={stopCamera}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-indigo-500"
              >
                Open 3D Lesson
                <ArrowRight size={13} />
              </Link>
              <Link
                to={detected.tutorRoute}
                onClick={stopCamera}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-3.5 py-2 text-xs font-bold text-white hover:bg-white/25"
              >
                <Bot size={13} />
                Ask AI Tutor
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Error / Permission Fallback */}
      {(state === 'permission-denied' || state === 'unavailable' || state === 'unsupported') && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-slate-950/95 px-6 text-center text-white">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-500/20 text-rose-300">
            <CameraOff size={28} />
          </div>
          <h3 className="mt-4 text-lg font-extrabold">Camera AR unavailable</h3>
          <p className="mt-1.5 max-w-md text-xs leading-relaxed text-slate-300">{errorMsg}</p>
          <div className="mt-5 flex flex-wrap justify-center gap-2.5">
            <Link to="/lesson/human-heart" onClick={stopCamera} className="ls-btn-primary text-xs">
              Open 3D Human Heart Lab
              <ArrowRight size={14} />
            </Link>
            <button
              type="button"
              onClick={handleExit}
              className="ls-btn-secondary !bg-white/10 !text-white !border-white/20 text-xs"
            >
              Back to Scan Hub
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
