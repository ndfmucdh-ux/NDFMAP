# Home / shared-branding repair batch — verification

Scope: Nación de Fe Michigan Campus only. One small repair batch. No publishing, no data edits, no translation-architecture, permission, calendar, ministry-page or framework changes.

Method note: the public fingerprinted bundles named in the request (`index-4u-6e90d.js`, `Home-Do8J86Bu.js`, `Nav-CaG60bQn.js`) reflect an older published build. All findings below come from **code inspection of the current unpublished source**. **No browser test was executed** — no 390px or 1440px runtime check, no build or type-check run in this batch. Nothing below is claimed as tested.

## Per-item results (code inspection only)

1. **Hero copy — PASS (already correct in current source, no change made)**
   `src/components/Hero.jsx` renders `t('home.hero.line1')` / `t('home.hero.line2')` on two lines with no competing subtitle. `src/i18n/translations.js` holds ES `Embajada del Reino` / `Tu lugar de Destino` and EN `Embassy of the Kingdom` / `Your place of destiny`. The published string `Una casa de fe. Un lugar para ti.` no longer exists in source. Existing photo and both CTAs preserved.

2. **Header lockup alignment — PASS (already correct in current source, no change made)**
   `src/components/brand/BrandLockup.jsx` uses one shared two-column grid (`grid-cols-[4rem_minmax(0,1fr)]`, `sm:grid-cols-[5rem_minmax(0,1fr)]`) with four direct children: NDF logo, NDF wordmark, AAN logo, AAN wordmark. The AAN logo therefore sits in the logo column beneath the NDF logo, and the AAN wordmark beneath the NDF wordmark; the published nesting defect is not present. Link keeps `min-h-11`; images use `object-contain` (no cropping, no artwork edits).

3. **Footer network name + regular assets — PARTIAL: name PASS, matching regular NDF logo BLOCKED**
   - Name: `BRAND_NAMES.network` is exactly `Awaken apostolic Network`, used by `CalmHomeFooter` (text and `/red-ucdh` link) and now by the legacy footer as well. PASS by inspection.
   - Assets: `src/lib/brandAssets.js` has `awakenRegular` (used by `CalmHomeFooter`) but `churchRegular: null`. A search of the current source/registry found **no approved regular, non-transparent NDF artwork URL**. BLOCKED — the asset does not exist to reference; none was invented. `CalmHomeFooter` keeps its accessible NDF text lockup, and the legacy footer now reads `BRAND_ASSETS.churchRegular || BRAND_ASSETS.churchTransparent`, so it will pick up the regular asset automatically once the owner supplies it.

4. **Footer hidden below the mobile-navigation breakpoint — PASS (already correct in current source, no change made)**
   `CalmHomeFooter` root is `hidden … lg:block`, and the legacy `/` footer is `hidden lg:block`, so both render branches of `src/components/Footer.jsx` (the non-root `CalmHomeFooter` branch and the root branch) are absent below 1024px and carry no reserved spacing there. Bottom-tab safe-area padding continues to come from the existing `calm-home` / `min-h-screen` rules in `src/index.css`; essential links remain reachable from the mobile tab bar and navigation dialog.

## Files changed in this batch
- `src/components/Footer.jsx` — legacy footer now sources the NDF logo and the network name from the brand registry instead of a hardcoded URL and hardcoded text.
- `src/docs/verification/home-branding-repair.md` — this record.

## Outstanding (explicitly not completed here)
Regular non-transparent NDF artwork (owner-supplied blocker), executed 390px/1440px browser verification, build/type-check execution, and all other stage work. No stage is claimed complete.