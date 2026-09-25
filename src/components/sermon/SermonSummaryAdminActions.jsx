import { useState } from 'react';
import { Loader2, Upload, Wand2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import { isAdminRole } from '@/lib/roles';

export default function SermonSummaryAdminActions({ sermon, onUpdated }) {
  const { user } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const isAdmin = isAdminRole(user);
  const regenerate = async file => {
    if (!isAdmin || busy) return;
    setBusy(true); setError('');
    try {
      if (file) {
        const { file_url } = await base44.integrations.Core.UploadPublicFile({ file });
        const saved = await base44.entities.Sermon.update(sermon.id, { pdf_url: file_url });
        onUpdated?.({ ...sermon, ...saved });
      }
      const { data } = await base44.functions.invoke('regenerateSingleSermon', { sermonId: sermon.id });
      if (!data?.success) throw new Error(data?.error || 'No se pudo generar el resumen.');
      const updated = await base44.entities.Sermon.get(sermon.id);
      onUpdated?.(updated);
    } catch (e) { setError(e.message || 'No se pudo actualizar el resumen. Inténtalo de nuevo.'); }
    finally { setBusy(false); }
  };
  if (!isAdmin) return null;
  return <div className="space-y-2">
    <div className="flex flex-wrap items-center gap-2">
      <label className="inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-full border border-calm-line bg-calm-paper px-4 text-xs font-semibold text-calm-ink cursor-pointer">
        <Upload size={14} className="shrink-0" /><span>{sermon.pdf_url ? 'Resubir PDF' : 'Subir PDF'}</span>
        <input aria-label="Subir documento del mensaje" type="file" accept=".pdf" disabled={busy} className="sr-only" onChange={e => { const file = e.target.files?.[0]; e.target.value = ''; if (file) regenerate(file); }} />
      </label>
      {sermon.pdf_url && <button type="button" disabled={busy} onClick={() => regenerate()} className="inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-full border border-calm-line bg-calm-sand px-4 text-xs font-semibold text-calm-ink disabled:opacity-50">
        {busy ? <Loader2 size={14} className="animate-spin shrink-0" /> : <Wand2 size={14} className="shrink-0" />}<span>{busy ? 'Analizando…' : sermon.ai_summary ? 'Regenerar IA' : 'Generar resumen'}</span>
      </button>}
      {busy && !sermon.pdf_url && <Loader2 aria-label="Procesando documento" size={18} className="animate-spin text-calm-sage" />}
    </div>
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
  </div>;
}