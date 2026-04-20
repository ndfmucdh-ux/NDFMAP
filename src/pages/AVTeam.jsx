import { useState, useEffect } from "react";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { Tv, Monitor, BookOpen, Music, ChevronRight, Calendar, Image, Edit2 } from "lucide-react";
import { format } from "date-fns";
import ServiceDetailPanel from "../components/service/ServiceDetailPanel";
import ServiceToolbar from "../components/service/ServiceToolbar";
import TeamEditPanel from "../components/service/TeamEditPanel";
import MinistryDailyQuest from "../components/ministry/MinistryDailyQuest";

export default function AVTeam() {
  const { user } = useAuth();
  const [services, setServices] = useState([]);
  const [selected, setSelected] = useState(null);
  const [editing, setEditing] = useState(null);

  const loadServices = () => {
    const today = format(new Date(), "yyyy-MM-dd");
    base44.entities.ServicioSemanal.list("-date", 100).then(data => {
      setServices(data.filter(s => s.date >= today && (s.status === "planificado" || s.status === "confirmado")).sort((a, b) => a.date.localeCompare(b.date)));
    }).catch(() => {});
  };
  useEffect(() => { loadServices(); }, []);

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />
      <div className="pt-20 lg:pt-28 pb-32 px-4 lg:px-20 max-w-[1200px] mx-auto">
        <div className="hidden lg:block mb-4"><BackButton /></div>
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-2xl bg-blue-500/15 flex items-center justify-center">
            <Tv size={22} className="text-blue-400" />
          </div>
          <div>
            <span className="font-sans text-[10px] font-bold text-blue-400 uppercase tracking-[3px]">EQUIPO TÉCNICO</span>
            <h1 className="font-serif font-black text-white text-[24px] lg:text-[32px]">A/V Team</h1>
            <p className="font-sans text-[12px] text-white/40">Gráficos, proyección, versículos y media</p>
          </div>
        </div>

        <MinistryDailyQuest
          ministryId="av-team"
          questTitle="Prepara el Servicio"
          questDescription="Revisa las notas de A/V y gráficos del próximo servicio"
          xpReward={20}
        />

        {services.length === 0 ? (
          <div className="text-center py-16 bg-ndfm-surface rounded-3xl border border-white/5">
            <Calendar size={32} className="text-white/15 mx-auto mb-3" />
            <p className="font-sans text-[13px] text-white/30">Sin servicios programados aún</p>
          </div>
        ) : (
          <div className="space-y-4">
            {services.map(s => (
              <div key={s.id} className="bg-ndfm-surface border border-white/8 rounded-2xl p-5 hover:border-blue-500/30 transition-all">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <p className="font-sans text-[10px] text-white/30">{s.date} · {s.time}</p>
                    <h3 className="font-serif font-bold text-white text-[17px]">{s.title}</h3>
                    {s.preacher_name && <p className="font-sans text-[11px] text-white/40 mt-0.5">{s.preacher_name} — {s.sermon_title}</p>}
                  </div>
                  <button onClick={() => setSelected(s)} className="font-sans text-[10px] text-blue-400 font-bold flex items-center gap-1">
                    Detalles <ChevronRight size={12} />
                  </button>
                </div>

                {/* Key info for A/V */}
                <div className="grid sm:grid-cols-2 gap-3">
                  {s.main_scripture && (
                    <div className="bg-blue-500/8 border border-blue-500/15 rounded-xl p-3">
                      <p className="font-sans text-[9px] text-blue-400 font-bold uppercase mb-1 flex items-center gap-1"><BookOpen size={10} /> Escritura Principal</p>
                      <p className="font-serif font-bold text-white text-[14px]">{s.main_scripture}</p>
                      {s.additional_scriptures?.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {s.additional_scriptures.map((v, i) => <span key={i} className="text-[10px] text-blue-300 bg-blue-500/10 px-2 py-0.5 rounded font-sans">{v}</span>)}
                        </div>
                      )}
                    </div>
                  )}
                  {s.worship_songs?.length > 0 && (
                    <div className="bg-purple-500/8 border border-purple-500/15 rounded-xl p-3">
                      <p className="font-sans text-[9px] text-purple-400 font-bold uppercase mb-1 flex items-center gap-1"><Music size={10} /> Canciones</p>
                      {s.worship_songs.map((song, i) => (
                        <p key={i} className="font-sans text-[12px] text-white/60">{song.title} {song.key && <span className="text-purple-400 text-[10px]">({song.key})</span>}</p>
                      ))}
                    </div>
                  )}
                  {s.av_notes && (
                    <div className="bg-white/3 border border-white/8 rounded-xl p-3 sm:col-span-2">
                      <p className="font-sans text-[9px] text-ndfm-gold font-bold uppercase mb-1 flex items-center gap-1"><Monitor size={10} /> Notas A/V</p>
                      <p className="font-sans text-[12px] text-white/60 whitespace-pre-wrap">{s.av_notes}</p>
                    </div>
                  )}
                  {s.graphics_slides?.length > 0 && (
                    <div className="bg-white/3 border border-white/8 rounded-xl p-3 sm:col-span-2">
                      <p className="font-sans text-[9px] text-ndfm-gold font-bold uppercase mb-1 flex items-center gap-1"><Image size={10} /> Slides</p>
                      {s.graphics_slides.map((sl, i) => <p key={i} className="font-sans text-[12px] text-white/60">{sl.content}</p>)}
                    </div>
                  )}
                </div>

                {/* Run of show preview */}
                {s.run_of_show?.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-white/6">
                    <p className="font-sans text-[9px] text-white/30 uppercase mb-2">Orden del Servicio</p>
                    <div className="flex flex-wrap gap-2">
                      {s.run_of_show.map((item, i) => (
                        <span key={i} className="font-sans text-[10px] text-white/50 bg-white/5 px-2 py-1 rounded-lg">
                          {item.time && <span className="text-ndfm-gold">{item.time}</span>} {item.item}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-2 mt-3">
                  <button onClick={() => setEditing(s)} className="flex items-center gap-2 bg-blue-500/10 border border-blue-500/20 text-blue-400 font-sans font-bold text-[11px] px-4 py-2 rounded-xl hover:bg-blue-500/20 transition-all">
                    <Edit2 size={12} /> Editar A/V
                  </button>
                  <ServiceToolbar service={s} teamView="av" accentColor="blue" />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      {selected && <ServiceDetailPanel service={selected} isAdmin={false} onEdit={() => {}} onClose={() => setSelected(null)} onRefresh={loadServices} />}
      {editing && <TeamEditPanel service={editing} teamView="av" accentColor="blue" onClose={() => setEditing(null)} onSaved={() => { setEditing(null); loadServices(); }} />}
      <Footer />
    </div>
  );
}