import { useState, useMemo } from "react";
import { Search, Filter, ChevronDown, ChevronUp, Mail, Phone, Calendar, Shield, Zap, User, X } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { es } from "date-fns/locale";

const ROLE_LABELS = {
  admin: "Admin", user: "Miembro", pastor: "Pastor", lider: "Líder",
  worship_leader: "Adoración", av_team: "A/V", production: "Producción",
  floor_manager: "Floor Mgr", mentor: "Mentor", pastoral_care: "Pastoral",
  group_leader: "Líder Grupo", casa_vida_leader: "Líder Casa",
};
const ROLE_COLORS = {
  admin: "bg-red-500/20 text-red-400", pastor: "bg-purple-500/20 text-purple-400",
  lider: "bg-blue-500/20 text-blue-400", worship_leader: "bg-pink-500/20 text-pink-400",
};

export default function PeopleTable({ members, onSelectPerson }) {
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [sortField, setSortField] = useState("full_name");
  const [sortDir, setSortDir] = useState("asc");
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
        m.email?.toLowerCase().includes(q) ||
        m.phone?.toLowerCase().includes(q)
      );
    }
    if (roleFilter !== "all") list = list.filter(m => (m.role || "user") === roleFilter);

    list.sort((a, b) => {
      const av = (a[sortField] || "").toString().toLowerCase();
      const bv = (b[sortField] || "").toString().toLowerCase();
      return sortDir === "asc" ? av.localeCompare(bv) : bv.localeCompare(av);
    });
    return list;
  }, [members, search, roleFilter, sortField, sortDir]);

  const toggleSort = (field) => {
    if (sortField === field) setSortDir(sortDir === "asc" ? "desc" : "asc");
    else { setSortField(field); setSortDir("asc"); }
  };

  const SortIcon = ({ field }) => {
    if (sortField !== field) return null;
    return sortDir === "asc" ? <ChevronUp size={12} /> : <ChevronDown size={12} />;
  };

  return (
    <div>
      {/* Search & Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="flex-1 relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Buscar por nombre, email o teléfono..."
            className="w-full bg-ndfm-surface border border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-white font-sans text-[13px] focus:outline-none focus:border-ndfm-gold transition-colors" />
          {search && <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white"><X size={14} /></button>}
        </div>
        <button onClick={() => setShowFilters(!showFilters)}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-sans text-[12px] font-bold border transition-all ${showFilters ? "bg-ndfm-gold/15 border-ndfm-gold/40 text-ndfm-gold" : "bg-ndfm-surface border-white/10 text-white/50"}`}>
          <Filter size={14} /> Filtros {roleFilter !== "all" && <span className="w-2 h-2 rounded-full bg-ndfm-gold" />}
        </button>
      </div>

      {showFilters && (
        <div className="flex flex-wrap gap-2 mb-4 p-3 bg-ndfm-surface border border-white/8 rounded-xl">
          <button onClick={() => setRoleFilter("all")}
            className={`px-3 py-1.5 rounded-lg font-sans text-[11px] font-bold transition-all ${roleFilter === "all" ? "bg-ndfm-gold text-ndfm-dark" : "bg-white/5 text-white/50"}`}>
            Todos
          </button>
          {roles.map(r => (
            <button key={r} onClick={() => setRoleFilter(r)}
              className={`px-3 py-1.5 rounded-lg font-sans text-[11px] font-bold transition-all ${roleFilter === r ? "bg-ndfm-gold text-ndfm-dark" : "bg-white/5 text-white/50"}`}>
              {ROLE_LABELS[r] || r}
            </button>
          ))}
        </div>
      )}

      <p className="font-sans text-[11px] text-white/30 mb-3">{filtered.length} persona{filtered.length !== 1 ? "s" : ""}</p>

      {/* Table — Desktop */}
      <div className="hidden lg:block bg-ndfm-surface border border-white/8 rounded-2xl overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-white/8">
              {[
                { field: "full_name", label: "Nombre" },
                { field: "email", label: "Email" },
                { field: "role", label: "Rol" },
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
            {filtered.map(m => (
              <tr key={m.id} onClick={() => onSelectPerson(m)}
                className="border-b border-white/5 hover:bg-white/3 cursor-pointer transition-colors">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-ndfm-gold/10 border border-ndfm-gold/20 flex items-center justify-center overflow-hidden shrink-0">
                      {m.avatar_url ? <img src={m.avatar_url} className="w-full h-full object-cover" /> : <User size={14} className="text-ndfm-gold" />}
                    </div>
                    <span className="font-sans text-[13px] font-bold text-white">{m.full_name || "Sin nombre"}</span>
                  </div>
                </td>
                <td className="px-4 py-3 font-sans text-[12px] text-white/50">{m.email}</td>
                <td className="px-4 py-3">
                  <span className={`inline-block px-2 py-0.5 rounded-full font-sans text-[9px] font-bold ${ROLE_COLORS[m.role] || "bg-white/10 text-white/50"}`}>
                    {ROLE_LABELS[m.role] || m.role || "Miembro"}
                  </span>
                </td>
                <td className="px-4 py-3 font-sans text-[11px] text-white/30">
                  {m.created_date ? formatDistanceToNow(new Date(m.created_date), { addSuffix: true, locale: es }) : "—"}
                </td>
                <td className="px-2"><ChevronDown size={14} className="text-white/15 rotate-[-90deg]" /></td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="text-center py-12"><Search size={32} className="text-white/15 mx-auto mb-2" /><p className="font-sans text-[12px] text-white/30">No se encontraron personas</p></div>
        )}
      </div>

      {/* Cards — Mobile */}
      <div className="lg:hidden space-y-2">
        {filtered.map(m => (
          <button key={m.id} onClick={() => onSelectPerson(m)}
            className="w-full text-left bg-ndfm-surface border border-white/8 rounded-xl p-3 hover:border-ndfm-gold/30 transition-all flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-ndfm-gold/10 border border-ndfm-gold/20 flex items-center justify-center overflow-hidden shrink-0">
              {m.avatar_url ? <img src={m.avatar_url} className="w-full h-full object-cover" /> : <User size={16} className="text-ndfm-gold" />}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-sans text-[13px] font-bold text-white truncate">{m.full_name || "Sin nombre"}</p>
              <p className="font-sans text-[11px] text-white/40 truncate">{m.email}</p>
            </div>
            <span className={`px-2 py-0.5 rounded-full font-sans text-[9px] font-bold shrink-0 ${ROLE_COLORS[m.role] || "bg-white/10 text-white/50"}`}>
              {ROLE_LABELS[m.role] || m.role || "Miembro"}
            </span>
          </button>
        ))}
        {filtered.length === 0 && (
          <div className="text-center py-12 bg-ndfm-surface border border-white/5 rounded-2xl"><Search size={32} className="text-white/15 mx-auto mb-2" /><p className="font-sans text-[12px] text-white/30">No se encontraron personas</p></div>
        )}
      </div>
    </div>
  );
}