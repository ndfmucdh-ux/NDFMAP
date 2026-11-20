import { useState, useEffect } from "react";
import { useAuth } from "@/lib/AuthContext";
import { base44 } from "@/api/base44Client";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import PageHero from "../components/shared/PageHero";
import { MemberGridCard, MemberDetailModal } from "../components/members/MemberCard";
import { Users, Search, Shield } from "lucide-react";

export default function NuevosMiembros() {
  const { user } = useAuth();
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedMember, setSelectedMember] = useState(null);
  const [filterRole, setFilterRole] = useState("all");

  /* Fetch + real-time subscription */
  useEffect(() => {
    base44.entities.User.list("-created_date", 200)
      .then(setMembers)
      .catch(() => {})
      .finally(() => setLoading(false));

    const unsub = base44.entities.User.subscribe((event) => {
      if (event.type === "create") {
        setMembers(prev => [event.data, ...prev]);
      } else if (event.type === "update") {
        setMembers(prev => prev.map(m => m.id === event.id ? event.data : m));
      } else if (event.type === "delete") {
        setMembers(prev => prev.filter(m => m.id !== event.id));
      }
    });
    return unsub;
  }, []);

  /* Filter */
  const filtered = members.filter(m => {
    if (filterRole !== "all" && m.role !== filterRole) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (m.full_name || "").toLowerCase().includes(q) ||
             (m.profile_name || "").toLowerCase().includes(q) ||
             (m.email || "").toLowerCase().includes(q);
    }
    return true;
  });

  /* Unique roles for filter */
  const roles = [...new Set(members.map(m => m.role).filter(Boolean))];

  if (!user) {
    return (
      <div className="bg-ndfm-dark min-h-screen">
        <Nav />
        <div className="py-48 px-6 text-center max-w-[500px] mx-auto">
          <Shield size={48} className="text-ndfm-gold/50 mx-auto mb-6" />
          <h2 className="font-serif font-black text-white text-[28px] mb-3">Miembros NDFM</h2>
          <p className="font-serif text-white/50 text-[15px] mb-8">Inicia sesión para ver el directorio de miembros.</p>
          <button onClick={() => base44.auth.redirectToLogin(window.location.href)} className="bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] px-8 py-3.5 rounded-full shadow-gold hover:bg-ndfm-gold-light transition-all">
            Iniciar Sesión
          </button>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <PageHero
        pageId="nuevos-miembros"
        icon={Users}
        tag="COMUNIDAD NDFM"
        title="Miembros"
        subtitle="Conoce a la familia de Nación de Fe Michigan. Cada miembro es una pieza clave del cuerpo de Cristo."
        image="https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=1600&q=80"
        mobileTitle="Miembros"
        backFallback="/comunidad"
      />

      <div className="max-w-[1100px] mx-auto px-4 lg:px-6 py-8">
        {/* Stats Bar */}
        <div className="flex flex-wrap gap-3 mb-6">
          <div className="bg-white/[0.05] border border-white/[0.08] rounded-xl px-4 py-3 flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-ndfm-gold/15 flex items-center justify-center">
              <Users size={16} className="text-ndfm-gold" />
            </div>
            <div>
              <p className="font-sans font-black text-white text-[18px]">{members.length}</p>
              <p className="font-sans text-[9px] text-white/35 uppercase tracking-wider">Total Miembros</p>
            </div>
          </div>
          <div className="bg-white/[0.05] border border-white/[0.08] rounded-xl px-4 py-3 flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-[#D9B972] animate-pulse" />
            <p className="font-sans text-[11px] text-white/40">Actualizaciones en tiempo real</p>
          </div>
        </div>

        {/* Search + Filter */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/25" />
            <input
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Buscar por nombre o email..."
              className="w-full pl-11 pr-4 py-3 bg-white/[0.04] border border-white/[0.08] rounded-xl text-white font-sans text-[14px] focus:border-ndfm-gold/40 outline-none transition-colors placeholder:text-white/20"
            />
          </div>
          <div className="flex gap-1.5 overflow-x-auto pb-1" style={{ scrollbarWidth: "none" }}>
            <FilterPill label="Todos" active={filterRole === "all"} onClick={() => setFilterRole("all")} />
            {roles.map(r => (
              <FilterPill key={r} label={r} active={filterRole === r} onClick={() => setFilterRole(r)} />
            ))}
          </div>
        </div>

        {/* Members Grid */}
        {loading ? (
          <div className="text-center py-20">
            <div className="w-8 h-8 border-4 border-white/10 border-t-ndfm-gold rounded-full animate-spin mx-auto" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 bg-white/[0.02] rounded-2xl border border-white/[0.05]">
            <Users size={32} className="text-white/15 mx-auto mb-3" />
            <p className="font-sans text-white/30 text-[13px]">No se encontraron miembros</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {filtered.map(m => (
              <MemberGridCard key={m.id} member={m} onClick={setSelectedMember} />
            ))}
          </div>
        )}
      </div>

      {/* Member Detail Modal */}
      <MemberDetailModal member={selectedMember} onClose={() => setSelectedMember(null)} />

      <Footer />
    </div>
  );
}

function FilterPill({ label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`shrink-0 font-sans text-[11px] font-bold px-4 py-2 rounded-full border transition-all capitalize ${
        active
          ? "bg-ndfm-gold text-ndfm-dark border-ndfm-gold"
          : "text-white/40 border-white/10 hover:border-white/20 hover:text-white/60"
      }`}
    >
      {label}
    </button>
  );
}