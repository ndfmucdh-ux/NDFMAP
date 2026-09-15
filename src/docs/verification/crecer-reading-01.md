# Verification — batch crecer-reading-01

Scope: Crecer reading surfaces (Devocionales, Biblia interactiva, Planes de lectura).

## Files migrated to `useLanguage` / `translations.js`
- `src/pages/Devocionales.jsx` — page copy, search, subscription, states, category tiles.
- `src/components/DevocionalCard.jsx` — CTA, share aria, localized category, keyboard-operable cover.
- `src/components/DevocionalModal.jsx` — dialog semantics, close/share aria, Spanish-source notice when `lang === 'en'`, `lang="es"` on body.
- `src/pages/BibliaPage.jsx` — tabs, navigation, chapter controls, verse action menu (aria + 44px targets), notes, share/QR, toasts, retry on load error, `lang` attribute on reading area follows selected version.
- `src/components/bible/BibleNavBar.jsx` — version/book/chapter buttons with aria labels + expanded state.
- `src/components/bible/BibleVersionModal.jsx` — dialog semantics, search aria, group headers, `aria-pressed` on active version.
- `src/pages/PlanesLectura.jsx` — featured cards, filters, counts (Intl number), progress bars (`role=progressbar`), CTAs, QR/share, empty state.
- `src/components/PlanDayView.jsx` — day stepper (`aria-current`), complete/next/listen labels, source notice for EN.

## Content policy
- Stored Spanish values (categories, levels, devotional bodies, plan days) are never rewritten; display labels use `localizeCategory` / `localizeLevel`.
- Spanish-authored bodies show `reading.sourceNotice` in EN and are tagged `lang="es"`.

## Parity
- `translationParity.esOnly` / `enOnly` → both empty for `reading`, `devotionals`, `bible`, `plans` namespaces.

## Still open
- Live switch/reload persistence and browser runtime checks: BLOCKED (no environment access) — hand to Testing Agent.
- Remaining Crecer routes (`/clases-discipulado`, `/rutas`, `/retos`, `/mentoria`, `/notas`) → next batch `crecer-growth-01`.