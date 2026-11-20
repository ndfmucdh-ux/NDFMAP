import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, PenLine, ChevronLeft } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import Nav from '@/components/Nav';
import Footer from '@/components/Footer';
import AccountGate from '@/components/shared/AccountGate';
import NoteCard from '@/components/notes/NoteCard';
import NoteEditor from '@/components/notes/NoteEditor';
import BibleNotesList from '@/components/notes/BibleNotesList';
import SavedVersesList from '@/components/notes/SavedVersesList';
import { NOTE_CATEGORIES, stripHtml } from '@/components/notes/noteCategories';
import useSpiritualNotes from '@/hooks/useSpiritualNotes';

const TABS = ['Notas', 'Biblia', 'Guardados', 'Resaltados'];

/** Veritas-style notes: slim header, segmented tabs, category chips, compact note list. */
export default function NotasPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState('Notas');
  const [category, setCategory] = useState('Todas');
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState(null);
  const { data: notes = [], isPending } = useSpiritualNotes(user);

  const term = search.trim().toLowerCase();
  const visible = notes
    .filter(n => category === 'Todas' || n.category === category)
    .filter(n => !term || `${n.title} ${stripHtml(n.content)} ${n.verse}`.toLowerCase().includes(term))
    .sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned));

  return (
    <div className="min-h-screen bg-calm-bg font-body text-calm-ink">
      <Nav />
      <main className="mx-auto max-w-3xl px-4 pb-10 pt-4 sm:px-6">
        <header className="flex items-center gap-2">
          <Link to="/crecer" aria-label="Crecer" className="flex h-11 w-11 items-center justify-center rounded-full text-calm-muted hover:text-calm-ink"><ChevronLeft size={22} /></Link>
          <div className="min-w-0 flex-1">
            <h1 className="font-cinzel text-2xl font-medium tracking-wide text-calm-ink">Notas</h1>
            <p className="text-xs text-calm-muted">Lo que el Padre te habla, en un solo lugar.</p>
          </div>
          {user && <button type="button" onClick={() => setEditing({})} aria-label="Nueva nota" className="flex h-11 w-11 items-center justify-center rounded-full bg-calm-sage text-calm-paper"><Plus size={20} /></button>}
        </header>
        {!user ? <AccountGate title="Tus notas espirituales" message="Inicia sesión para escribir y guardar tus notas en cualquier dispositivo." /> : (
          <>
            <div role="tablist" className="mt-4 grid grid-cols-4 rounded-xl border border-calm-line bg-calm-paper p-1">
              {TABS.map(x => <button key={x} type="button" role="tab" aria-selected={tab === x} onClick={() => setTab(x)} className={`min-h-10 rounded-lg font-cinzel text-[13px] ${tab === x ? 'bg-calm-sage text-calm-paper' : 'text-calm-muted'}`}>{x}</button>)}
            </div>
            <div className="relative mt-3">
              <Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-calm-muted" />
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar" aria-label="Buscar" className="min-h-11 w-full rounded-xl border border-calm-line bg-calm-paper pl-10 pr-4 text-sm text-calm-ink placeholder:text-calm-muted focus:border-calm-sage focus:outline-none" />
            </div>
            {tab === 'Notas' && (
              <div className="calm-chip-strip mt-3">
                {['Todas', ...NOTE_CATEGORIES].map(f => <button key={f} type="button" onClick={() => setCategory(f)} aria-pressed={category === f} className={`min-h-9 rounded-full border px-3.5 text-[13px] ${category === f ? 'border-calm-ink bg-calm-ink text-calm-paper' : 'border-calm-line bg-calm-paper text-calm-muted'}`}>{f}</button>)}
              </div>
            )}
            <section className="mt-4">
              {tab === 'Guardados' || tab === 'Resaltados' ? <SavedVersesList user={user} mode={tab === 'Guardados' ? 'saved' : 'highlights'} search={search} />
                : tab === 'Biblia' ? <BibleNotesList user={user} search={search} />
                : isPending ? <p role="status" className="text-sm text-calm-muted">Cargando tus notas…</p>
                : !visible.length ? (
                  <div className="rounded-2xl border border-dashed border-calm-line p-10 text-center">
                    <PenLine size={28} className="mx-auto text-calm-line" />
                    <p className="mt-3 text-sm text-calm-muted">{notes.length ? 'No hay notas que coincidan.' : 'Tu libreta está lista para tu primera nota.'}</p>
                  </div>
                ) : <div className="space-y-2">{visible.map(n => <NoteCard key={n.id} note={n} onOpen={() => setEditing(n)} />)}</div>}
            </section>
          </>
        )}
      </main>
      {editing && <NoteEditor note={editing.id ? editing : null} onClose={() => setEditing(null)} />}
      <Footer />
    </div>
  );
}