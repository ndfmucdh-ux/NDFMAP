import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Users, Heart, BookOpen, Music, Compass, Baby, HandHeart, ChevronRight } from "lucide-react";
import { MINISTRY_CATALOG } from "@/components/ministry/ministryCatalog";
import { useLanguage } from "@/context/LanguageContext";

const TEAMS = [
  { id: "matrimonios", name: "Matrimonios", name_en: "Marriages", icon: Heart, href: "/matrimonios" },
  { id: "casas", name: "Casas de Vida", name_en: "Life Groups", icon: Users, href: "/casas-de-vida" },
  { id: "mentoria", name: "Mentoría", name_en: "Mentorship", icon: Compass, href: "/mentoria" },
  { id: "guarderia", name: "Guardería", name_en: "Nursery", icon: Baby, href: "/guarderia" },
  { id: "voluntarios", name: "Voluntarios", name_en: "Volunteers", icon: HandHeart, href: "/voluntarios" },
  { id: "discipulado", name: "Discipulado", name_en: "Discipleship", icon: BookOpen, href: "/clases-discipulado" },
  { id: "adoracion", name: "Adoración", name_en: "Worship", icon: Music, href: "/service-planner" },
];

export default function LeadersMinistryTabs() {
  const { lang, getLocalizedField } = useLanguage();
  const en = lang === 'en';
  const [stats, setStats] = useState(null);

  useEffect(() => {
    Promise.all([
      base44.entities.User.list("-created_date", 500).catch(() => []),
      base44.entities.CasaDeVida.list("-created_date", 100).catch(() => []),
      base44.entities.TurnoVoluntario.list("-created_date", 200).catch(() => []),
      base44.entities.MentoriaSolicitud.list("-created_date", 100).catch(() => []),
    ]).then(([users, casas, turnos, mentorReqs]) => setStats({
      members: users.length,
      casas: casas.filter(c => c.status === "activa").length,
      volunteers: turnos.filter(t => t.status === "confirmado").length,
      mentoria: mentorReqs.filter(m => m.status === "pendiente").length,
    }));
  }, []);

  const kpis = [
    { label: en ? "Members" : "Miembros", value: stats?.members },
    { label: en ? "Active groups" : "Casas activas", value: stats?.casas },
    { label: en ? "Volunteers" : "Voluntarios", value: stats?.volunteers },
    { label: en ? "Pending mentorship" : "Mentoría pendiente", value: stats?.mentoria },
  ];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {kpis.map(k => (
          <div key={k.label} className="rounded-2xl border border-calm-line bg-calm-paper p-4">
            <p className="font-display text-3xl text-calm-ink">{stats ? k.value : "…"}</p>
            <p className="font-body text-xs text-calm-muted mt-1">{k.label}</p>
          </div>
        ))}
      </div>

      <section>
        <h3 className="font-body text-xs uppercase tracking-widest text-calm-sage mb-3">{en ? "Ministries" : "Ministerios"}</h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {MINISTRY_CATALOG.map(m => (
            <Link key={m.id} to={m.href} className="group flex items-center gap-4 rounded-2xl border border-calm-line bg-calm-paper p-3 min-h-[4.5rem] transition-colors hover:border-calm-sage">
              <div className="w-14 h-14 shrink-0 rounded-xl bg-calm-slate flex items-center justify-center overflow-hidden">
                {m.logo ? <img src={m.logo} alt="" className="w-full h-full object-contain p-1" /> : <span className="font-display text-xl text-calm-paper">{m.name[0]}</span>}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-body text-sm font-semibold text-calm-ink truncate">{m.name}</p>
                <p className="font-body text-xs text-calm-muted truncate">{getLocalizedField(m, 'ages')}</p>
              </div>
              <ChevronRight size={16} className="text-calm-muted shrink-0" />
            </Link>
          ))}
        </div>
      </section>

      <section>
        <h3 className="font-body text-xs uppercase tracking-widest text-calm-sage mb-3">{en ? "Teams and areas" : "Equipos y áreas"}</h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {TEAMS.map(t => (
            <Link key={t.id} to={t.href} className="flex items-center gap-4 rounded-2xl border border-calm-line bg-calm-paper p-3 min-h-[4rem] transition-colors hover:border-calm-sage">
              <div className="w-11 h-11 shrink-0 rounded-xl bg-calm-sand flex items-center justify-center text-calm-sage"><t.icon size={20} strokeWidth={1.75} /></div>
              <p className="flex-1 font-body text-sm font-semibold text-calm-ink truncate">{getLocalizedField(t, 'name')}</p>
              <ChevronRight size={16} className="text-calm-muted shrink-0" />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}