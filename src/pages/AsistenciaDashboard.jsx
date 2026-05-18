import { useState, useEffect, useMemo } from "react";
import { useAuth } from "@/lib/AuthContext";
import { base44 } from "@/api/base44Client";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { Users, Calendar, GraduationCap, Heart, Church, Search, ChevronDown, ChevronUp, User } from "lucide-react";

const CATEGORY_CONFIG = {
  evento: { label: "Eventos", icon: Calendar, color: "from-amber-500 to-orange-600", bg: "bg-amber-500/10", border: "border-amber-500/20", text: "text-amber-400" },
  clase: { label: "Clases / Escuelas", icon: GraduationCap, color: "from-blue-500 to-cyan-600", bg: "bg-blue-500/10", border: "border-blue-500/20", text: "text-blue-400" },
  fellowship: { label: "Fellowships", icon: Heart, color: "from-pink-500 to-rose-600", bg: "bg-pink-500/10", border: "border-pink-500/20", text: "text-pink-400" },
  servicio: { label: "Servicios", icon: Church, color: "from-purple-500 to-violet-600", bg: "bg-purple-500/10", border: "border-purple-500/20", text: "text-purple-400" },
  otro: { label: "Otros", icon: Users, color: "from-gray-500 to-slate-600", bg: "bg-gray-500/10", border: "border-gray-500/20", text: "text-gray-400" },
};

export default function AsistenciaDashboard() {
  const { user } = useAuth();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedEvent, setExpandedEvent] = useState(null);
  const [filterCategory, setFilterCategory] = useState("all");

  useEffect(() => {
    base44.entities.Asistencia.filter({ status: "presente" }, "-date", 500)
      .then(setRecords)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  /* Group by event_name */
  const grouped = useMemo(() => {
    const map = {};
    records.forEach(r => {
      const key = r.event_name || "Sin nombre";
      if (!map[key]) map[key] = { name: key, category: r.category || "evento", date: r.date, attendees: [] };
      // Keep most recent date
      if (r.date > map[key].date) map[key].date = r.date;
      // Deduplicate by email
      if (!map[key].attendees.find(a => a.email === r.user_email)) {
        map[key].attendees.push({ name: r.user_name, email: r.user_email, date: r.date });
      }
    });
    return Object.values(map).sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  }, [records]);

  /* Filter */
  const filtered = grouped.filter(g => {
    if (filterCategory !== "all" && g.category !== filterCategory) return false;
    if (searchQuery && !g.name.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  /* Category stats */
  const catStats = useMemo(() => {
    const s = {};
    grouped.forEach(g => {
      const cat = g.category || "evento";
      if (!s[cat]) s[cat] = { count: 0, attendees: 0 };
      s[cat].count++;
      s[cat].attendees += g.attendees.length;
    });
    return s;
  }, [grouped]);

  const totalAttendees = records.length;
  const uniqueAttendees = new Set(records.map(r => r.user_email)).size;

  if (!user) {
    return (
      <div className="bg-ndfm-dark min-h-screen">
        <Nav />
        <div className="py-48 px-6 text-center">
          <p className="text-white/50 font-serif">Inicia sesión para ver el dashboard.</p>
          <button onClick={() => base44.auth.redirectToLogin()} className="mt-4 bg-ndfm-gold text-ndfm-dark font-sans font-bold px-6 py-3 rounded-full">Iniciar Sesión</button>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />

      {/* Hero */}
      <div className="relative bg-ndfm-deeper pt-28 lg:pt-32 pb-10 px-6 overflow-hidden">
        <div className="absolute inset-0">
          <img src="https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1600&q=80" alt="" className="w-full h-full object-cover opacity-15" />
          <div className="absolute inset-0 bg-gradient-to-b from-ndfm-deeper/60 to-ndfm-deeper" />
        </div>
        <div className="relative z-10 max-w-[1000px] mx-auto">
          <BackButton fallback="/asistencia" />
          <div className="mt-4">
            <span className="font-sans text-[9px] font-bold tracking-[3px] text-ndfm-gold/60 uppercase">Base de Datos</span>
            <h1 className="font-serif font-black text-white text-[28px] lg:text-[36px] mt-1">Dashboard de Asistencia</h1>
            <p className="font-serif text-white/40 text-[14px] mt-2">Visualiza la asistencia por eventos, clases y fellowships.</p>
          </div>
        </div>
      </div>

      <div className="max-w-[1000px] mx-auto px-4 lg:px-6 py-8">
        {/* Top Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-8">
          <StatCard label="Total Registros" value={totalAttendees} icon={Users} gradient="from-ndfm-gold to-amber-500" />
          <StatCard label="Asistentes Únicos" value={uniqueAttendees} icon={User} gradient="from-blue-500 to-cyan-600" />
          <StatCard label="Eventos" value={grouped.length} icon={Calendar} gradient="from-purple-500 to-violet-600" />
          <StatCard label="Categorías" value={Object.keys(catStats).length} icon={Church} gradient="from-pink-500 to-rose-600" />
        </div>

        {/* Category Breakdown */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2 mb-8">
          {Object.entries(CATEGORY_CONFIG).map(([key, cfg]) => {
            const stats = catStats[key] || { count: 0, attendees: 0 };
            const Icon = cfg.icon;
            const isActive = filterCategory === key;
            return (
              <button
                key={key}
                onClick={() => setFilterCategory(filterCategory === key ? "all" : key)}
                className={`p-3 rounded-xl border transition-all text-left ${isActive ? `${cfg.bg} ${cfg.border} ring-1 ring-current` : "bg-white/[0.03] border-white/[0.06] hover:border-white/15"}`}
              >
                <Icon size={16} className={isActive ? cfg.text : "text-white/30"} />
                <p className={`font-sans font-bold text-[12px] mt-1.5 ${isActive ? cfg.text : "text-white/70"}`}>{cfg.label}</p>
                <p className="font-sans text-[10px] text-white/30 mt-0.5">{stats.count} eventos · {stats.attendees} asistentes</p>
              </button>
            );
          })}
        </div>

        {/* Search */}
        <div className="relative mb-6">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/25" />
          <input
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Buscar evento o clase..."
            className="w-full pl-11 pr-4 py-3 bg-white/[0.04] border border-white/[0.08] rounded-xl text-white font-sans text-[14px] focus:border-ndfm-gold/40 outline-none transition-colors placeholder:text-white/20"
          />
        </div>

        {/* Events List */}
        {loading ? (
          <div className="text-center py-20">
            <div className="w-8 h-8 border-4 border-white/10 border-t-ndfm-gold rounded-full animate-spin mx-auto" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 bg-white/[0.02] rounded-2xl border border-white/[0.05]">
            <Calendar size={32} className="text-white/15 mx-auto mb-3" />
            <p className="font-sans text-white/30 text-[13px]">No se encontraron registros</p>
          </div>
        ) : (
          <div className="space-y-2">
            {filtered.map(g => {
              const cfg = CATEGORY_CONFIG[g.category] || CATEGORY_CONFIG.otro;
              const Icon = cfg.icon;
              const isExpanded = expandedEvent === g.name;
              return (
                <div key={g.name} className="bg-white/[0.03] border border-white/[0.06] rounded-2xl overflow-hidden hover:border-white/10 transition-colors">
                  <button
                    onClick={() => setExpandedEvent(isExpanded ? null : g.name)}
                    className="w-full flex items-center gap-4 p-4 text-left"
                  >
                    <div className={`w-10 h-10 rounded-xl ${cfg.bg} ${cfg.border} border flex items-center justify-center shrink-0`}>
                      <Icon size={18} className={cfg.text} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-sans font-bold text-white text-[14px] truncate">{g.name}</p>
                      <div className="flex items-center gap-3 mt-0.5">
                        <span className={`font-sans text-[10px] font-bold ${cfg.text}`}>{cfg.label}</span>
                        <span className="font-sans text-[10px] text-white/25">{g.date}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <div className="text-right">
                        <span className="font-sans font-black text-white text-[18px]">{g.attendees.length}</span>
                        <span className="font-sans text-[10px] text-white/30 block">asistentes</span>
                      </div>
                      {isExpanded ? <ChevronUp size={16} className="text-white/30" /> : <ChevronDown size={16} className="text-white/30" />}
                    </div>
                  </button>

                  {/* Expanded: attendees list */}
                  {isExpanded && (
                    <div className="border-t border-white/[0.05] px-4 pb-4 pt-3">
                      <p className="font-sans text-[10px] font-bold text-white/30 uppercase tracking-[2px] mb-3">Asistentes ({g.attendees.length})</p>
                      <div className="space-y-1.5 max-h-[300px] overflow-y-auto" style={{ scrollbarWidth: "none" }}>
                        {g.attendees.map((a, i) => (
                          <div key={i} className="flex items-center gap-3 px-3 py-2 rounded-xl bg-white/[0.02] hover:bg-white/[0.04] transition-colors">
                            <div className="w-8 h-8 rounded-full bg-ndfm-gold/10 border border-ndfm-gold/20 flex items-center justify-center shrink-0">
                              <User size={12} className="text-ndfm-gold/60" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-sans font-semibold text-white/80 text-[13px] truncate">{a.name}</p>
                              <p className="font-sans text-[10px] text-white/25 truncate">{a.email}</p>
                            </div>
                            <span className="font-sans text-[10px] text-white/20 shrink-0">{a.date}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}

function StatCard({ label, value, icon: Icon, gradient }) {
  return (
    <div className="bg-white/[0.03] border border-white/[0.06] rounded-2xl p-4">
      <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center mb-2`}>
        <Icon size={16} className="text-white" />
      </div>
      <p className="font-sans font-black text-white text-[22px]">{value}</p>
      <p className="font-sans text-[10px] text-white/35 mt-0.5">{label}</p>
    </div>
  );
}