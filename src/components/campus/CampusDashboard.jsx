import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Users, MapPin, Calendar, Megaphone, ArrowLeft, Shield, UserPlus } from "lucide-react";

export default function CampusDashboard({ campus, onBack, isMasterAdmin }) {
  const [users, setUsers] = useState([]);
  const [casas, setCasas] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      // Server-side filtering by campus_id — only fetch data for this campus
      const [u, c, e] = await Promise.all([
        base44.entities.User.filter({ campus_id: campus.id }, "-created_date", 5000),
        base44.entities.CasaDeVida.filter({ campus_id: campus.id }, "-created_date", 500),
        base44.entities.Evento.filter({ campus_id: campus.id }, "-date", 50),
      ]);
      setUsers(u);
      setCasas(c);
      setEvents(e);
      setLoading(false);
    };
    load();
  }, [campus.id]);

  const stats = [
    { label: "Miembros", value: users.length, icon: Users, color: "text-blue-400" },
    { label: "Casas de Vida", value: casas.length, icon: MapPin, color: "text-emerald-400" },
    { label: "Eventos", value: events.length, icon: Calendar, color: "text-purple-400" },
    { label: "Líderes", value: users.filter(u => ['admin','pastor','lider','group_leader','casa_vida_leader'].includes(u.role)).length, icon: Shield, color: "text-amber-400" },
  ];

  return (
    <div className="space-y-6">
      <button onClick={onBack} className="flex items-center gap-2 text-white/50 hover:text-ndfm-gold font-sans text-[12px] font-bold transition-colors">
        <ArrowLeft size={14} /> Volver a Campus
      </button>

      {/* Header */}
      <div className="bg-ndfm-surface border border-white/8 rounded-2xl overflow-hidden">
        <div className="relative h-40">
          <img src={campus.cover_url || "https://images.unsplash.com/photo-1438032005730-c779502df39b?w=1200&q=80"} alt="" className="w-full h-full object-cover opacity-50" />
          <div className="absolute inset-0 bg-gradient-to-t from-ndfm-surface to-transparent" />
          <div className="absolute bottom-4 left-4 flex items-end gap-4">
            <div className="w-16 h-16 rounded-2xl bg-ndfm-gold/20 border-2 border-ndfm-gold/50 flex items-center justify-center overflow-hidden shadow-xl">
              {campus.logo_url ? <img src={campus.logo_url} className="w-full h-full object-cover" /> : <Megaphone size={24} className="text-ndfm-gold" />}
            </div>
            <div>
              <h2 className="font-serif font-black text-white text-[24px]">{campus.name}</h2>
              <p className="font-sans text-[12px] text-white/50">{campus.city}, {campus.state} · {campus.pastor_name || 'Sin pastor asignado'}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s, i) => {
          const Icon = s.icon;
          return (
            <div key={i} className="bg-ndfm-surface border border-white/8 rounded-2xl p-5">
              <Icon size={18} className={`${s.color} mb-2`} />
              <p className="font-sans text-[24px] font-black text-white">{loading ? "..." : s.value}</p>
              <p className="font-sans text-[11px] text-white/40">{s.label}</p>
            </div>
          );
        })}
      </div>

      {/* Members */}
      <div className="bg-ndfm-surface border border-white/8 rounded-2xl p-5">
        <h3 className="font-sans text-[11px] font-bold text-ndfm-gold uppercase tracking-[2px] mb-4">Miembros del Campus ({users.length})</h3>
        {loading ? (
          <div className="flex justify-center py-8"><div className="w-6 h-6 border-2 border-ndfm-gold/30 border-t-ndfm-gold rounded-full animate-spin" /></div>
        ) : users.length === 0 ? (
          <p className="font-sans text-[13px] text-white/30 text-center py-8">Aún no hay miembros en este campus</p>
        ) : (
          <div className="space-y-2 max-h-[400px] overflow-y-auto">
            {users.map(u => (
              <div key={u.id} className="flex items-center gap-3 p-3 bg-black/20 rounded-xl">
                <div className="w-9 h-9 rounded-full bg-ndfm-gold/10 flex items-center justify-center overflow-hidden shrink-0">
                  {u.avatar_url ? <img src={u.avatar_url} className="w-full h-full object-cover" /> : <Users size={14} className="text-ndfm-gold" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-sans text-[13px] text-white font-bold truncate">{u.full_name || u.email}</p>
                  <p className="font-sans text-[10px] text-white/40 truncate">{u.email}</p>
                </div>
                <span className="font-sans text-[9px] font-bold text-ndfm-gold bg-ndfm-gold/10 px-2 py-1 rounded-full uppercase">{u.role}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Casas de Vida */}
      <div className="bg-ndfm-surface border border-white/8 rounded-2xl p-5">
        <h3 className="font-sans text-[11px] font-bold text-emerald-400 uppercase tracking-[2px] mb-4">Casas de Vida ({casas.length})</h3>
        {casas.length === 0 ? (
          <p className="font-sans text-[13px] text-white/30 text-center py-6">Sin casas de vida registradas</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {casas.map(c => (
              <div key={c.id} className="bg-black/20 rounded-xl p-4 border border-white/5">
                <h4 className="font-serif font-bold text-white text-[14px] mb-1">{c.name}</h4>
                <p className="font-sans text-[11px] text-white/40">{c.leader_name || 'Sin líder'} · {c.day || 'Sin horario'}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}