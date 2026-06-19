# Automation & Automated Email CTA Forensic Sweep

## Scope
Audited scheduled automations and backend functions that send automated emails or generate CTA links.

## Automations reviewed
- Active scheduled automations: daily spiritual reminder, volunteer reminders, monthly reports, pending user approval checks, pastoral alerts, volunteer invitations, weekly recommendations, smart notifications, mentorship reminders, VOTD push, event reminders, Docs/Sheets automations, welcome email polling, weekly attendance report, and upcoming event notifications.
- Archived/paused duplicates were noted but left unchanged.
- Known paused failures remain intentionally inactive: Daily Devotional Summary, Breeze sync, and Google Slides monthly activities automation.

## Fixes applied
- Replaced the dead hardcoded `naciondefe.com` automated email base URL with `PUBLIC_APP_URL`.
- Replaced the broken `naciondefemichigan.base44.app` fallback behavior where relevant.
- Normalized app URLs by trimming trailing slashes to prevent double-slash CTA links.
- Updated automated email footer labels from the dead domain text to a generic app label.
- Updated dataBridge CORS to use the configured public app origin.

## CTA route validation
Validated automated email/static CTA routes against the route registry. Key routes are valid:
- `/`
- `/devocionales`
- `/biblia`
- `/oracion`
- `/planes-lectura`
- `/ministerios-hub`
- `/superkids`
- `/youthverse`
- `/voluntarios`
- `/directorio-talentos`

## Result
Automated email CTAs now resolve from the approved `PUBLIC_APP_URL`, so future VOTD and automation emails should not send users to the prior “App not found” domain.