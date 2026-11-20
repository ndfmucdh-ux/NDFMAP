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

const CARD = "gold-glow relative flex items-center gap-3 rounded-2xl border border-[#D9B972]/30 bg-calm-paper p-3 min-h-[4rem]";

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
  const heading = "mb-2 font-display text-xl text-calm-ink";

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {kpis.map(k => (
          <div key={k.label} className="gold-glow relative rounded-2xl border border-[#D9B972]/30 bg-calm-paper p-3">
            <p className="font-display text-3xl text-calm-gold">{stats ? k.value : "…"}</p>
            <p className="mt-0.5 font-body text-xs text-calm-muted">{k.label}</p>
          </div>
        ))}
      </div>

      <section>
        <h3 className={heading}>{en ? "Ministries" : "Ministerios"}</h3>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
          {MINISTRY_CATALOG.map(m => (
            <Link key={m.id} to={m.href} className={CARD}>
              <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-calm-slate">
                {m.logo ? <img src={m.logo} alt="" className="h-full w-full object-contain p-1" /> : <span className="font-display text-lg text-calm-paper">{m.name[0]}</span>}
              </div>
              <div className="min-w-0 flex-1">
                <p className="line-clamp-2 font-body text-[13px] font-semibold leading-tight text-calm-ink">{m.name}</p>
                <p className="truncate font-body text-[11px] text-calm-muted">{getLocalizedField(m, 'ages')}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <h3 className={heading}>{en ? "Teams and areas" : "Equipos y áreas"}</h3>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
          {TEAMS.map(t => (
            <Link key={t.id} to={t.href} className={CARD}>
              <t.icon size={20} strokeWidth={1.75} className="shrink-0 text-calm-gold" />
              <p className="min-w-0 flex-1 truncate font-body text-[13px] font-semibold text-calm-ink">{getLocalizedField(t, 'name')}</p>
              <ChevronRight size={14} className="shrink-0 text-calm-muted" />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}