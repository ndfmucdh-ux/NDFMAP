import { useState, useEffect } from "react";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import MobileHeader from "../components/MobileHeader";
import EditableHeader from "../components/EditableHeader";
import { useAuth } from "@/lib/AuthContext";
import { base44 } from "@/api/base44Client";
import { Users, Home, Shield, Mail, MapPin, User, Search, Award, Zap, Star } from "lucide-react";
import NetworkDirectorySearch from "../components/directory/NetworkDirectorySearch";
import MinistryDailyQuest from "../components/ministry/MinistryDailyQuest";

// The static casas from CasasDeVida.jsx
const CASAS = [
  { nombre: "Casa de Vida Norte", lider: "Familia García", dia: "Miércoles", hora: "7:00 PM", zona: "North Michigan", miembros: 12 },
  { nombre: "Casa de Vida Sur", lider: "Familia Rodríguez", dia: "Jueves", hora: "7:00 PM", zona: "South Michigan", miembros: 8 },
  { nombre: "Casa de Vida Este", lider: "Familia Martínez", dia: "Viernes", hora: "7:30 PM", zona: "East Michigan", miembros: 10 },
  { nombre: "Casa de Vida Oeste", lider: "Familia López", dia: "Sábado", hora: "6:00 PM", zona: "West Michigan", miembros: 9 },
];

export default function DirectorioMiembros() {
  const { user } = useAuth();
  const [tab, setTab] = useState("grupos");
  const [directory, setDirectory] = useState({ members: [], volunteers: [] });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (user) {
      base44.functions.invoke("getDirectoryData", {})
        .then(res => {
          setDirectory(res.data);
          setLoading(false);
        })
        .catch(() => setLoading(false));
    }
  }, [user]);

  if (!user) {
    return (
      <div className="bg-ndfm-dark min-h-screen">
        <Nav />
        <div className="py-48 px-6 text-center max-w-[600px] mx-auto">
            <Shield size={56} className="text-ndfm-gold/50 mx-auto mb-6" />
            <h2 className="font-serif font-black text-white text-[28px] mb-4">Directorio Privado</h2>
            <p className="font-serif text-white/60 text-[16px] mb-8 leading-relaxed">Debes iniciar sesión para acceder al directorio de miembros, grupos pequeños y perfiles de voluntarios de la comunidad.</p>
            <button onClick={() => base44.auth.redirectToLogin(window.location.href)} className="bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] px-8 py-3.5 rounded-full shadow-gold hover:bg-ndfm-gold-light transition-all">
              Iniciar Sesión Segura
            </button>
        </div>
        <Footer />
      </div>
    );
  }

  const { members, volunteers } = directory;
  const filteredMembers = members.filter(m => m.full_name?.toLowerCase().includes(search.toLowerCase()) || m.email?.toLowerCase().includes(search.toLowerCase()));

  // Group volunteers by area
  const volByArea = volunteers.reduce((acc, v) => {
    if (!acc[v.area]) acc[v.area] = [];
    acc[v.area].push(v);
    return acc;
  }, {});

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />
      <div className="relative bg-ndfm-deeper py-28 pt-36 px-6 text-center overflow-hidden">
        <div className="relative z-10 max-w-[680px] mx-auto hidden lg:block mb-4">
          <BackButton />
        </div>
        <MobileHeader title="Directorio" />
        <EditableHeader 
          pageId="directorio-miembros"
          icon={Users}
          defaultTag="COMUNIDAD PRIVADA"
          defaultTitle="Directorio de Miembros"
          defaultSubtitle="Conecta con la familia NDFM. Encuentra grupos pequeños, voluntarios y la red de miembros autorizados de forma segura."
          defaultImage="https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?w=1600&q=80"
        />
      </div>

      <div className="px-6 lg:px-20 max-w-[1100px] mx-auto pt-8">
        <MinistryDailyQuest
          ministryId="directorio"
          questTitle="Conoce a Alguien"
          questDescription="Busca un miembro en el directorio y envíale un saludo"
          xpReward={15}
        />
      </div>

      {/* Network Directory Search with Map */}
      <NetworkDirectorySearch />

      <div className="py-12 px-6 lg:px-20 max-w-[1100px] mx-auto min-h-[500px]">
        <div className="flex flex-wrap items-center justify-center gap-2 mb-10 border-b border-white/10 pb-6">
          {[{ id: "grupos", label: "Grupos Pequeños", icon: Home }, { id: "voluntarios", label: "Voluntarios", icon: Users }, { id: "miembros", label: "Red de Contacto", icon: User }].map(t => (
            <button key={t.id} onClick={() => setTab(t.id)} className={`flex items-center gap-2 font-sans text-[13px] font-semibold px-6 py-2.5 rounded-full transition-all duration-300 ${tab === t.id ? "bg-ndfm-gold text-ndfm-dark" : "bg-transparent text-white/50 hover:bg-white/5 hover:text-white"}`}>
              <t.icon size={16} /> {t.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="text-center py-20"><div className="w-8 h-8 border-4 border-white/20 border-t-ndfm-gold rounded-full animate-spin mx-auto"></div></div>
        ) : (
          <div>
            {tab === "grupos" && (
              <div className="grid md:grid-cols-2 gap-6 animate-fade-up">
                {CASAS.map(c => (
                  <div key={c.nombre} className="bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-2xl p-6 hover:border-[rgba(209,171,92,0.4)] transition-colors">
                    <div className="flex gap-4">
                      <div className="w-12 h-12 bg-ndfm-gold/10 rounded-xl flex items-center justify-center text-ndfm-gold flex-shrink-0"><Home size={20} /></div>
                      <div>
                        <h3 className="font-serif font-bold text-white text-[18px] mb-1">{c.nombre}</h3>
                        <p className="font-sans text-[13px] text-ndfm-gold font-semibold mb-2">Líder: {c.lider}</p>
                        <p className="font-sans text-[12px] text-white/60 mb-1 flex items-center gap-2"><MapPin size={12}/> {c.zona}</p>
                        <p className="font-sans text-[12px] text-white/60">{c.dia} · {c.hora}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {tab === "voluntarios" && (
              <div className="space-y-10 animate-fade-up">
                {Object.keys(volByArea).length === 0 ? (
                  <div className="text-center py-16 bg-ndfm-surface border border-white/5 rounded-3xl">
                    <Users size={40} className="text-white/20 mx-auto mb-4" />
                    <p className="text-white/40 font-serif text-[16px]">No hay perfiles de voluntarios registrados aún.</p>
                  </div>
                ) : (
                  Object.entries(volByArea).map(([area, vols]) => (
                    <div key={area} className="bg-ndfm-surface border border-white/10 rounded-2xl p-6">
                      <h3 className="font-serif font-bold text-white text-[20px] mb-4 pb-4 border-b border-white/10 flex items-center gap-2">
                         <span className="w-2 h-2 rounded-full bg-ndfm-gold"></span> {area}
                      </h3>
                      <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
                        {vols.map(v => (
                          <div key={v.id} className="bg-black/20 border border-white/5 rounded-xl p-4 flex items-center gap-3 hover:border-white/10 transition-colors">
                            <div className="w-10 h-10 bg-ndfm-gold/10 rounded-full flex items-center justify-center border border-ndfm-gold/20"><User size={16} className="text-ndfm-gold"/></div>
                            <div className="overflow-hidden">
                              <p className="font-sans font-bold text-[13px] text-white truncate">{v.voluntario_email}</p>
                              <p className="font-sans text-[11px] text-ndfm-gold/80">{v.status}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {tab === "miembros" && (
              <div className="animate-fade-up">
                <div className="mb-8 relative max-w-[500px] mx-auto">
                  <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
                  <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar miembros por nombre o correo..." className="w-full bg-ndfm-surface border border-white/10 rounded-2xl py-3.5 pl-12 pr-4 text-white font-sans text-[14px] focus:outline-none focus:border-ndfm-gold transition-colors shadow-inner" />
                </div>
                <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-5">
                  {filteredMembers.map(m => {
                    const pts = m.points || 0;
                    let badge = null;
                    if (pts >= 1000) badge = { icon: "👑", text: "Líder" };
                    else if (pts >= 500) badge = { icon: "🛡️", text: "Guardián" };
                    else if (pts >= 200) badge = { icon: "🔥", text: "Consistente" };
                    else if (pts > 0) badge = { icon: "🌱", text: "Paso de Fe" };

                    return (
                      <div key={m.id} className="bg-ndfm-surface border border-[rgba(209,171,92,0.15)] hover:border-[rgba(209,171,92,0.4)] hover:shadow-lg transition-all duration-300 rounded-2xl p-5 group relative">
                        <div className="flex items-center gap-4 mb-4">
                          <div className="relative w-14 h-14 rounded-full flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform bg-black/20 border border-[rgba(209,171,92,0.3)]">
                            {m.avatar_url ? (
                              <img src={m.avatar_url} alt="" className="w-full h-full rounded-full object-cover" />
                            ) : (
                              <User size={24} className="text-ndfm-gold" />
                            )}
                            {badge && (
                              <div className="absolute -bottom-1 -right-1 bg-ndfm-dark border border-ndfm-gold/50 text-[10px] w-6 h-6 rounded-full flex items-center justify-center shadow-lg" title={badge.text}>
                                {badge.icon}
                              </div>
                            )}
                          </div>
                          <div className="overflow-hidden flex-1">
                            <p className="font-serif font-bold text-white text-[16px] truncate" title={m.profile_name || m.full_name}>{m.profile_name || m.full_name}</p>
                            <div className="flex items-center gap-2 mt-1">
                              <span className="inline-block font-sans text-[9px] uppercase font-bold tracking-wider text-ndfm-gold bg-ndfm-gold/10 px-2 py-0.5 rounded-full">{m.role || "Miembro"}</span>
                              {pts > 0 && (
                                <span className="flex items-center gap-1 font-sans text-[10px] text-ndfm-gold font-bold">
                                  <Zap size={10} className="fill-ndfm-gold/50" /> {pts}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 text-white/50 font-sans text-[12px] truncate pt-3 border-t border-white/5">
                          <Mail size={12} className="flex-shrink-0" /> {m.email}
                        </div>
                      </div>
                    );
                  })}
                  {filteredMembers.length === 0 && (
                    <div className="col-span-full text-center py-16 bg-ndfm-surface border border-white/5 rounded-3xl">
                       <Search size={40} className="text-white/20 mx-auto mb-4" />
                       <p className="text-white/40 font-serif text-[16px]">No se encontraron miembros.</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}