import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { FileText, Loader2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import Nav from '@/components/Nav';
import ConnectHero from '@/components/conectar/ConnectHero';
import FormSummaryPanel from '@/components/gforms/FormSummaryPanel';

export default function AdminGoogleForms() {
  const [selected, setSelected] = useState(null);
  const { data: forms = [], isPending, error } = useQuery({
    queryKey: ['gforms-list'],
    queryFn: async () => (await base44.functions.invoke('googleFormsData', { action: 'list' })).data.forms,
    staleTime: 5 * 60 * 1000,
  });
  useEffect(() => { if (!selected && forms.length) setSelected(forms[0].id); }, [forms, selected]);

  return (
    <div className="min-h-screen bg-calm-bg font-body text-calm-ink">
      <Nav />
      <ConnectHero pageId="admin-google-forms" back="/admin/centro" backLabel="Admin" tag="Admin" title="Respuestas de Formularios" subtitle="Inscripciones, solicitudes y encuestas de Google Forms en un vistazo." />
      <main className="mx-auto grid max-w-6xl gap-6 px-4 py-6 sm:px-8 lg:grid-cols-[260px_1fr] lg:py-10">
        <aside className="space-y-2">
          {isPending && <Loader2 className="animate-spin text-calm-sage" aria-label="Cargando" />}
          {error && <p className="text-sm text-red-700">No se pudieron cargar los formularios.</p>}
          {!isPending && !forms.length && !error && <p className="text-sm text-calm-muted">No hay formularios en la cuenta conectada.</p>}
          <div className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible [&>button]:max-w-[16rem] [&>button]:shrink-0 lg:[&>button]:max-w-none">
            {forms.map((f) => (
              <button key={f.id} type="button" onClick={() => setSelected(f.id)} aria-pressed={selected === f.id}
                className={`flex min-h-11 items-center gap-2 rounded-xl border px-3 py-2 text-left text-sm font-semibold transition-colors ${selected === f.id ? 'border-calm-sage bg-calm-sage text-calm-paper' : 'border-calm-line bg-calm-paper hover:border-calm-sage'}`}>
                <FileText size={15} className="shrink-0" /><span className="line-clamp-2">{f.name.trim()}</span>
              </button>
            ))}
          </div>
        </aside>
        <section>{selected && <FormSummaryPanel key={selected} formId={selected} />}</section>
      </main>
    </div>
  );
}