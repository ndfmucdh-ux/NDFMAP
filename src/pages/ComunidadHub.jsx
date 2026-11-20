import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, ArrowUpRight } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import SpaceFrame from '@/components/remodel/SpaceFrame';
import { useAuth } from '@/lib/AuthContext';
import { isAdminRole } from '@/lib/roles';
import { visibleNavigation } from '@/components/navigation/navigationVisibility';
import ConnectHero from '@/components/conectar/ConnectHero';
import ConnectTileCard from '@/components/conectar/ConnectTileCard';
import ConnectTileEditor from '@/components/conectar/ConnectTileEditor';
import ConnectNewsStrip from '@/components/conectar/ConnectNewsStrip';
import { CONNECT_GROUPS, mergeSections } from '@/components/conectar/connectSections';
import { calmHeroGhost } from '@/components/conectar/connectStyles';
import useTx from '@/components/conectar/useTx';

const PAGE_ID = 'comunidad-tiles';

export default function ComunidadHub() {
  const { user } = useAuth();
  const tx = useTx();
  const isAdmin = isAdminRole(user);
  const [sections, setSections] = useState(mergeSections(null));
  const [editing, setEditing] = useState(null);

  useEffect(() => {
    base44.entities.PageSetting.filter({ page_id: PAGE_ID }, '-created_date', 1).then(res => {
      if (res[0]?.data) { try { setSections(mergeSections(JSON.parse(res[0].data))); } catch { /* keep defaults */ } }
    }).catch(() => {});
  }, []);

  const persist = async (next) => {
    setSections(next);
    const existing = await base44.entities.PageSetting.filter({ page_id: PAGE_ID }, '-created_date', 1);
    const payload = { page_id: PAGE_ID, data: JSON.stringify(next) };
    if (existing.length) await base44.entities.PageSetting.update(existing[0].id, payload);
    else await base44.entities.PageSetting.create(payload);
  };

  const saveTile = async (tile) => {
    const exists = sections.some(s => s.href === editing.href && editing.href);
    await persist(exists ? sections.map(s => (s.href === editing.href ? tile : s)) : [...sections, tile]);
    setEditing(null);
  };
  const hideTile = (href) => persist(sections.map(s => (s.href === href ? { ...s, hidden: true } : s)));
  const showTile = (href) => persist(sections.map(s => (s.href === href ? { ...s, hidden: false } : s)));
  const showAll = () => persist(sections.map(s => ({ ...s, hidden: false })));
  const hiddenCount = sections.filter(s => s.hidden).length;
  const visible = visibleNavigation(sections.filter(s => isAdmin || !s.hidden));

  return (
    <SpaceFrame showHeader={false}>
      <ConnectHero mono pageId="comunidad-hub" back="/home" tag={tx('Conectar', 'Connect')}
        title={tx('La vida se comparte', 'Life is meant to be shared')}
        subtitle={tx('Conversa, ora, celebra y encuentra tu lugar en la familia Nación de Fe.', 'Talk, pray, celebrate, and find your place in the Nación de Fe family.')}
        image="https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=1800&q=80">
        <Link to="/chat" className={calmHeroGhost}>{tx('Entrar al chat', 'Open the chat')} <ArrowUpRight size={15} /></Link>
        <Link to="/onboarding" className={calmHeroGhost}>{tx('Soy nuevo', "I'm new")}</Link>
      </ConnectHero>

      <main className="mx-auto max-w-6xl space-y-8 px-5 py-8 lg:px-10 lg:py-12">
        {isAdmin && hiddenCount > 0 && (
          <button type="button" onClick={showAll} className="gold-glow flex min-h-11 w-full items-center justify-center rounded-2xl border border-[#D9B972]/40 px-4 font-body text-sm font-semibold text-[#D9B972]">
            {tx(`${hiddenCount} tarjetas ocultas · Mostrar todas`, `${hiddenCount} hidden cards · Show all`)}
          </button>
        )}
        <ConnectNewsStrip />
        {CONNECT_GROUPS.map(group => {
          const items = visible.filter(s => s.group === group.id);
          if (!items.length) return null;
          return (
            <section key={group.id} aria-labelledby={`connect-${group.id}`}>
              <h2 id={`connect-${group.id}`} className="metal-title mb-3 font-body text-[11px] font-semibold uppercase tracking-[0.2em]">{tx(group.label, group.label_en)}</h2>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {items.map(s => <ConnectTileCard key={s.href} section={s} onEdit={isAdmin ? () => setEditing(s) : undefined} onHide={() => hideTile(s.href)} onShow={() => showTile(s.href)} />)}
              </div>
            </section>
          );
        })}
        {isAdmin && (
          <button type="button" onClick={() => setEditing({ group: 'belong' })} className="flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-calm-line font-body text-sm font-semibold text-calm-muted hover:border-calm-sage hover:text-calm-sage">
            <Plus size={16} /> {tx('Añadir sección', 'Add section')}
          </button>
        )}
      </main>
      {editing && <ConnectTileEditor tile={editing} onSave={saveTile} onClose={() => setEditing(null)} />}
    </SpaceFrame>
  );
}