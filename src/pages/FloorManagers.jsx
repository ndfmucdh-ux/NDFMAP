import { useState, useEffect } from "react";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { base44 } from "@/api/base44Client";
import { Users, Megaphone, ChevronRight, Calendar, ClipboardList, AlertCircle, Edit2 } from "lucide-react";
import { format } from "date-fns";
import ServiceDetailPanel from "../components/service/ServiceDetailPanel";
import ServiceToolbar from "../components/service/ServiceToolbar";
import TeamEditPanel from "../components/service/TeamEditPanel";
import MinistryDailyQuest from "../components/ministry/MinistryDailyQuest";

export default function FloorManagers() {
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
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 flex items-center justify-center"><Users size={22} className="text-emerald-400" /></div>
          <div>
            <span className="font-sans text-[10px] font-bold text-emerald-400 uppercase tracking-[3px]">EQUIPO</span>
            <h1 className="font-serif font-black text-white text-[24px] lg:text-[32px]">Floor Managers</h1>
            <p className="font-sans text-[12px] text-white/40">Logística, anuncios, flujo del servicio</p>
          </div>
        </div>

        <MinistryDailyQuest
          ministryId="floor-managers"
          questTitle="Logística al Día"
          questDescription="Revisa los anuncios y el flujo del próximo servicio"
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
              <div key={s.id} className="bg-ndfm-surface border border-white/8 rounded-2xl p-5 hover:border-emerald-500/30 transition-all">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="font-sans text-[10px] text-white/30">{s.date} · {s.time}</p>
                    <h3 className="font-serif font-bold text-white text-[17px]">{s.title}</h3>
                  </div>
                  <button onClick={() => setSelected(s)} className="font-sans text-[10px] text-emerald-400 font-bold flex items-center gap-1">Detalles <ChevronRight size={12} /></button>
                </div>
                <div className="grid sm:grid-cols-2 gap-3">
                  {s.floor_notes && (
                    <div className="bg-emerald-500/8 border border-emerald-500/15 rounded-xl p-3">
                      <p className="font-sans text-[9px] text-emerald-400 font-bold uppercase mb-1 flex items-center gap-1"><Users size={10} /> Floor Notes</p>
                      <p className="font-sans text-[12px] text-white/60 whitespace-pre-wrap">{s.floor_notes}</p>
                    </div>
                  )}
                  {s.announcements?.length > 0 && (
                    <div className="bg-blue-500/8 border border-blue-500/15 rounded-xl p-3">
                      <p className="font-sans text-[9px] text-blue-400 font-bold uppercase mb-1 flex items-center gap-1"><Megaphone size={10} /> Anuncios</p>
                      {s.announcements.map((a, i) => <p key={i} className="font-sans text-[12px] text-white/60">• {a}</p>)}
                    </div>
                  )}
                  {s.special_needs && (
                    <div className="bg-red-500/8 border border-red-500/15 rounded-xl p-3 sm:col-span-2">
                      <p className="font-sans text-[9px] text-red-400 font-bold uppercase mb-1 flex items-center gap-1"><AlertCircle size={10} /> Necesidades Especiales</p>
                      <p className="font-sans text-[12px] text-white/60 whitespace-pre-wrap">{s.special_needs}</p>
                    </div>
                  )}
                  {s.run_of_show?.length > 0 && (
                    <div className="bg-white/3 border border-white/8 rounded-xl p-3 sm:col-span-2">
                      <p className="font-sans text-[9px] text-ndfm-gold font-bold uppercase mb-2 flex items-center gap-1"><ClipboardList size={10} /> Run of Show</p>
                      {s.run_of_show.map((item, i) => (
                        <div key={i} className="flex gap-3 mb-1.5">
                          <span className="font-sans text-[11px] text-ndfm-gold font-bold w-14 shrink-0">{item.time}</span>
                          <div>
                            <p className="font-sans text-[12px] text-white/70">{item.item}</p>
                            {item.responsible && <p className="font-sans text-[10px] text-white/40">{item.responsible}</p>}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-2 mt-3">
                  <button onClick={() => setEditing(s)} className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-sans font-bold text-[11px] px-4 py-2 rounded-xl hover:bg-emerald-500/20 transition-all">
                    <Edit2 size={12} /> Editar Floor
                  </button>
                  <ServiceToolbar service={s} teamView="floor" accentColor="emerald" />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      {selected && <ServiceDetailPanel service={selected} isAdmin={false} onEdit={() => {}} onClose={() => setSelected(null)} onRefresh={loadServices} />}
      {editing && <TeamEditPanel service={editing} teamView="floor" accentColor="emerald" onClose={() => setEditing(null)} onSaved={() => { setEditing(null); loadServices(); }} />}
      <Footer />
    </div>
  );
}