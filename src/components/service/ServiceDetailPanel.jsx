import { X, Edit2, BookOpen, Music, Clock, User, Tv, Lightbulb, ClipboardList, Megaphone } from "lucide-react";

export default function ServiceDetailPanel({ service: s, isAdmin, onEdit, onClose, onRefresh }) {
  if (!s) return null;
  const STATUS_LABELS = { borrador: "Borrador", planificado: "Planificado", confirmado: "Confirmado", completado: "Completado", cancelado: "Cancelado" };
  const STATUS_COLORS = { borrador: "bg-white/20 text-white/60", planificado: "bg-blue-500/20 text-blue-400", confirmado: "bg-green-500/20 text-green-400", completado: "bg-white/10 text-white/40", cancelado: "bg-red-500/20 text-red-400" };

  const Section = ({ icon: Icon, title, children }) => (
    <div className="border-t border-white/6 pt-4 mt-4">
      <h4 className="font-sans text-[10px] font-bold text-ndfm-gold uppercase tracking-[2px] mb-2 flex items-center gap-2"><Icon size={12} /> {title}</h4>
      {children}
    </div>
  );

  return (
    <div className="fixed inset-0 z-[200] bg-black/80 backdrop-blur-sm flex items-end lg:items-center justify-center" onClick={onClose}>
      <div className="bg-ndfm-surface border-t lg:border border-ndfm-gold/20 rounded-t-3xl lg:rounded-3xl w-full max-w-[600px] max-h-[85vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="sticky top-0 bg-ndfm-surface border-b border-white/8 p-4 flex items-center justify-between z-10 rounded-t-3xl">
          <div>
            <span className={`inline-block px-2 py-0.5 rounded-full font-sans text-[9px] font-bold ${STATUS_COLORS[s.status]}`}>{STATUS_LABELS[s.status]}</span>
            <h3 className="font-serif font-bold text-white text-[18px] mt-1">{s.title}</h3>
            <p className="font-sans text-[11px] text-white/40">{s.date} · {s.time} · {s.type?.replace(/_/g, " ")}</p>
          </div>
          <div className="flex items-center gap-2">
            {isAdmin && <button onClick={() => onEdit(s)} className="p-2 bg-white/5 rounded-full text-ndfm-gold hover:bg-white/10"><Edit2 size={14} /></button>}
            <button onClick={onClose} className="text-white/40 hover:text-white"><X size={18} /></button>
          </div>
        </div>

        <div className="p-5">
          {/* Sermon Info */}
          {(s.preacher_name || s.sermon_title) && (
            <Section icon={BookOpen} title="Mensaje">
              {s.preacher_name && <p className="font-sans text-[13px] text-white/70 flex items-center gap-2"><User size={12} className="text-ndfm-gold" /> {s.preacher_name}</p>}
              {s.sermon_title && <p className="font-serif font-bold text-white text-[15px] mt-1">{s.sermon_title}</p>}
              {s.sermon_series && <p className="font-sans text-[11px] text-white/40 mt-0.5">Serie: {s.sermon_series}</p>}
              {s.main_scripture && <p className="font-sans text-[12px] text-ndfm-gold mt-2 bg-ndfm-gold/10 px-3 py-1.5 rounded-lg inline-block">📖 {s.main_scripture}</p>}
              {s.additional_scriptures?.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-2">
                  {s.additional_scriptures.map((v, i) => <span key={i} className="font-sans text-[10px] text-white/50 bg-white/5 px-2 py-1 rounded-lg">{v}</span>)}
                </div>
              )}
              {s.sermon_notes && <p className="font-sans text-[12px] text-white/50 mt-3 whitespace-pre-wrap">{s.sermon_notes}</p>}
            </Section>
          )}

          {/* Worship */}
          {(s.worship_leader || s.worship_songs?.length > 0) && (
            <Section icon={Music} title="Adoración">
              {s.worship_leader && <p className="font-sans text-[12px] text-white/60 mb-2">Líder: {s.worship_leader}</p>}
              {s.worship_songs?.map((song, i) => (
                <div key={i} className="flex items-center justify-between bg-white/3 rounded-lg px-3 py-2 mb-1">
                  <span className="font-sans text-[12px] text-white/70">{song.title}</span>
                  {song.key && <span className="font-sans text-[10px] text-ndfm-gold bg-ndfm-gold/10 px-2 py-0.5 rounded">{song.key}</span>}
                </div>
              ))}
            </Section>
          )}

          {/* Run of Show */}
          {s.run_of_show?.length > 0 && (
            <Section icon={ClipboardList} title="Orden del Servicio">
              {s.run_of_show.map((item, i) => (
                <div key={i} className="flex gap-3 mb-2">
                  <span className="font-sans text-[11px] text-ndfm-gold font-bold w-14 shrink-0">{item.time}</span>
                  <div>
                    <p className="font-sans text-[12px] text-white/70">{item.item}</p>
                    {item.responsible && <p className="font-sans text-[10px] text-white/40">{item.responsible}</p>}
                  </div>
                </div>
              ))}
            </Section>
          )}

          {/* Production Notes */}
          {(s.av_notes || s.lighting_cues || s.production_notes || s.floor_notes) && (
            <Section icon={Tv} title="Producción & Técnico">
              {s.av_notes && <div className="mb-3"><p className="font-sans text-[10px] text-white/30 uppercase mb-1">A/V</p><p className="font-sans text-[12px] text-white/60 whitespace-pre-wrap">{s.av_notes}</p></div>}
              {s.lighting_cues && <div className="mb-3"><p className="font-sans text-[10px] text-white/30 uppercase mb-1">Iluminación</p><p className="font-sans text-[12px] text-white/60 whitespace-pre-wrap">{s.lighting_cues}</p></div>}
              {s.production_notes && <div className="mb-3"><p className="font-sans text-[10px] text-white/30 uppercase mb-1">Producción</p><p className="font-sans text-[12px] text-white/60 whitespace-pre-wrap">{s.production_notes}</p></div>}
              {s.floor_notes && <div><p className="font-sans text-[10px] text-white/30 uppercase mb-1">Floor Manager</p><p className="font-sans text-[12px] text-white/60 whitespace-pre-wrap">{s.floor_notes}</p></div>}
            </Section>
          )}

          {/* Announcements */}
          {s.announcements?.length > 0 && (
            <Section icon={Megaphone} title="Anuncios">
              {s.announcements.map((a, i) => <p key={i} className="font-sans text-[12px] text-white/60 mb-1">• {a}</p>)}
            </Section>
          )}

          {/* Additional Info */}
          {(s.sound_check_time || s.doors_open_time || s.volunteer_call_time || s.prayer_team_notes) && (
            <Section icon={Clock} title="Horarios & Oración">
              <div className="grid grid-cols-3 gap-2 mb-2">
                {s.sound_check_time && <div className="bg-white/3 rounded-lg p-2"><p className="font-sans text-[9px] text-white/30 uppercase">Sound Check</p><p className="font-sans text-[12px] text-white/70 font-bold">{s.sound_check_time}</p></div>}
                {s.doors_open_time && <div className="bg-white/3 rounded-lg p-2"><p className="font-sans text-[9px] text-white/30 uppercase">Puertas</p><p className="font-sans text-[12px] text-white/70 font-bold">{s.doors_open_time}</p></div>}
                {s.volunteer_call_time && <div className="bg-white/3 rounded-lg p-2"><p className="font-sans text-[9px] text-white/30 uppercase">Voluntarios</p><p className="font-sans text-[12px] text-white/70 font-bold">{s.volunteer_call_time}</p></div>}
              </div>
              {s.prayer_team_notes && <p className="font-sans text-[12px] text-white/50 whitespace-pre-wrap">{s.prayer_team_notes}</p>}
            </Section>
          )}

          {s.last_edited_by && (
            <div className="mt-4 pt-3 border-t border-white/6 flex items-center gap-2 text-white/20 font-sans text-[10px]">
              <span>Última edición: {s.last_edited_by}</span>
              {s.last_edited_at && <span>· {new Date(s.last_edited_at).toLocaleString()}</span>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}