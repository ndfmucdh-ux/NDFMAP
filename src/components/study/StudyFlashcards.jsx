import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2, Check, RotateCcw } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import AccountGate from '@/components/shared/AccountGate';
import StudyCardForm from '@/components/study/StudyCardForm';

/** Flip cards: create your own or add the current chapter's verses. */
export default function StudyFlashcards({ tx }) {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [flipped, setFlipped] = useState(false);
  const [adding, setAdding] = useState(false);
  const key = ['flashcards', user?.email];
  const { data: cards = [], isPending } = useQuery({ queryKey: key, enabled: !!user, queryFn: () => base44.entities.Flashcard.filter({ user_email: user.email }, '-created_date', 100) });
  const todo = cards.filter((c) => !c.known);
  const card = todo[0];
  const refresh = () => { setFlipped(false); return qc.invalidateQueries({ queryKey: key }); };

  if (!user) return <AccountGate title={tx('Tus tarjetas', 'Your cards')} message={tx('Inicia sesión para crear y repasar tarjetas.', 'Sign in to create and review cards.')} />;
  if (isPending) return <p role="status" className="text-sm text-calm-muted">…</p>;
  const mark = async (known) => { await base44.entities.Flashcard.update(card.id, { known, reviews: (card.reviews || 0) + 1 }); await refresh(); };
  const remove = async () => { await base44.entities.Flashcard.delete(card.id); await refresh(); };

  return (
    <div className="space-y-3">
      <p className="font-body text-xs text-calm-muted">{todo.length} {tx('por repasar', 'to review')} · {cards.length - todo.length} {tx('dominadas', 'mastered')}</p>
      {card ? (
        <div className="card-soft p-5">
          <button type="button" onClick={() => setFlipped(!flipped)} className="block min-h-40 w-full text-left" aria-label={tx('Voltear tarjeta', 'Flip card')}>
            {card.ref && <span className="font-body text-[11px] font-semibold uppercase tracking-widest text-calm-sage">{card.ref}</span>}
            <span className="mt-2 block font-display text-xl leading-relaxed text-calm-ink">{flipped ? card.back : card.front}</span>
            <span className="mt-3 block font-body text-xs text-calm-muted">{flipped ? tx('Reverso', 'Back') : tx('Toca para ver la respuesta', 'Tap to see the answer')}</span>
          </button>
          <div className="mt-4 grid grid-cols-3 gap-2">
            <button type="button" onClick={() => mark(true)} className="btn-primary px-3"><Check className="h-4 w-4" /> {tx('La sé', 'Got it')}</button>
            <button type="button" onClick={() => { setFlipped(false); qc.setQueryData(key, [...cards.filter((c) => c.id !== card.id), card]); }} className="btn-secondary px-3"><RotateCcw className="h-4 w-4" /> {tx('Luego', 'Later')}</button>
            <button type="button" onClick={remove} aria-label={tx('Eliminar', 'Delete')} className="btn-ghost px-3"><Trash2 className="h-4 w-4" /></button>
          </div>
        </div>
      ) : <p className="rounded-2xl border border-dashed border-calm-line p-8 text-center text-sm text-calm-muted">{cards.length ? tx('¡Todo repasado!', 'All reviewed!') : tx('Crea tu primera tarjeta.', 'Create your first card.')}</p>}
      {adding ? <StudyCardForm tx={tx} email={user.email} onDone={() => { setAdding(false); refresh(); }} /> : <button type="button" onClick={() => setAdding(true)} className="btn-secondary w-full"><Plus className="h-4 w-4" /> {tx('Nueva tarjeta', 'New card')}</button>}
    </div>
  );
}