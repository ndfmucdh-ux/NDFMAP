import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { Users, Baby, Flame, Crown, Shield, Heart, BookOpen, Music, Globe, Compass, Sparkles, ChevronRight, TrendingUp, AlertCircle } from "lucide-react";

const MINISTRIES = [
  { id: "superkids", label: "SuperKids", icon: Baby, color: "from-amber-400 to-orange-500", href: "/superkids" },
  { id: "youthverse", label: "YouthVerse", icon: Flame, color: "from-rose-400 to-pink-600", href: "/youthverse" },
  { id: "hijas", label: "Hijas del Rey", icon: Crown, color: "from-purple-400 to-violet-600", href: "/hijas-del-rey" },
  { id: "hijos", label: "Hijos del Rey", icon: Shield, color: "from-sky-400 to-blue-600", href: "/hijos-del-rey" },
  { id: "matrimonios", label: "Matrimonios", icon: Heart, color: "from-pink-400 to-rose-600", href: "/matrimonios" },
  { id: "casas", label: "Casas de Vida", icon: Users, color: "from-emerald-400 to-teal-600", href: "/casas-de-vida" },
  { id: "mentoria", label: "Mentoría", icon: Compass, color: "from-indigo-400 to-violet-600", href: "/mentoria" },
  { id: "guarderia", label: "Guardería", icon: Baby, color: "from-teal-400 to-cyan-600", href: "/guarderia" },
  { id: "voluntarios", label: "Voluntarios", icon: Users, color: "from-amber-400 to-yellow-600", href: "/voluntarios" },
  { id: "discipulado", label: "Discipulado", icon: BookOpen, color: "from-green-400 to-emerald-600", href: "/clases-discipulado" },
  { id: "adoracion", label: "Adoración", icon: Music, color: "from-violet-400 to-purple-600", href: "/service-planner" },
];

export default function LeadersMinistryTabs() {
  const { user } = useAuth();
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      const [users, casas, turnos, mentorReqs] = await Promise.all([
        base44.entities.User.list("-created_date", 500).catch(() => []),
        base44.entities.CasaDeVida.list("-created_date", 100).catch(() => []),
        base44.entities.TurnoVoluntario.list("-created_date", 200).catch(() => []),
        base44.entities.MentoriaSolicitud.list("-created_date", 100).catch(() => []),
      ]);
      setStats({
        totalMembers: users.length,
        activeCasas: casas.filter(c => c.status === "activa").length,
        activeVolunteers: turnos.filter(t => t.status === "confirmado").length,
        pendingMentoria: mentorReqs.filter(m => m.status === "pendiente").length,
      });
      setLoading(false);
    };
    fetchStats();
  }, []);

  return (
    <div className="space-y-8">
      {/* Quick stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: "Miembros", value: stats.totalMembers || 0, icon: Users, color: "text-ndfm-gold" },
          { label: "Casas Activas", value: stats.activeCasas || 0, icon: Users, color: "text-emerald-400" },
          { label: "Voluntarios", value: stats.activeVolunteers || 0, icon: Shield, color: "text-sky-400" },
          { label: "Mentoría Pendiente", value: stats.pendingMentoria || 0, icon: AlertCircle, color: "text-amber-400" },
        ].map(s => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="bg-ndfm-surface border border-white/8 rounded-2xl p-4 text-center">
              <Icon size={18} className={`${s.color} mx-auto mb-2`} />
              <p className="font-serif font-bold text-white text-[22px]">{loading ? "…" : s.value}</p>
              <p className="font-sans text-[10px] text-white/40 uppercase tracking-wider">{s.label}</p>
            </div>
          );
        })}
      </div>

      {/* Ministry grid */}
      <div>
        <h3 className="font-sans text-[10px] font-bold text-ndfm-gold uppercase tracking-[3px] mb-4">11 SUB-MINISTERIOS</h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {MINISTRIES.map(m => {
            const Icon = m.icon;
            return (
              <a key={m.id} href={m.href}
                className="bg-ndfm-surface border border-white/8 rounded-2xl p-4 flex items-center gap-4 hover:border-ndfm-gold/30 transition-all group">
                <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${m.color} flex items-center justify-center shrink-0 shadow-lg`}>
                  <Icon size={20} className="text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-sans font-bold text-white text-[13px] group-hover:text-ndfm-gold transition-colors">{m.label}</p>
                  <p className="font-sans text-[10px] text-white/30">Ver dashboard →</p>
                </div>
                <ChevronRight size={14} className="text-white/15 group-hover:text-ndfm-gold transition-colors" />
              </a>
            );
          })}
        </div>
      </div>
    </div>
  );
}