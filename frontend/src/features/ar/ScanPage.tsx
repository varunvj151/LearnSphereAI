import { lazy, Suspense, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Box,
  Camera,
  CheckCircle2,
  Download,
  Info,
  ScanLine,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { arExperiences, checkARCameraSupport } from '../../ar/registry';
import { ErrorBoundary } from '../../components/ErrorBoundary';

const LazyScanner = lazy(() => import('./ARMarkerScanner'));

export function ScanPage() {
  const [scannerOpen, setScannerOpen] = useState(false);
  const support = checkARCameraSupport();

  const readyExperiences = arExperiences.filter((e) => e.status === 'ready');
  const plannedExperiences = arExperiences.filter((e) => e.status === 'planned');

  return (
    <div className="ls-animate-in space-y-6">
      {/* Live Camera Scanner Mode */}
      {scannerOpen ? (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900">Scan-to-Learn AR Scanner</h1>
              <p className="text-xs text-slate-500">
                Registered 2D marker tracking · Camera stops automatically when you exit.
              </p>
            </div>
          </div>
          <ErrorBoundary fallbackTitle="AR Scanner could not initialize">
            <Suspense
              fallback={
                <div className="flex h-[540px] flex-col items-center justify-center gap-3 rounded-3xl bg-slate-950 text-white">
                  <div className="h-8 w-8 animate-spin rounded-full border-2 border-indigo-400/30 border-t-indigo-200" />
                  <p className="text-xs font-semibold">Loading camera &amp; marker engine…</p>
                </div>
              }
            >
              <LazyScanner onExit={() => setScannerOpen(false)} />
            </Suspense>
          </ErrorBoundary>
        </div>
      ) : (
        <>
          {/* Hero */}
          <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 p-6 text-white shadow-lg sm:p-8">
            <div className="relative grid gap-6 lg:grid-cols-3 lg:items-center">
              <div className="lg:col-span-2">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold text-indigo-100">
                  <ScanLine size={13} />
                  Marker-Based WebAR · Single Engine
                </span>
                <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
                  Scan-to-Learn AR
                </h1>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-indigo-100/85">
                  Connect printed educational cards directly to interactive 3D models. Point your camera at a supported LearnSphere marker to load the real <strong>Human Heart</strong> or <strong>Planet Earth</strong> model and open its full lesson.
                </p>

                <div className="mt-5 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => setScannerOpen(true)}
                    className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-indigo-950 shadow-sm transition hover:bg-indigo-50"
                  >
                    <Camera size={16} />
                    Open AR Scanner
                  </button>
                  <Link
                    to="/lesson/human-heart"
                    className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20"
                  >
                    <Box size={16} />
                    Open 3D Heart Fallback
                  </Link>
                </div>
              </div>

              <div className="rounded-2xl border border-white/15 bg-white/10 p-4 text-xs backdrop-blur-sm">
                <div className="flex items-center gap-2 font-bold text-white">
                  <Smartphone size={15} className="text-indigo-200" />
                  Browser Readiness Check
                </div>
                <ul className="mt-3 space-y-2 text-indigo-100/90">
                  <li className="flex items-center gap-2">
                    <span
                      className={`h-2 w-2 rounded-full ${
                        support.isSecureContext ? 'bg-emerald-400' : 'bg-rose-400'
                      }`}
                    />
                    {support.isSecureContext ? 'Secure context (HTTPS/localhost)' : 'Requires HTTPS or localhost'}
                  </li>
                  <li className="flex items-center gap-2">
                    <span
                      className={`h-2 w-2 rounded-full ${
                        support.supported ? 'bg-emerald-400' : 'bg-amber-400'
                      }`}
                    />
                    {support.supported ? 'Camera API available' : 'Camera API unavailable'}
                  </li>
                  <li className="flex items-center gap-2">
                    <ShieldCheck size={13} className="text-emerald-300" />
                    Camera stops immediately on exit
                  </li>
                </ul>
              </div>
            </div>
          </section>

          {/* Honest Scope Banner */}
          <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-xs leading-relaxed text-amber-950">
            <Info size={16} className="mt-0.5 shrink-0 text-amber-700" />
            <div>
              <strong>Honest capability note:</strong> This scanner performs{' '}
              <strong>registered 2D marker recognition</strong> (using <code>jsQR</code> + live Three.js GLB overlay). It does <strong>not</strong> perform unrestricted real-world 3D object recognition. For surface placement on ARCore/ARKit phones, open the Planet Earth lesson and tap the native <code>model-viewer</code> AR button.
            </div>
          </div>

          {/* Printable Markers & Ready AR Experiences */}
          <section>
            <h2 className="text-lg font-extrabold text-slate-900">
              Available AR Experiences &amp; Printable Markers
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Display a marker on another screen or print it on paper, then click <strong>Open AR Scanner</strong> to test detection live.
            </p>

            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {readyExperiences.map((exp) => (
                <article key={exp.id} className="ls-card flex flex-col gap-4 p-5 sm:flex-row">
                  <div className="flex shrink-0 flex-col items-center rounded-2xl border border-slate-200 bg-white p-3">
                    <img
                      src={exp.markerAsset}
                      alt={`Printable AR marker for ${exp.title}`}
                      className="h-32 w-32 rounded-lg"
                    />
                    <a
                      href={exp.markerAsset}
                      download={`${exp.lessonId}-marker.svg`}
                      className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-indigo-700 hover:underline"
                    >
                      <Download size={12} />
                      Download SVG
                    </a>
                  </div>

                  <div className="flex min-w-0 flex-1 flex-col justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="ls-pill bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <CheckCircle2 size={11} />
                          Ready
                        </span>
                        <span className="ls-pill bg-slate-100 text-slate-700">{exp.subject}</span>
                      </div>
                      <h3 className="mt-2 text-lg font-extrabold text-slate-900">{exp.title}</h3>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600">
                        {exp.description}
                      </p>
                      <p className="mt-1.5 font-mono text-[10px] text-slate-400">
                        Payload: {exp.markerPayload}
                      </p>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setScannerOpen(true)}
                        className="ls-btn-primary !px-3.5 !py-2 text-xs"
                      >
                        <Camera size={13} />
                        Scan now
                      </button>
                      <Link
                        to={exp.lessonRoute}
                        className="ls-btn-secondary !px-3.5 !py-2 text-xs"
                      >
                        Open 3D Lesson
                        <ArrowRight size={13} />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* How It Works + Planned MindAR Image Targets */}
          <div className="grid gap-4 lg:grid-cols-2">
            <section className="ls-card p-5">
              <h2 className="text-sm font-extrabold text-slate-900">How to scan</h2>
              <ol className="mt-3 space-y-2 text-xs text-slate-700">
                <li className="flex gap-2">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-[10px] font-bold text-indigo-700">
                    1
                  </span>
                  <span>Print the marker SVG above or open it on a second phone/laptop screen.</span>
                </li>
                <li className="flex gap-2">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-[10px] font-bold text-indigo-700">
                    2
                  </span>
                  <span>Tap <strong>Open AR Scanner</strong> and allow camera permission when prompted.</span>
                </li>
                <li className="flex gap-2">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-[10px] font-bold text-indigo-700">
                    3
                  </span>
                  <span>Hold the marker flat inside the frame with steady lighting until the 3D model loads.</span>
                </li>
                <li className="flex gap-2">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-[10px] font-bold text-indigo-700">
                    4
                  </span>
                  <span>Jump directly into the interactive lesson or AI tutor — the camera releases automatically.</span>
                </li>
              </ol>
            </section>

            <section className="ls-card p-5">
              <h2 className="text-sm font-extrabold text-slate-900">Planned AR Expansion</h2>
              <p className="mt-1 text-xs text-slate-500">
                The reusable <code>arExperiences</code> registry supports adding future subjects without rewriting the scanner.
              </p>
              <ul className="mt-3 space-y-2 text-xs">
                {plannedExperiences.map((exp) => (
                  <li
                    key={exp.id}
                    className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-3"
                  >
                    <p className="font-bold text-slate-800">{exp.title} ({exp.targetType})</p>
                    <p className="mt-0.5 text-slate-600">{exp.description}</p>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </>
      )}
    </div>
  );
}
