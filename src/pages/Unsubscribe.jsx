import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, AlertCircle, Loader2, MailX } from 'lucide-react';
import { BRAND_ASSETS } from '@/lib/brandAssets';

const isPreview = () => window.self !== window.top || /^preview(-sandbox)?--/.test(window.location.hostname);

export default function Unsubscribe() {
  const [status, setStatus] = useState('loading'); // loading | done | preview | invalid | error

  const run = useCallback(async () => {
    const token = new URLSearchParams(window.location.hash.slice(1)).get('token');
    if (!token) { setStatus(isPreview() ? 'preview' : 'invalid'); return; }
    setStatus('loading');
    const res = await fetch('/api/app-emails/unsubscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token }),
    }).catch(() => null);
    if (res?.ok) setStatus('done');
    else if (res?.status === 400) setStatus('invalid');
    else setStatus('error');
  }, []);

  useEffect(() => { run(); }, [run]);

  const confirmed = status === 'done' || status === 'preview';

  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-calm-bg px-5 py-12 font-body text-calm-ink">
      <div className="w-full max-w-md rounded-3xl border border-calm-line bg-calm-paper p-8 text-center shadow-sm">
        <img src={BRAND_ASSETS.churchRegular || BRAND_ASSETS.churchTransparent} alt="Nación de Fe Michigan" className="mx-auto mb-6 h-14 w-14 object-contain" />
        {status === 'preview' && (
          <span className="mb-3 inline-block rounded-full border border-calm-line px-3 py-1 text-xs font-semibold text-calm-muted">Vista previa</span>
        )}
        {status === 'loading' && (
          <>
            <Loader2 className="mx-auto mb-4 h-8 w-8 animate-spin text-calm-sage" aria-hidden="true" />
            <h1 className="font-heading text-2xl font-bold">Procesando tu solicitud…</h1>
          </>
        )}
        {confirmed && (
          <>
            <CheckCircle2 className="mx-auto mb-4 h-10 w-10 text-calm-sage" aria-hidden="true" />
            <h1 className="font-heading text-2xl font-bold">Suscripción cancelada</h1>
            <p className="mt-3 text-[15px] leading-relaxed text-calm-muted">
              Ya no recibirás correos informativos de Nación de Fe Michigan. Seguirás recibiendo los correos importantes de tu cuenta, como recibos y restablecimientos de contraseña.
            </p>
          </>
        )}
        {status === 'invalid' && (
          <>
            <MailX className="mx-auto mb-4 h-10 w-10 text-calm-accent" aria-hidden="true" />
            <h1 className="font-heading text-2xl font-bold">Enlace no válido</h1>
            <p className="mt-3 text-[15px] leading-relaxed text-calm-muted">
              Este enlace para cancelar la suscripción no es válido o ya expiró. Usa el enlace del correo más reciente que recibiste.
            </p>
          </>
        )}
        {status === 'error' && (
          <>
            <AlertCircle className="mx-auto mb-4 h-10 w-10 text-calm-accent" aria-hidden="true" />
            <h1 className="font-heading text-2xl font-bold">Algo salió mal</h1>
            <p className="mt-3 text-[15px] leading-relaxed text-calm-muted">No pudimos procesar tu solicitud. Inténtalo de nuevo.</p>
            <button type="button" onClick={run} className="mt-6 rounded-full bg-calm-sage px-6 py-3 text-sm font-semibold text-calm-paper hover:opacity-90">
              Reintentar
            </button>
          </>
        )}
      </div>
    </div>
  );
}