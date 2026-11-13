import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Facebook } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import Nav from '@/components/Nav';
import ConnectHero from '@/components/conectar/ConnectHero';
import SourceList from '@/components/admin/SourceList';
import FacebookPagePanel from '@/components/facebook/FacebookPagePanel';

export default function AdminFacebook() {
  const [selected, setSelected] = useState(null);
  const { data: pages = [], isPending, error } = useQuery({
    queryKey: ['fb-pages'],
    queryFn: async () => (await base44.functions.invoke('facebookPagesData', { action: 'list' })).data.pages,
    staleTime: 10 * 60 * 1000,
  });
  useEffect(() => {
    if (!selected && pages.length) setSelected([...pages].sort((a, b) => b.followers - a.followers)[0].id);
  }, [pages, selected]);

  return (
    <div className="min-h-screen bg-calm-bg font-body text-calm-ink">
      <Nav />
      <ConnectHero pageId="admin-facebook" back="/admin/centro" backLabel="Admin" tag="Admin" title="Páginas de Facebook" subtitle="Seguidores, alcance y publicaciones de cada página del ministerio." />
      <main className="mx-auto grid max-w-6xl gap-6 px-4 py-6 sm:px-8 lg:grid-cols-[260px_1fr] lg:py-10">
        <aside>
          <SourceList items={pages.map((p) => ({ id: p.id, label: p.name, sub: `${p.followers} seguidores`, image: p.picture }))} selected={selected} onSelect={setSelected} loading={isPending} error={error} emptyText="No hay páginas conectadas." icon={Facebook} />
        </aside>
        <section>{selected && <FacebookPagePanel key={selected} pageId={selected} />}</section>
      </main>
    </div>
  );
}