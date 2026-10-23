import { useState, useEffect } from "react";
import { Users, Home, Shield, MapPin, User, Search } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { base44 } from "@/api/base44Client";
import SpaceFrame from "@/components/remodel/SpaceFrame";
import NetworkDirectorySearch from "@/components/directory/NetworkDirectorySearch";
import ConnectHero from "@/components/conectar/ConnectHero";
import ConnectChips from "@/components/conectar/ConnectChips";
import ConnectEmpty from "@/components/conectar/ConnectEmpty";
import MemberDirectoryCard from "@/components/conectar/MemberDirectoryCard";
import ContactMemberDialog from "@/components/conectar/ContactMemberDialog";
import { calmInput, calmPrimary, calmEyebrow } from "@/components/conectar/connectStyles";
import useTx from "@/components/conectar/useTx";


export default function DirectorioMiembros() {
  const { user } = useAuth();
  const tx = useTx();
  const [tab, setTab] = useState("grupos");
  const [directory, setDirectory] = useState({ members: [], volunteers: [] });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [casas, setCasas] = useState([]);
  const [contactTarget, setContactTarget] = useState(null);

  useEffect(() => {
    if (!user) return;
    Promise.all([
      base44.functions.invoke("getDirectoryData", {}).then(res => setDirectory(res.data)).catch(() => {}),
      base44.entities.CasaDeVida.list("name", 100).then(setCasas).catch(() => {}),
    ]).finally(() => setLoading(false));
  }, [user]);

  const { members = [], volunteers = [] } = directory;
  const q = search.toLowerCase();
  const filteredMembers = members.filter(m => (m.profile_name || m.full_name || "").toLowerCase().includes(q));
  const volByArea = volunteers.reduce((acc, v) => ({ ...acc, [v.area]: [...(acc[v.area] || []), v] }), {});

  return (
    <SpaceFrame showHeader={false}>
      <ConnectHero pageId="directorio-miembros" tag={tx("Comunidad privada", "Private community")} title={tx("Directorio de Miembros", "Member Directory")}
        subtitle={tx("Encuentra grupos pequeños, voluntarios y la red de miembros de forma segura.", "Find small groups, volunteers, and the member network — securely.")}
        image="https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?w=1800&q=80" />
      <main className="mx-auto max-w-6xl space-y-16 px-5 py-12 lg:px-10">
        <NetworkDirectorySearch />
        <section aria-labelledby="family-directory-heading">
          <p className={calmEyebrow}>{tx("Familia NDFM", "NDFM family")}</p>
          <h2 id="family-directory-heading" className="mt-2 font-display text-4xl text-calm-ink">{tx("Nuestra casa", "Our house")}</h2>
          {!user ? (
            <div className="mt-6"><ConnectEmpty icon={Shield} title={tx("Directorio privado", "Private directory")} text={tx("Inicia sesión para ver grupos, voluntarios y miembros.", "Sign in to see groups, volunteers, and members.")}>
              <button type="button" onClick={() => base44.auth.redirectToLogin(window.location.href)} className={calmPrimary}>{tx("Iniciar sesión", "Sign in")}</button>
            </ConnectEmpty></div>
          ) : (
            <>
              <div className="mt-6"><ConnectChips label={tx("Secciones", "Sections")} value={tab} onChange={setTab} options={[{ id: "grupos", label: tx("Grupos pequeños", "Small groups") }, { id: "voluntarios", label: tx("Voluntarios", "Volunteers") }, { id: "miembros", label: tx("Red de contacto", "Contacts") }]} /></div>
              <div className="mt-6">
                {loading ? <ConnectEmpty loading /> : tab === "grupos" ? (
                  casas.length === 0 ? <ConnectEmpty icon={Home} title={tx("Grupos próximamente", "Groups coming soon")} /> : (
                  <div className="grid gap-4 md:grid-cols-2">{casas.map(c => (
                    <article key={c.id} className="flex gap-4 rounded-2xl border border-calm-line bg-calm-paper p-6">
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-calm-sand text-calm-sage"><Home size={19} /></span>
                      <div className="font-body text-sm text-calm-muted"><h3 className="font-display text-2xl text-calm-ink">{c.name}</h3>{c.leader && <p className="mt-1 font-semibold text-calm-sage">{tx("Líder", "Leader")}: {c.leader}</p>}{c.zone && <p className="mt-1 flex items-center gap-1.5"><MapPin size={13} /> {c.zone}</p>}{(c.day || c.time) && <p>{[c.day, c.time].filter(Boolean).join(" · ")}</p>}</div>
                    </article>
                  ))}</div>)
                ) : tab === "voluntarios" ? (
                  Object.keys(volByArea).length === 0 ? <ConnectEmpty icon={Users} title={tx("Aún no hay voluntarios registrados.", "No volunteers registered yet.")} /> : (
                    <div className="space-y-5">{Object.entries(volByArea).map(([area, vols]) => (
                      <div key={area} className="rounded-2xl border border-calm-line bg-calm-paper p-6">
                        <h3 className="border-b border-calm-line pb-3 font-display text-2xl text-calm-ink">{area}</h3>
                        <div className="mt-4 grid gap-3 sm:grid-cols-2 md:grid-cols-3">{vols.map(v => (
                          <div key={v.id} className="flex items-center gap-3 rounded-xl bg-calm-bg p-3"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-calm-sand text-calm-sage"><User size={15} /></span><div className="min-w-0 font-body"><p className="truncate text-sm font-semibold text-calm-ink">{v.name || tx("Voluntario", "Volunteer")}</p><p className="text-xs text-calm-sage">{v.status}</p></div></div>
                        ))}</div>
                      </div>
                    ))}</div>
                  )
                ) : (
                  <>
                    <div className="relative mb-6 max-w-md"><Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-calm-muted" /><input className={`${calmInput} pl-10`} value={search} onChange={e => setSearch(e.target.value)} aria-label={tx("Buscar miembros", "Search members")} placeholder={tx("Buscar por nombre…", "Search by name…")} /></div>
                    {filteredMembers.length === 0 ? <ConnectEmpty icon={Search} title={tx("No se encontraron miembros.", "No members found.")} /> : <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">{filteredMembers.map(m => <MemberDirectoryCard key={m.id} member={m} onContact={setContactTarget} contactLabel={tx("Contactar", "Contact")} />)}</div>}
                    <ContactMemberDialog member={contactTarget} onClose={() => setContactTarget(null)} />
                  </>
                )}
              </div>
            </>
          )}
        </section>
      </main>
    </SpaceFrame>
  );
}