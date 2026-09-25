import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { X, User, Mail, Calendar, Shield, Phone, Clock, ChevronRight } from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import EngagementRing from "./EngagementRing";
import PersonTimeline from "./PersonTimeline";
import PersonDonationsTab from "./PersonDonationsTab";
import PersonMentorshipTab from "./PersonMentorshipTab";
import PersonAlertsTab from "./PersonAlertsTab";
import CareDialog from '@/components/pastoral/CareDialog';

const ROLE_LABELS = {
  admin: "Admin", user: "Miembro", pastor: "Pastor", lider: "Líder",
  worship_leader: "Adoración", av_team: "A/V", production: "Producción",
  floor_manager: "Floor Mgr", mentor: "Mentor", pastoral_care: "Pastoral",
};

const TABS = [
  { id: "timeline", label: "Timeline" },
  { id: "donations", label: "Donaciones" },
  { id: "mentorship", label: "Mentoría" },
  { id: "alerts", label: "Alertas" },
];

export default function PersonDetailPanel({ person, onClose, engagementData }) {
  const [tab, setTab] = useState("timeline");
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadData = () => {
    setLoading(true);
    base44.functions.invoke("computeEngagement", { email: person.email }).then(res => {
      setDetail(res.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  };

  useEffect(() => {
    if (!person) return;
    loadData();
  }, [person]);

  if (!person) return null;

  const score = engagementData?.score ?? 0;
  const stats = engagementData?.stats;

  return (
    <CareDialog title={person.full_name || person.email || 'Perfil del miembro'} onClose={onClose}>
      <div className="min-h-0 overflow-hidden flex flex-col">
        {/* Header with Engagement Ring */}
        <div className="bg-ndfm-surface border-b border-white/8 p-5 shrink-0">
          <div className="flex items-start gap-3 sm:items-center sm:gap-4">
            <div className="relative shrink-0">
              <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-ndfm-gold/10 border border-ndfm-gold/30 flex items-center justify-center overflow-hidden">
                {person.avatar_url ? <img src={person.avatar_url} className="w-full h-full object-cover" alt="" /> : <User size={24} className="text-ndfm-gold" />}
              </div>
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-heading font-bold text-calm-ink text-lg break-normal">{person.full_name || "Sin nombre"}</h3>
              <div className="flex items-center gap-2 mt-1 flex-wrap">
                <span className="inline-block px-2 py-0.5 rounded-full font-sans text-[9px] font-bold bg-ndfm-gold/20 text-ndfm-gold">
                  {ROLE_LABELS[person.role] || person.role || "Miembro"}
                </span>
                {engagementData?.isNew && (
                  <span className="inline-block px-2 py-0.5 rounded-full font-sans text-[9px] font-bold bg-green-500/20 text-green-400">NUEVO</span>
                )}
                {engagementData?.isInactive && (
                  <span className="inline-block px-2 py-0.5 rounded-full font-sans text-[9px] font-bold bg-red-500/20 text-red-400">INACTIVO</span>
                )}
              </div>
            </div>
            <div className="relative shrink-0">
              <EngagementRing score={score} size={64} />
            </div>
            <button type="button" onClick={onClose} aria-label="Cerrar perfil" className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-calm-sand text-calm-ink shrink-0"><X size={18} /></button>
          </div>

          {/* Quick Stats */}
          {stats && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-4">
              {[
                { label: "Asistencias", value: stats.attendance },
                { label: "Donaciones", value: `$${stats.totalGiven.toLocaleString()}` },
                { label: "Mentorías", value: stats.mentorships },
                { label: "Voluntariado", value: stats.volunteering },
              ].map(s => (
                <div key={s.label} className="bg-white/3 rounded-xl px-2 py-2 text-center">
                  <p className="font-sans text-[14px] font-bold text-white">{s.value}</p>
                  <p className="font-sans text-[8px] text-white/30 uppercase">{s.label}</p>
                </div>
              ))}
            </div>
          )}

          {/* Contact Info */}
          <div className="flex flex-wrap gap-x-4 gap-y-1 mt-3 text-white/40">
            <span className="font-sans text-[11px] flex items-center gap-1"><Mail size={11} />{person.email}</span>
            {person.phone && <span className="font-sans text-[11px] flex items-center gap-1"><Phone size={11} />{person.phone}</span>}
            <span className="font-sans text-[11px] flex items-center gap-1"><Calendar size={11} />
              {person.created_date ? format(new Date(person.created_date), "d MMM yyyy", { locale: es }) : "—"}
            </span>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex overflow-x-auto border-b border-calm-line shrink-0" aria-label="Secciones del perfil">
          {TABS.map(t => (
            <button key={t.id} type="button" aria-pressed={tab === t.id} onClick={() => setTab(t.id)}
              className={`min-h-11 flex-1 shrink-0 whitespace-nowrap px-4 py-2.5 font-body text-xs font-semibold transition-colors relative ${tab === t.id ? 'text-calm-sage bg-calm-sand' : 'text-calm-muted hover:text-calm-ink'}`}>
              {t.label}
              {tab === t.id && <div className="absolute bottom-0 left-1/4 right-1/4 h-0.5 bg-ndfm-gold rounded-full" />}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-5 sm:p-6">
          {loading ? (
            <div className="flex justify-center py-12"><div className="w-6 h-6 border-2 border-white/20 border-t-ndfm-gold rounded-full animate-spin" /></div>
          ) : (
            <>
              {tab === "timeline" && <PersonTimeline data={detail} />}
              {tab === "donations" && <PersonDonationsTab donations={detail?.donations} />}
              {tab === "mentorship" && <PersonMentorshipTab mentorships={detail?.mentorships} sessions={detail?.sessions} />}
              {tab === "alerts" && <PersonAlertsTab alerts={detail?.alerts} personEmail={person.email} personName={person.full_name} onRefresh={loadData} />}
            </>
          )}
        </div>
      </div>
    </CareDialog>
  );
}