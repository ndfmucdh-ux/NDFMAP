import { useState } from 'react';
import { X, Play, Send, Video } from 'lucide-react';
import { calmInput } from './connectStyles';
import useTx from './useTx';

export default function VideoTestimonyViewer({ media, comments, user, onComment, onClose }) {
  const tx = useTx();
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const send = async () => { if (!text.trim()) return; setBusy(true); await onComment(text); setText(''); setBusy(false); };
  return (
    <div className="fixed inset-0 z-[200] flex flex-col bg-black/85 backdrop-blur-sm md:flex-row" onClick={onClose}>
      <a href={media.video_url} target="_blank" rel="noopener noreferrer" onClick={e => e.stopPropagation()} className="group relative flex min-h-[35vh] flex-1 items-center justify-center">
        {media.thumbnail ? <img src={media.thumbnail} alt="" className="max-h-full max-w-full object-contain opacity-60" /> : <Video size={72} className="text-white/30" />}
        <span className="absolute flex flex-col items-center gap-3">
          <span className="flex h-20 w-20 items-center justify-center rounded-full bg-calm-paper text-calm-sage transition-transform group-hover:scale-105"><Play size={30} className="ml-1" /></span>
          <span className="rounded-full bg-black/50 px-4 py-2 font-body text-sm font-semibold text-white">{tx('Ver video', 'Watch video')}</span>
        </span>
      </a>
      <aside role="dialog" aria-label={media.title} onClick={e => e.stopPropagation()} className="calm-dialog flex h-[60vh] w-full flex-col bg-calm-paper font-body text-calm-ink md:h-full md:w-[420px]">
        <div className="flex items-start justify-between gap-3 border-b border-calm-line p-6">
          <div><h2 className="font-display text-2xl">{media.title}</h2><p className="mt-1 text-sm text-calm-sage">{media.persona}</p></div>
          <button type="button" onClick={onClose} aria-label={tx('Cerrar', 'Close')} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-calm-sand"><X size={17} /></button>
        </div>
        <div className="flex-1 space-y-4 overflow-y-auto p-6">
          {comments.length === 0 ? <p className="mt-8 text-center text-sm text-calm-muted">{tx('Aún no hay comentarios. Sé el primero.', 'No comments yet. Be the first.')}</p> : comments.map(c => (
            <div key={c.id} className="flex gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-calm-sand text-xs font-semibold uppercase text-calm-sage">{(c.user_name || 'A').charAt(0)}</span>
              <div className="rounded-2xl rounded-tl-sm bg-calm-bg px-4 py-3"><p className="text-xs font-semibold">{c.user_name}</p><p className="mt-1 text-sm leading-relaxed text-calm-muted">{c.text}</p></div>
            </div>
          ))}
        </div>
        <div className="border-t border-calm-line p-5" style={{ paddingBottom: 'calc(1.25rem + env(safe-area-inset-bottom))' }}>
          {user ? (
            <div className="flex gap-2">
              <input className={calmInput} value={text} onChange={e => setText(e.target.value)} onKeyDown={e => e.key === 'Enter' && send()} placeholder={tx('Escribe un comentario…', 'Write a comment…')} aria-label={tx('Comentario', 'Comment')} />
              <button type="button" onClick={send} disabled={busy || !text.trim()} aria-label={tx('Enviar', 'Send')} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-calm-sage text-calm-paper disabled:opacity-40"><Send size={15} /></button>
            </div>
          ) : <p className="text-center text-sm text-calm-muted">{tx('Inicia sesión para comentar.', 'Sign in to comment.')}</p>}
        </div>
      </aside>
    </div>
  );
}