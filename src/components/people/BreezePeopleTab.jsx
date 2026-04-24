import { useState, useEffect, useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { Search, RefreshCw, User, Phone, Mail, MapPin, ExternalLink, X } from "lucide-react";

export default function BreezePeopleTab() {
  const [people, setPeople] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [error, setError] = useState(null);

  const fetchBreeze = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await base44.functions.invoke("fetchBreezePeopleLive", { limit: 300 });
      setPeople(res.data?.people || []);
    } catch (e) {
      setError("Error al cargar datos de Breeze");
      console.error(e);
    }
    setLoading(false);
  };

  useEffect(() => { fetchBreeze(); }, []);

  const filtered = useMemo(() => {
    if (!search) return people;
    const q = search.toLowerCase();
    return people.filter(p =>
      p.full_name?.toLowerCase().includes(q) ||
      p.email?.toLowerCase().includes(q) ||
      p.phone?.includes(q)
    );
  }, [people, search]);

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <div className="w-8 h-8 border-4 border-white/20 border-t-ndfm-gold rounded-full animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-16">
        <p className="font-sans text-red-400 text-[14px] mb-3">{error}</p>
        <button onClick={fetchBreeze} className="font-sans text-[12px] text-ndfm-gold underline">Reintentar</button>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center gap-3 mb-4">
        <div className="flex-1 relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Buscar en Breeze..."
            className="w-full bg-ndfm-surface border border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-white font-sans text-[13px] focus:outline-none focus:border-ndfm-gold"
          />
          {search && <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white"><X size={14} /></button>}
        </div>
        <button onClick={fetchBreeze} className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-white/50 hover:text-ndfm-gold hover:border-ndfm-gold/30 transition-all">
          <RefreshCw size={14} />
        </button>
      </div>

      <p className="font-sans text-[11px] text-white/30 mb-3">{filtered.length} persona{filtered.length !== 1 ? "s" : ""} en Breeze ChMS</p>

      {/* Desktop Table */}
      <div className="hidden lg:block bg-ndfm-surface border border-white/8 rounded-2xl overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-white/8">
              <th className="text-left px-4 py-3 font-sans text-[10px] font-bold text-white/40 uppercase tracking-wider">Nombre</th>
              <th className="text-left px-4 py-3 font-sans text-[10px] font-bold text-white/40 uppercase tracking-wider">Email</th>
              <th className="text-left px-4 py-3 font-sans text-[10px] font-bold text-white/40 uppercase tracking-wider">Teléfono</th>
              <th className="text-left px-4 py-3 font-sans text-[10px] font-bold text-white/40 uppercase tracking-wider">Dirección</th>
              <th className="w-10" />
            </tr>
          </thead>
          <tbody>
            {filtered.map(p => (
              <tr key={p.breeze_id} className="border-b border-white/5 hover:bg-white/[0.03] transition-colors">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-blue-500/10 border border-blue-500/20 flex items-center justify-center overflow-hidden shrink-0">
                      {p.avatar ? <img src={p.avatar} className="w-full h-full object-cover" alt="" /> : <User size={14} className="text-blue-400" />}
                    </div>
                    <span className="font-sans text-[13px] font-bold text-white">{p.full_name || "Sin nombre"}</span>
                  </div>
                </td>
                <td className="px-4 py-3">
                  {p.email ? (
                    <span className="font-sans text-[12px] text-white/50 flex items-center gap-1"><Mail size={11} className="text-white/25" /> {p.email}</span>
                  ) : <span className="text-white/20 text-[11px]">—</span>}
                </td>
                <td className="px-4 py-3">
                  {p.phone ? (
                    <span className="font-sans text-[12px] text-white/50 flex items-center gap-1"><Phone size={11} className="text-white/25" /> {p.phone}</span>
                  ) : <span className="text-white/20 text-[11px]">—</span>}
                </td>
                <td className="px-4 py-3">
                  {p.address ? (
                    <span className="font-sans text-[11px] text-white/40 flex items-center gap-1"><MapPin size={11} className="text-white/20" /> {p.address}</span>
                  ) : <span className="text-white/20 text-[11px]">—</span>}
                </td>
                <td className="px-2">
                  <a href={`https://ndfmucdh.breezechms.com/people/view/${p.breeze_id}`} target="_blank" rel="noopener noreferrer" className="p-1 text-white/15 hover:text-ndfm-gold transition-colors">
                    <ExternalLink size={12} />
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="text-center py-12"><Search size={32} className="text-white/15 mx-auto mb-2" /><p className="font-sans text-[12px] text-white/30">No se encontraron personas en Breeze</p></div>
        )}
      </div>

      {/* Mobile Cards */}
      <div className="lg:hidden space-y-2">
        {filtered.map(p => (
          <div key={p.breeze_id} className="bg-ndfm-surface border border-white/8 rounded-xl p-3 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-500/10 border border-blue-500/20 flex items-center justify-center overflow-hidden shrink-0">
              {p.avatar ? <img src={p.avatar} className="w-full h-full object-cover" alt="" /> : <User size={16} className="text-blue-400" />}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-sans text-[13px] font-bold text-white truncate">{p.full_name}</p>
              <p className="font-sans text-[11px] text-white/40 truncate">{p.email || p.phone || "Sin contacto"}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}