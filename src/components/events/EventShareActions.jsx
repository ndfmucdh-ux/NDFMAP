import { MapPin, Share2 } from 'lucide-react';
import { toast } from 'sonner';
export default function EventShareActions({ event }) {
  const share = async () => {
    const url = `${window.location.origin}/calendario?evento=${encodeURIComponent(event.title)}`;
    try {
      if (navigator.share) await navigator.share({ title: event.title, text: [event.title, event.date, event.time, event.location].filter(Boolean).join(' · '), url });
      else { await navigator.clipboard.writeText(url); toast.success('Enlace copiado.'); }
    } catch (error) { if (error.name !== 'AbortError') toast.error('No pudimos compartir el encuentro.'); }
  };
  return <div className="flex flex-wrap gap-4 text-sm text-calm-sage"><button onClick={share} className="min-h-11 inline-flex items-center gap-2"><Share2 size={16} /> Compartir</button>{event.location && <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(event.location)}`} target="_blank" rel="noopener noreferrer" className="min-h-11 inline-flex items-center gap-2"><MapPin size={16} /> Cómo llegar</a>}</div>;
}