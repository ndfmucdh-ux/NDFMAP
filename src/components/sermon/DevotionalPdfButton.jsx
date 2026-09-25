import { useState } from 'react';
import { FileDown, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { downloadDevotionalPdf } from './downloadDevotionalPdf';

export default function DevotionalPdfButton({ sermon, className = '' }) {
  const [busy, setBusy] = useState(false);
  if (!sermon.ai_summary?.trim()) return null;
  const download = async () => {
    setBusy(true);
    try {
      await Promise.resolve().then(() => downloadDevotionalPdf(sermon));
      toast.success('Devocional descargado');
    } catch (error) {
      toast.error('No pudimos preparar el PDF. Inténtalo de nuevo.');
    } finally {
      setBusy(false);
    }
  };
  return <button type="button" disabled={busy} onClick={download} className={className || 'inline-flex min-h-11 items-center gap-2 rounded-xl border border-calm-line bg-calm-paper px-3 text-xs font-semibold text-calm-ink hover:bg-calm-sand disabled:opacity-50'}>
    {busy ? <Loader2 size={14} className="animate-spin" /> : <FileDown size={14} />}
    {busy ? 'Preparando PDF…' : 'Descargar devocional PDF'}
  </button>;
}