import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Star, Calendar, ChevronDown, ChevronRight, BookOpen, Flame, Sparkles, X } from "lucide-react";
import SermonExpandableCard from "./SermonExpandableCard";

const SERIES_COLORS = [
  { border: "border-amber-500/25", bg: "from-amber-500/15 to-amber-600/5", text: "text-amber-400", pill: "bg-amber-500/15 text-amber-300 border-amber-500/25" },
  { border: "border-sky-500/25", bg: "from-sky-500/15 to-cyan-500/5", text: "text-sky-400", pill: "bg-sky-500/15 text-sky-300 border-sky-500/25" },
  { border: "border-purple-500/25", bg: "from-purple-500/15 to-indigo-500/5", text: "text-purple-400", pill: "bg-purple-500/15 text-purple-300 border-purple-500/25" },
  { border: "border-emerald-500/25", bg: "from-emerald-500/15 to-teal-500/5", text: "text-emerald-400", pill: "bg-emerald-500/15 text-emerald-300 border-emerald-500/25" },
  { border: "border-rose-500/25", bg: "from-rose-500/15 to-pink-500/5", text: "text-rose-400", pill: "bg-rose-500/15 text-rose-300 border-rose-500/25" },
  { border: "border-orange-500/25", bg: "from-orange-500/15 to-red-500/5", text: "text-orange-400", pill: "bg-orange-500/15 text-orange-300 border-orange-500/25" },
  { border: "border-indigo-500/25", bg: "from-indigo-500/15 to-violet-500/5", text: "text-indigo-400", pill: "bg-indigo-500/15 text-indigo-300 border-indigo-500/25" },
  { border: "border-fuchsia-500/25", bg: "from-fuchsia-500/15 to-pink-500/5", text: "text-fuchsia-400", pill: "bg-fuchsia-500/15 text-fuchsia-300 border-fuchsia-500/25" },
];

const TABS = [
  { key: "featured", label: "Destacados", icon: Star },
  { key: "latest", label: "Recientes", icon: Flame },
  { key: "series", label: "Series", icon: BookOpen },
  { key: "month", label: "Por Mes", icon: Calendar },
];

function parseSermonDate(dateStr) {
  if (!dateStr) return null;
  const months = { ene: 0, feb: 1, mar: 2, abr: 3, may: 4, jun: 5, jul: 6, ago: 7, sep: 8, oct: 9, nov: 10, dic: 11 };
  const parts = dateStr.trim().split(/\s+/);
  if (parts.length >= 3) {
    const day = parseInt(parts[0]);
    const mon = months[parts[1]?.toLowerCase()?.substring(0, 3)] ?? 0;
    const year = parseInt(parts[2]);
    if (!isNaN(day) && !isNaN(year)) return new Date(year, mon, day);
  }
  const d = new Date(dateStr);
  return isNaN(d.getTime()) ? null : d;
}

const MONTH_NAMES = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];

function renderSermonGrid(items, isAdmin, onSermonUpdated, compact, offset = 0) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {items.map((s, i) => (
        <SermonExpandableCard
          key={s.id}
          s={s}
          idx={offset + i}
          isAdmin={isAdmin}
          onUpdated={(u) => onSermonUpdated?.(u)}
          compact={compact}
        />
      ))}
    </div>
  );
}

export default function OrganizedSermonGrid({ sermons, isAdmin, onSermonUpdated, compact }) {
  const [activeTab, setActiveTab] = useState("featured");
  const [expandedSeries, setExpandedSeries] = useState(null);
  const [expandedMonth, setExpandedMonth] = useState(null);

  const { featured, latest, seriesList, monthsList } = useMemo(() => {
    const feat = sermons.filter(s => s.featured);
    const lat = [...sermons].sort((a, b) => {
      const da = parseSermonDate(a.date);
      const db = parseSermonDate(b.date);
      if (!da && !db) return 0;
      if (!da) return 1;
      if (!db) return -1;
      return db - da;
    });

    const seriesMap = {};
    sermons.forEach(s => {
      const key = s.series || "Sin Serie";
      if (!seriesMap[key]) seriesMap[key] = [];
      seriesMap[key].push(s);
    });
    const serList = Object.entries(seriesMap)
      .map(([name, items]) => ({ name, items, count: items.length }))
      .sort((a, b) => b.count - a.count);

    const monthMap = {};
    sermons.forEach(s => {
      const d = parseSermonDate(s.date);
      const key = d ? `${MONTH_NAMES[d.getMonth()]} ${d.getFullYear()}` : "Fecha Desconocida";
      if (!monthMap[key]) monthMap[key] = { items: [], sortDate: d || new Date(0) };
      monthMap[key].items.push(s);
    });
    const monList = Object.entries(monthMap)
      .map(([name, { items, sortDate }]) => ({ name, items, count: items.length, sortDate }))
      .sort((a, b) => b.sortDate - a.sortDate);

    return { featured: feat, latest: lat, seriesList: serList, monthsList: monList };
  }, [sermons]);

  const toggleSeries = (name) => setExpandedSeries(prev => prev === name ? null : name);
  const toggleMonth = (name) => setExpandedMonth(prev => prev === name ? null : name);

  const hasContent = sermons.length > 0;

  return (
    <div>
      {/* Tab bar */}
      <div className="flex gap-1.5 mb-8 overflow-x-auto pb-2 no-scrollbar">
        {TABS.map(t => {
          const active = activeTab === t.key;
          const count = t.key === "featured" ? featured.length : t.key === "latest" ? latest.length : t.key === "series" ? seriesList.length : monthsList.length;
          return (
            <button
              key={t.key}
              onClick={() => setActiveTab(t.key)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-sans text-[11px] font-bold transition-all shrink-0 border ${
                active
                  ? "bg-gradient-to-r from-ndfm-gold/20 to-amber-500/10 border-ndfm-gold/30 text-ndfm-gold shadow-[0_0_15px_rgba(209,171,92,0.15)]"
                  : "bg-white/[0.03] border-white/[0.06] text-white/40 hover:text-white/60 hover:border-white/15"
              }`}
            >
              <t.icon size={13} />
              {t.label}
              <span className={`text-[9px] px-1.5 py-0.5 rounded-full ${active ? "bg-ndfm-gold/20 text-ndfm-gold" : "bg-white/5 text-white/25"}`}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {!hasContent && (
        <div className="text-center py-16">
          <Sparkles size={40} className="text-white/10 mx-auto mb-4" />
          <p className="font-serif text-white/30 text-[16px]">Aún no hay mensajes publicados.</p>
        </div>
      )}

      <AnimatePresence mode="wait">
        {/* FEATURED */}
        {activeTab === "featured" && (
          <motion.div key="featured" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            {featured.length === 0 ? (
              <p className="text-center py-10 font-sans text-[13px] text-white/30">No hay sermones destacados.</p>
            ) : renderSermonGrid(featured, isAdmin, onSermonUpdated, compact)}
          </motion.div>
        )}

        {/* LATEST */}
        {activeTab === "latest" && (
          <motion.div key="latest" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            {renderSermonGrid(latest.slice(0, 12), isAdmin, onSermonUpdated, compact)}
          </motion.div>
        )}

        {/* BY SERIES */}
        {activeTab === "series" && (
          <motion.div key="series" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-4">
            {seriesList.map((group, gi) => {
              const colors = SERIES_COLORS[gi % SERIES_COLORS.length];
              const isOpen = expandedSeries === group.name;
              return (
                <motion.div
                  key={group.name}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: gi * 0.05 }}
                  className={`bg-gradient-to-r ${colors.bg} border ${colors.border} rounded-2xl overflow-hidden transition-all`}
                >
                  <button onClick={() => toggleSeries(group.name)} className="w-full flex items-center justify-between p-5 text-left">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0">
                        <BookOpen size={16} className={colors.text} />
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-serif font-bold text-white text-[16px] truncate">{group.name}</h4>
                        <p className="font-sans text-[10px] text-white/30">{group.count} {group.count === 1 ? "mensaje" : "mensajes"}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className={`font-sans text-[10px] font-bold px-3 py-1 rounded-full border ${colors.pill}`}>{group.count}</span>
                      {isOpen ? <ChevronDown size={16} className="text-white/40" /> : <ChevronRight size={16} className="text-white/40" />}
                    </div>
                  </button>
                  <AnimatePresence>
                    {isOpen && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3 }} className="overflow-hidden">
                        <div className="px-5 pb-5">
                          {renderSermonGrid(group.items, isAdmin, onSermonUpdated, compact, gi * 10)}
                        </div>
                        <div className="px-5 pb-4">
                          <button onClick={() => toggleSeries(group.name)} className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-white/5 border border-white/8 text-white/40 hover:text-white hover:bg-white/10 font-sans text-[11px] font-bold transition-colors">
                            <X size={14} /> Cerrar
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </motion.div>
        )}

        {/* BY MONTH */}
        {activeTab === "month" && (
          <motion.div key="month" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-4">
            {monthsList.map((group, gi) => {
              const colors = SERIES_COLORS[gi % SERIES_COLORS.length];
              const isOpen = expandedMonth === group.name;
              return (
                <motion.div
                  key={group.name}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: gi * 0.05 }}
                  className={`bg-gradient-to-r ${colors.bg} border ${colors.border} rounded-2xl overflow-hidden transition-all`}
                >
                  <button onClick={() => toggleMonth(group.name)} className="w-full flex items-center justify-between p-5 text-left">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0">
                        <Calendar size={16} className={colors.text} />
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-serif font-bold text-white text-[16px] truncate">{group.name}</h4>
                        <p className="font-sans text-[10px] text-white/30">{group.count} {group.count === 1 ? "mensaje" : "mensajes"}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className={`font-sans text-[10px] font-bold px-3 py-1 rounded-full border ${colors.pill}`}>{group.count}</span>
                      {isOpen ? <ChevronDown size={16} className="text-white/40" /> : <ChevronRight size={16} className="text-white/40" />}
                    </div>
                  </button>
                  <AnimatePresence>
                    {isOpen && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3 }} className="overflow-hidden">
                        <div className="px-5 pb-5">
                          {renderSermonGrid(group.items, isAdmin, onSermonUpdated, compact, gi * 10)}
                        </div>
                        <div className="px-5 pb-4">
                          <button onClick={() => toggleMonth(group.name)} className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-white/5 border border-white/8 text-white/40 hover:text-white hover:bg-white/10 font-sans text-[11px] font-bold transition-colors">
                            <X size={14} /> Cerrar
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}