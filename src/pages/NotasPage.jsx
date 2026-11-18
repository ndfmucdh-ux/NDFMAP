import { useState } from 'react';
import { Plus, Search, PenLine } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import Nav from '@/components/Nav';
import Footer from '@/components/Footer';
import AccountGate from '@/components/shared/AccountGate';
import ConnectHero from '@/components/conectar/ConnectHero';
import { calmInput, calmPrimary, calmHeroGhost } from '@/components/conectar/connectStyles';
import NoteCard from '@/components/notes/NoteCard';
import NoteEditor from '@/components/notes/NoteEditor';
import BibleNotesList from '@/components/notes/BibleNotesList';
import SavedVersesList from '@/components/notes/SavedVersesList';
import { NOTE_CATEGORIES, stripHtml } from '@/components/notes/noteCategories';
import useSpiritualNotes from '@/hooks/useSpiritualNotes';

const FILTERS = ['Todas', ...NOTE_CATEGORIES, 'Biblia', 'Guardados', 'Resaltados'];

export default function NotasPage() {
  const { user } = useAuth();
  const [filter, setFilter] = useState('Todas');
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState(null);
  const { data: notes = [], isPending } = useSpiritualNotes(user);

  const term = search.trim().toLowerCase();
  const visible = notes
    .filter(n => filter === 'Todas' || n.category === filter)
    .filter(n => !term || `${n.title} ${stripHtml(n.content)} ${n.verse}`.toLowerCase().includes(term))
    .sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned));

  return (
    <div className="min-h-screen bg-calm-bg font-body text-calm-ink">
      <Nav />
      <ConnectHero pageId="notas-estudio" tag="Crecer" title="Notas Espirituales" subtitle="Lo que el Padre te habla en mensajes, devocionales y tu lectura, guardado en un solo lugar." image="https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=1600&q=80" back="/crecer" backLabel="Crecer">
        {user && <button type="button" onClick={() => setEditing({})} className={calmHeroGhost}><Plus size={15} /> Nueva nota</button>}
      </ConnectHero>
      {!user ? <AccountGate title="Tus notas espirituales" message="Inicia sesión para escribir y guardar tus notas en cualquier dispositivo." /> : (
        <main className="mx-auto max-w-6xl px-4 py-8 sm:px-8 lg:px-10">
          <div className="relative">
            <Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-calm-muted" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar en tus notas" aria-label="Buscar en tus notas" className={`${calmInput} pl-10`} />
          </div>
          <div className="calm-chip-strip mt-4">
            {FILTERS.map(f => <button key={f} type="button" onClick={() => setFilter(f)} aria-pressed={filter === f} className={`min-h-10 rounded-full border px-4 text-sm ${filter === f ? 'border-calm-sage bg-calm-sage text-calm-paper' : 'border-calm-line bg-calm-paper text-calm-muted'}`}>{f}</button>)}
          </div>
          <section className="mt-6">
            {filter === 'Guardados' || filter === 'Resaltados' ? <SavedVersesList user={user} mode={filter === 'Guardados' ? 'saved' : 'highlights'} search={search} />
              : filter === 'Biblia' ? <BibleNotesList user={user} search={search} />
              : isPending ? <p role="status" className="text-sm text-calm-muted">Cargando tus notas…</p>
              : !visible.length ? (
                <div className="rounded-2xl border border-dashed border-calm-line p-10 text-center">
                  <PenLine size={30} className="mx-auto text-calm-line" />
                  <p className="mt-3 text-sm text-calm-muted">{notes.length ? 'No hay notas que coincidan.' : 'Tu libreta está lista para tu primera nota.'}</p>
                  {!notes.length && <button type="button" onClick={() => setEditing({})} className={`${calmPrimary} mt-5`}><Plus size={15} /> Escribir una nota</button>}
                </div>
              ) : <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{visible.map(n => <NoteCard key={n.id} note={n} onOpen={() => setEditing(n)} />)}</div>}
          </section>
        </main>
      )}
      {editing && <NoteEditor note={editing.id ? editing : null} onClose={() => setEditing(null)} />}
      <Footer />
    </div>
  );
}