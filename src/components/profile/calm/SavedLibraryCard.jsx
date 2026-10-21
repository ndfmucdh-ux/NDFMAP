import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark } from 'lucide-react';
import useTx from '@/components/conectar/useTx';
import ProfileCard from './ProfileCard';

export default function SavedLibraryCard({ favoritos = [], versos = [] }) {
  const tx = useTx();
  const [tab, setTab] = useState('dev');
  const tabs = [
    { id: 'dev', label: tx('Devocionales', 'Devotionals'), count: favoritos.length },
    { id: 'ver', label: tx('Versículos', 'Verses'), count: versos.length },
  ];
  const list = tab === 'dev' ? favoritos : versos;
  const item = 'block rounded-2xl border border-calm-line bg-calm-bg p-4 transition-colors hover:border-calm-sage';

  return (
    <ProfileCard icon={Bookmark} title={tx('Mi biblioteca', 'My library')}>
      <div className="mb-4 flex gap-2" role="tablist">
        {tabs.map(t => (
          <button key={t.id} role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)}
            className={`min-h-10 rounded-full px-4 font-body text-sm font-semibold transition-colors ${tab === t.id ? 'bg-calm-sage text-calm-paper' : 'bg-calm-sand text-calm-ink'}`}>
            {t.label} · {t.count}
          </button>
        ))}
      </div>
      {list.length === 0 ? (
        <p className="rounded-2xl bg-calm-bg p-5 text-center font-body text-sm text-calm-muted">
          {tab === 'dev' ? tx('Guarda devocionales para leerlos después.', 'Save devotionals to read later.') : tx('Guarda versículos desde la Biblia.', 'Save verses from the Bible.')}
        </p>
      ) : (
        <div className="max-h-80 space-y-2 overflow-y-auto">
          {tab === 'dev'
            ? favoritos.map(f => (
              <Link key={f.id} to={`/devocionales?id=${f.devocional_id}`} className={item}>
                <p className="line-clamp-1 font-body text-[15px] font-semibold text-calm-ink">{f.devocional_title}</p>
              </Link>
            ))
            : versos.map((v, i) => (
              <Link key={i} to={`/biblia?book=${v.bookId}&chapter=${v.chapter}`} className={item}>
                <p className="font-body text-[11px] font-semibold uppercase tracking-widest text-calm-sage">{v.bookName} {v.chapter}:{v.verseNum}</p>
                <p className="mt-1 line-clamp-2 font-display text-base text-calm-ink">“{v.text}”</p>
              </Link>
            ))}
        </div>
      )}
    </ProfileCard>
  );
}