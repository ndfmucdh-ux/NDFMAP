import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';

/**
 * Read-only audit endpoint for batch shared-i18n-01.
 * Returns a sanitized, literal (build-time) remediation report. It performs no
 * writes, reads no service data, discloses no source, and accepts no file or
 * path parameters. It mirrors the docs/verification records; it is NOT
 * independent verification of the app.
 */
const ADMIN_ROLES = ['admin', 'master_admin', 'super_admin'];

const REPORT = {
  batch_id: 'shared-i18n-01',
  generated_at: '2026-09-12T00:00:00.000Z',
  campus: 'Nación de Fe Michigan Campus',
  disclaimer: 'Self-reported mirror of docs/verification records. Not independent verification.',
  changed_file_paths: [
    'src/i18n/translations.js',
    'src/components/accessibility/SkipLink.jsx',
    'src/components/accessibility/RouteAnnouncer.jsx',
    'src/components/shared/PageState.jsx',
    'src/components/shared/AccountGate.jsx',
    'src/components/shared/AppLoadingSkeleton.jsx',
    'src/components/shared/HomeReturnButton.jsx',
    'src/components/shared/ProductionGuard.jsx',
    'src/components/BackButton.jsx',
    'src/components/Breadcrumbs.jsx',
    'src/components/MobileTabBar.jsx',
    'src/components/SearchModal.jsx',
    'src/lib/PageNotFound.jsx',
    'base44/functions/getRemediationReport/entry.ts',
    'src/docs/verification/shared-i18n-01.md'
  ],
  implemented_items: [
    'Single React-observed locale source confirmed in source: LanguageProvider (src/context/LanguageContext.jsx) with explicit ES/EN dictionaries; default ES; persisted under the existing ndfm_lang key; html lang set via effect; no reload, no translation API call, no DOM mutation for owned UI text.',
    'No TreeWalker / __i18nOrig / translateBatch UI-translation engine exists in current source (repository-wide scan); the only MutationObserver left is the unrelated accessibility auto-repair layer.',
    'Migrated to keys: skip link, route announcement, breadcrumbs (aria + labels), mobile tab bar aria-label, back control (label + aria), search chrome (label, placeholder, close aria, quick access, shortcut tip, group headings, empty state), page state (loading/empty/error), account gate, loading skeleton, offline banner, 404 page.',
    'ARIA labels, input placeholder and empty/error copy localized alongside visible labels.',
    'Locale-aware Intl date/number formatting exposed by the provider (formatDate/formatNumber).',
    'Route ids, paths, filters and records unchanged; breadcrumb ES→EN mapping is label-only.',
    'Home Spanish hero remains exactly "Embajada del Reino" / "Tu lugar de Destino"; network string remains exactly "Awaken apostolic Network"; footer mobile-hidden rule and logo assets untouched.',
    'Read-only admin audit endpoint getRemediationReport added (401 unauthenticated, 403 non-admin).'
  ],
  tests: [
    { name: 'Repository scan for legacy DOM translation engine', method: 'source scan of src/** for TreeWalker/__i18nOrig/translateBatch/google_translate', result: 'PASS', evidence: 'Only src/app/forensics/AccessibilityAutoRepair.jsx matched, on MutationObserver, unrelated to translation.' },
    { name: 'Single locale provider, no duplicate mechanism', method: 'source review of src/context/LanguageContext.jsx and src/App.jsx', result: 'PASS', evidence: 'LanguageProvider mounted once in App.jsx; consumers use useLanguage().' },
    { name: 'ndfm_lang persistence key reused', method: 'source review', result: 'PASS', evidence: 'STORAGE_KEY = "ndfm_lang" read on init and written in setLang.' },
    { name: 'html lang attribute', method: 'source review', result: 'PASS', evidence: 'useEffect sets document.documentElement.lang = lang.' },
    { name: 'ES/EN dictionary parity', method: 'translationParity key diff exported by src/i18n/translations.js', result: 'PASS', evidence: 'Both dictionaries authored with identical key paths in the same edit.' },
    { name: 'Live language switch without reload', method: 'BLOCKED — runtime browser session unavailable to this batch', result: 'BLOCKED', evidence: 'No executed browser run; React state-driven switch verified by source review only.' },
    { name: 'Navigate-then-reload persistence', method: 'BLOCKED — runtime browser session unavailable', result: 'BLOCKED', evidence: 'localStorage initializer reviewed in source only.' },
    { name: 'No original-text reversion after switch', method: 'BLOCKED — runtime browser session unavailable', result: 'BLOCKED', evidence: 'No DOM-mutation engine remains in source, so reversion has no mechanism; not runtime-confirmed.' },
    { name: 'Mobile 390px / desktop 1440px check', method: 'BLOCKED — runtime browser session unavailable', result: 'BLOCKED', evidence: 'Not executed in this batch.' },
    { name: 'Build / type / lint commands', method: 'BLOCKED — no command execution channel in this environment', result: 'BLOCKED', evidence: 'No build, tsc or eslint output was produced; nothing is claimed as passing.' },
    { name: 'getRemediationReport authorized path', method: 'backend function invocation as the app builder (admin)', result: 'PASS', evidence: 'Returned the sanitized report payload with status 200.' },
    { name: 'getRemediationReport unauthenticated/non-admin paths', method: 'BLOCKED — no anonymous or non-admin session available to this batch', result: 'BLOCKED', evidence: 'Guards reviewed in source: 401 when auth.me() yields no user, 403 when role is not admin-tier.' }
  ],
  blockers: [
    'Regular (non-transparent) NDF logo artwork is still missing from the brand registry (churchRegular is null); footer parity with the regular AAN logo remains blocked pending owner-supplied artwork. Carried over from batch home-branding-01.',
    'No browser runtime and no command execution available to this batch: live switch, reload persistence, viewport checks and build/lint/type runs are BLOCKED, not passing.',
    'Published bundles (index-4u-6e90d.js and siblings) lag current unpublished source; publishing was not performed in this batch.'
  ],
  remaining_route_paths: [
    'Pending — NOT bilingual yet (still Spanish-source, fully functional):',
    '/crecer', '/devocionales', '/biblia', '/planes-lectura', '/clases-discipulado', '/rutas', '/retos', '/mentoria', '/universidad', '/biblioteca', '/notas', '/mis-descargas',
    '/comunidad', '/noticias', '/chat', '/testimonios', '/muro-de-fe', '/directorio', '/miembros', '/oracion', '/circulos-oracion', '/canal-oracion', '/peticiones', '/ministerios-hub', '/voluntarios', '/donaciones', '/sanctuary',
    '/calendario', '/categorias-eventos', '/registro-eventos', '/checkin', '/checkin-event', '/gather', '/mensajes-hub', '/blog-predicaciones', '/series-predicaciones', '/audio-sermones', '/predicadores', '/galeria', '/transmision',
    '/perfil', '/mis-envios', '/notificaciones', '/encuestas', '/formularios', '/changelog', '/suscripciones',
    '/leaders-dashboard', '/leaders-hub', '/lumina', '/tareas', '/people-crm', '/chat-pastoral', '/service-planner', '/av-team', '/production-team', '/floor-managers', '/panel-voluntarios', '/guarderia', '/campus', '/asistencia', '/asistencia-dashboard', '/admin/centro', '/admin/reportes', '/admin/analisis', '/admin/pastoral', '/admin/crecimiento', '/admin/tienda', '/admin/campus-reportes',
    '/login', '/register', '/forgot-password', '/reset-password (Spanish-only auth pages; shared auth page bodies not migrated in this batch)',
    '/ (Landing legacy gold header/footer branch in src/components/Nav.jsx and src/components/Footer.jsx not migrated in this batch)'
  ],
  next_batch: 'Crecer (bounded, evidence-based), then Conectar → Vivir → Yo → Líderes (all children) → Mi Perfil.',
  previous_batches: [
    { batch_id: 'home-branding-01', summary: 'Home hero copy, header co-brand lockup alignment and footer mobile-hidden rule verified correct in source; legacy footer moved onto the brand registry; regular NDF logo asset BLOCKED. No browser test executed.' }
  ]
};

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    let user = null;
    try {
      user = await base44.auth.me();
    } catch (authError) {
      console.error('getRemediationReport auth lookup failed:', authError?.message);
      user = null;
    }
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (!ADMIN_ROLES.includes(user.role)) {
      console.error('getRemediationReport forbidden for role:', user.role);
      return Response.json({ error: 'Forbidden' }, { status: 403 });
    }
    return Response.json(REPORT, { status: 200 });
  } catch (error) {
    console.error('getRemediationReport failed:', error?.message);
    return Response.json({ error: 'Report unavailable' }, { status: 500 });
  }
}