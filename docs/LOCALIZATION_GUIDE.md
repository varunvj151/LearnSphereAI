# English & Tamil Localisation Guide

## Architecture
- **Dictionary:** [translations.ts](file:///c:/projects/LearnSphereAI/frontend/src/i18n/translations.ts) holds `translations.en` and `translations.ta` with identical keys (enforced by [i18n.test.ts](file:///c:/projects/LearnSphereAI/backend/i18n.test.ts)).
- **Provider:** [I18nContext.tsx](file:///c:/projects/LearnSphereAI/frontend/src/i18n/I18nContext.tsx) persists the active locale in `localStorage` (`ls_locale_v1`) and updates `document.documentElement.lang`.
- **Fonts:** `Noto Sans Tamil` is loaded in [index.html](file:///c:/projects/LearnSphereAI/frontend/index.html) and included in the root font stack in [style.css](file:///c:/projects/LearnSphereAI/frontend/src/style.css).

## Translated Scope (Honest Coverage)
- **Fully translated (EN & TA):** Navigation (sidebar, topbar, mobile bottom nav), language switcher, skip link, onboarding wizard, learning preferences page, dashboard hero, stats labels, onboarding prompt, pathway heading, search placeholder, and main buttons.
- **Intentionally kept in English (scientific clarity / future expansion):** Deep anatomical prose inside `heartAnatomy.ts`, Heart Pre/Post questions, and lesson body paragraphs keep English terminology so medical/STEM terms remain unambiguous. Translating full lesson prose with educator review is a planned post-v1 enhancement.
