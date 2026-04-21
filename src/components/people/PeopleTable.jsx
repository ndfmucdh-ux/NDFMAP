import { useState, useMemo } from "react";
import { Search, Filter, ChevronDown, ChevronUp, User, X, TrendingUp, AlertTriangle } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { es } from "date-fns/locale";

const ROLE_LABELS = {
  master_admin: "Master", admin: "Admin", user: "Miembro", pastor: "Pastor", lider: "Líder",
  worship_leader: "Adoración", av_team: "A/V", production: "Producción",
  floor_manager: "Floor Mgr", mentor: "Mentor", pastoral_care: "Pastoral",
  group_leader: "Líder Grupo", casa_vida_leader: "Líder Casa",
};
const ROLE_COLORS = {
  master_admin: "bg-amber-500/20 text-amber-400", admin: "bg-red-500/20 text-red-400", pastor: "bg-purple-500/20 text-purple-400",
  lider: "bg-blue-500/20 text-blue-400", worship_leader: "bg-pink-500/20 text-pink-400",
  mentor: "bg-indigo-500/20 text-indigo-400", group_leader: "bg-emerald-500/20 text-emerald-400",
  casa_vida_leader: "bg-teal-500/20 text-teal-400", pastoral_care: "bg-rose-500/20 text-rose-400",
};

const LEVEL_COLORS = {
  muy_activo: "text-green-400", activo: "text-blue-400", moderado: "text-yellow-400", bajo: "text-orange-400", dormido: "text-red-400",
};
const LEVEL_BG = {
  muy_activo: "bg-green-500/10", activo: "bg-blue-500/10", moderado: "bg-yellow-500/10", bajo: "bg-orange-500/10", dormido: "bg-red-500/10",
};

export default function PeopleTable({ members, onSelectPerson, engagementMap }) {
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [levelFilter, setLevelFilter] = useState("all");
  const [sortField, setSortField] = useState("score");
  const [sortDir, setSortDir] = useState("desc");
  const [showFilters, setShowFilters] = useState(false);

  const roles = useMemo(() => {
    const r = new Set();
    members.forEach(m => r.add(m.role || "user"));
    return Array.from(r).sort();
  }, [members]);

  const filtered = useMemo(() => {
    let list = [...members];
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(m =>
        m.full_name?.toLowerCase().includes(q) ||
        m.email?.toLowerCase().includes(q)
      );
    }
    if (roleFilter !== "all") list = list.filter(m => (m.role || "user") === roleFilter);
    if (levelFilter !== "all" && engagementMap) {
      list = list.filter(m => (engagementMap[m.email]?.level || "dormido") === levelFilter);
    }

    list.sort((a, b) => {
      if (sortField === "score") {
        const as = engagementMap?.[a.email]?.score || 0;
        const bs = engagementMap?.[b.email]?.score || 0;
        return sortDir === "asc" ? as - bs : bs - as;
      }
      const av = (a[sortField] || "").toString().toLowerCase();
      const bv = (b[sortField] || "").toString().toLowerCase();
      return sortDir === "asc" ? av.localeCompare(bv) : bv.localeCompare(av);
    });
    return list;
  }, [members, search, roleFilter, levelFilter, sortField, sortDir, engagementMap]);

  const toggleSort = (field) => {
    if (sortField === field) setSortDir(sortDir === "asc" ? "desc" : "asc");
    else { setSortField(field); setSortDir(field === "score" ? "desc" : "asc"); }
  };

  const SortIcon = ({ field }) => {
    if (sortField !== field) return null;
    return sortDir === "asc" ? <ChevronUp size={12} /> : <ChevronDown size={12} />;
  };

  const getEngagement = (email) => engagementMap?.[email] || { score: 0, level: "dormido" };

  const ScoreBadge = ({ email }) => {
    const eng = getEngagement(email);
    return (
      <div className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full ${LEVEL_BG[eng.level]}`}>
        <div className={`w-1.5 h-1.5 rounded-full ${eng.level === "muy_activo" ? "bg-green-400" : eng.level === "activo" ? "bg-blue-400" : eng.level === "moderado" ? "bg-yellow-400" : eng.level === "bajo" ? "bg-orange-400" : "bg-red-400"}`} />
        <span className={`font-sans text-[10px] font-bold ${LEVEL_COLORS[eng.level]}`}>{eng.score}</span>
      </div>
    );
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="flex-1 relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Buscar por nombre o email..."
            className="w-full bg-ndfm-surface border border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-white font-sans text-[13px] focus:outline-none focus:border-ndfm-gold transition-colors" />
          {search && <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white"><X size={14} /></button>}
        </div>
        <button onClick={() => setShowFilters(!showFilters)}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-sans text-[12px] font-bold border transition-all ${showFilters ? "bg-ndfm-gold/15 border-ndfm-gold/40 text-ndfm-gold" : "bg-ndfm-surface border-white/10 text-white/50"}`}>
          <Filter size={14} /> Filtros {(roleFilter !== "all" || levelFilter !== "all") && <span className="w-2 h-2 rounded-full bg-ndfm-gold" />}
        </button>
      </div>

      {showFilters && (
        <div className="mb-4 p-3 bg-ndfm-surface border border-white/8 rounded-xl space-y-3">
          <div>
            <p className="font-sans text-[9px] text-white/30 uppercase tracking-wider mb-1.5">Rol</p>
            <div className="flex flex-wrap gap-1.5">
              <button onClick={() => setRoleFilter("all")} className={`px-3 py-1.5 rounded-lg font-sans text-[10px] font-bold ${roleFilter === "all" ? "bg-ndfm-gold text-ndfm-dark" : "bg-white/5 text-white/50"}`}>Todos</button>
              {roles.map(r => (
                <button key={r} onClick={() => setRoleFilter(r)} className={`px-3 py-1.5 rounded-lg font-sans text-[10px] font-bold ${roleFilter === r ? "bg-ndfm-gold text-ndfm-dark" : "bg-white/5 text-white/50"}`}>
                  {ROLE_LABELS[r] || r}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="font-sans text-[9px] text-white/30 uppercase tracking-wider mb-1.5">Engagement</p>
            <div className="flex flex-wrap gap-1.5">
              {[{ k: "all", l: "Todos" }, { k: "muy_activo", l: "Muy Activo" }, { k: "activo", l: "Activo" }, { k: "moderado", l: "Moderado" }, { k: "bajo", l: "Bajo" }, { k: "dormido", l: "Dormido" }].map(opt => (
                <button key={opt.k} onClick={() => setLevelFilter(opt.k)} className={`px-3 py-1.5 rounded-lg font-sans text-[10px] font-bold ${levelFilter === opt.k ? "bg-ndfm-gold text-ndfm-dark" : "bg-white/5 text-white/50"}`}>
                  {opt.l}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <p className="font-sans text-[11px] text-white/30 mb-3">{filtered.length} persona{filtered.length !== 1 ? "s" : ""}</p>

      {/* Desktop Table */}
      <div className="hidden lg:block bg-ndfm-surface border border-white/8 rounded-2xl overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-white/8">
              {[
                { field: "full_name", label: "Nombre" },
                { field: "email", label: "Email" },
                { field: "role", label: "Rol" },
                { field: "score", label: "Engagement" },
                { field: "created_date", label: "Registrado" },
              ].map(col => (
                <th key={col.field} onClick={() => toggleSort(col.field)}
                  className="text-left px-4 py-3 font-sans text-[10px] font-bold text-white/40 uppercase tracking-wider cursor-pointer hover:text-ndfm-gold transition-colors select-none">
                  <span className="flex items-center gap-1">{col.label} <SortIcon field={col.field} /></span>
                </th>
              ))}
              <th className="w-10" />
            </tr>
          </thead>
          <tbody>
            {filtered.map(m => {
              const eng = getEngagement(m.email);
              return (
                <tr key={m.id} onClick={() => onSelectPerson(m)}
                  className="border-b border-white/5 hover:bg-white/3 cursor-pointer transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-ndfm-gold/10 border border-ndfm-gold/20 flex items-center justify-center overflow-hidden shrink-0">
                        {m.avatar_url ? <img src={m.avatar_url} className="w-full h-full object-cover" /> : <User size={14} className="text-ndfm-gold" />}
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-sans text-[13px] font-bold text-white">{m.full_name || "Sin nombre"}</span>
                        {eng.isNew && <span className="px-1.5 py-0.5 rounded font-sans text-[8px] font-bold bg-green-500/20 text-green-400">NEW</span>}
                        {eng.isInactive && <AlertTriangle size={11} className="text-red-400/60" />}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-sans text-[12px] text-white/50">{m.email}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-block px-2 py-0.5 rounded-full font-sans text-[9px] font-bold ${ROLE_COLORS[m.role] || "bg-white/10 text-white/50"}`}>
                      {ROLE_LABELS[m.role] || m.role || "Miembro"}
                    </span>
                  </td>
                  <td className="px-4 py-3"><ScoreBadge email={m.email} /></td>
                  <td className="px-4 py-3 font-sans text-[11px] text-white/30">
                    {m.created_date ? formatDistanceToNow(new Date(m.created_date), { addSuffix: true, locale: es }) : "—"}
                  </td>
                  <td className="px-2"><ChevronDown size={14} className="text-white/15 rotate-[-90deg]" /></td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="text-center py-12"><Search size={32} className="text-white/15 mx-auto mb-2" /><p className="font-sans text-[12px] text-white/30">No se encontraron personas</p></div>
        )}
      </div>

      {/* Mobile Cards */}
      <div className="lg:hidden space-y-2">
        {filtered.map(m => {
          const eng = getEngagement(m.email);
          return (
            <button key={m.id} onClick={() => onSelectPerson(m)}
              className="w-full text-left bg-ndfm-surface border border-white/8 rounded-xl p-3 hover:border-ndfm-gold/30 transition-all flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-ndfm-gold/10 border border-ndfm-gold/20 flex items-center justify-center overflow-hidden shrink-0">
                {m.avatar_url ? <img src={m.avatar_url} className="w-full h-full object-cover" /> : <User size={16} className="text-ndfm-gold" />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <p className="font-sans text-[13px] font-bold text-white truncate">{m.full_name || "Sin nombre"}</p>
                  {eng.isInactive && <AlertTriangle size={10} className="text-red-400/60 shrink-0" />}
                </div>
                <p className="font-sans text-[11px] text-white/40 truncate">{m.email}</p>
              </div>
              <ScoreBadge email={m.email} />
            </button>
          );
        })}
        {filtered.length === 0 && (
          <div className="text-center py-12 bg-ndfm-surface border border-white/5 rounded-2xl"><Search size={32} className="text-white/15 mx-auto mb-2" /><p className="font-sans text-[12px] text-white/30">No se encontraron personas</p></div>
        )}
      </div>
    </div>
  );
}