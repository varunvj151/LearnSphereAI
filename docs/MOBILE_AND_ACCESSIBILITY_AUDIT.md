# Mobile & Accessibility Audit

## Improvements Applied
- **Skip-to-content link** added in [AppShell.tsx](file:///c:/projects/LearnSphereAI/frontend/src/components/AppShell.tsx) targeting `<main id="main-content">`.
- **Active route semantics:** Mobile bottom navigation uses `aria-current="page"` and `min-w-[56px]` touch targets.
- **Language attribute:** `document.documentElement.lang` updates dynamically between `en` and `ta`.
- **Focus rings:** Global `*:focus-visible` indigo outline in [style.css](file:///c:/projects/LearnSphereAI/frontend/src/style.css).
- **Responsive 3D & AR:** Both `HeartViewer3D` and `ARMarkerScanner` use `ResizeObserver` and responsive height breakpoints (`h-[480px] lg:h-[580px]`).

## Pending Manual Verification
- Automated checks confirm TypeScript, bundle, and unit tests.
- Manual testing with a screen reader (NVDA/TalkBack), iOS Safari, and physical Android Chrome (touch orbit + camera AR) remains pending.
