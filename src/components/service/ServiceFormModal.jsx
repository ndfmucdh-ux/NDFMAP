import { useState } from "react";
import NativeSelect from "@/components/ui/NativeSelect";
import { X, Plus, Trash2, Library, Sparkles } from "lucide-react";
import { format } from "date-fns";
import DraggableRunOfShow from "./DraggableRunOfShow";
import SongLibrary from "./SongLibrary";
import AiServiceAssistant from "./AiServiceAssistant";

export default function ServiceFormModal({ service, selectedDate, onSave, onClose }) {
  const [form, setForm] = useState(service || {
    title: "", date: selectedDate ? format(selectedDate, "yyyy-MM-dd") : "", time: "11:00 AM",
    type: "servicio_dominical", status: "borrador",
    preacher_name: "", preacher_email: "", sermon_title: "", sermon_series: "",
    main_scripture: "", additional_scriptures: [], sermon_notes: "",
    worship_leader: "", worship_songs: [],
    av_notes: "", lighting_cues: "", production_notes: "", floor_notes: "",
    run_of_show: [], announcements: [], special_needs: "",
    graphics_slides: [], media_assets: []
  });
  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState("general");
  const [showSongLibrary, setShowSongLibrary] = useState(false);

  const handleSubmit = async () => {
    if (!form.title || !form.date) return;
    setSaving(true);
    await onSave(form);
    setSaving(false);
  };

  const addRunItem = () => setForm({ ...form, run_of_show: [...(form.run_of_show || []), { time: "", item: "", responsible: "", notes: "" }] });
  const updateRunItem = (idx, field, val) => {
    const items = [...(form.run_of_show || [])];
    items[idx] = { ...items[idx], [field]: val };
    setForm({ ...form, run_of_show: items });
  };
  const removeRunItem = (idx) => setForm({ ...form, run_of_show: (form.run_of_show || []).filter((_, i) => i !== idx) });

  const addSong = () => setForm({ ...form, worship_songs: [...(form.worship_songs || []), { title: "", key: "", bpm: "" }] });
  const addSlide = () => setForm({ ...form, graphics_slides: [...(form.graphics_slides || []), { type: "slide", content: "", notes: "" }] });
  const addMedia = () => setForm({ ...form, media_assets: [...(form.media_assets || []), { type: "video", url: "", description: "" }] });

  const TABS = [
    { id: "general", label: "General" },
    { id: "sermon", label: "Mensaje" },
    { id: "worship", label: "Adoración" },
    { id: "runshow", label: "Run of Show" },
    { id: "production", label: "Producción" },
    { id: "media", label: "Media" },
    { id: "ai", label: "✨ IA" },
  ];

  const inputClass = "w-full bg-black/30 border border-white/10 rounded-xl px-4 py-2.5 text-[13px] text-white font-sans focus:border-ndfm-gold outline-none";
  const labelClass = "block text-[10px] font-sans text-white/40 uppercase tracking-wider mb-1.5";

  return (
    <div className="fixed inset-0 z-[200] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-ndfm-surface border border-ndfm-gold/20 rounded-3xl w-full max-w-[700px] max-h-[85vh] flex flex-col" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between p-5 border-b border-white/8 shrink-0">
          <h3 className="font-serif font-bold text-white text-[18px]">{service ? "Editar Servicio" : "Nuevo Servicio"}</h3>
          <button onClick={onClose} className="text-white/40 hover:text-white"><X size={18} /></button>
        </div>

        <div className="flex gap-1 px-5 pt-3 overflow-x-auto shrink-0">
          {TABS.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`px-3 py-1.5 rounded-full font-sans text-[11px] font-bold whitespace-nowrap transition-all ${tab === t.id ? "bg-ndfm-gold text-ndfm-dark" : "text-white/40 hover:text-white"}`}>
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {tab === "general" && <>
            <div className="grid grid-cols-2 gap-3">
              <div><label className={labelClass}>Título *</label><input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} className={inputClass} /></div>
              <div><label className={labelClass}>Fecha *</label><input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} className={inputClass} /></div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div><label className={labelClass}>Hora</label><input value={form.time} onChange={e => setForm({ ...form, time: e.target.value })} className={inputClass} /></div>
              <div><label className={labelClass}>Tipo</label>
                <NativeSelect value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} className={inputClass}>
                  <option value="servicio_dominical">Dominical</option>
                  <option value="servicio_miercoles">Miércoles</option>
                  <option value="especial">Especial</option>
                  <option value="conferencia">Conferencia</option>
                  <option value="clase">Clase</option>
                  <option value="vigilia">Vigilia</option>
                  <option value="ensayo">Ensayo</option>
                  <option value="otro">Otro</option>
                </NativeSelect>
              </div>
              <div><label className={labelClass}>Estado</label>
                <NativeSelect value={form.status} onChange={e => setForm({ ...form, status: e.target.value })} className={inputClass}>
                  <option value="borrador">Borrador</option>
                  <option value="planificado">Planificado</option>
                  <option value="confirmado">Confirmado</option>
                  <option value="completado">Completado</option>
                  <option value="cancelado">Cancelado</option>
                </NativeSelect>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div><label className={labelClass}>Sound Check</label><input value={form.sound_check_time || ""} onChange={e => setForm({ ...form, sound_check_time: e.target.value })} className={inputClass} placeholder="Ej: 9:00 AM" /></div>
              <div><label className={labelClass}>Apertura Puertas</label><input value={form.doors_open_time || ""} onChange={e => setForm({ ...form, doors_open_time: e.target.value })} className={inputClass} placeholder="Ej: 10:30 AM" /></div>
              <div><label className={labelClass}>Llamada Voluntarios</label><input value={form.volunteer_call_time || ""} onChange={e => setForm({ ...form, volunteer_call_time: e.target.value })} className={inputClass} placeholder="Ej: 9:30 AM" /></div>
            </div>
            <div><label className={labelClass}>Anuncios (uno por línea)</label>
              <textarea rows={3} value={(form.announcements || []).join("\n")} onChange={e => setForm({ ...form, announcements: e.target.value.split("\n").filter(Boolean) })} className={inputClass} />
            </div>
            <div><label className={labelClass}>Necesidades Especiales</label><textarea rows={2} value={form.special_needs} onChange={e => setForm({ ...form, special_needs: e.target.value })} className={inputClass} /></div>
            <div><label className={labelClass}>Notas Equipo de Oración</label><textarea rows={2} value={form.prayer_team_notes || ""} onChange={e => setForm({ ...form, prayer_team_notes: e.target.value })} className={inputClass} placeholder="Instrucciones para el equipo de oración..." /></div>
          </>}

          {tab === "sermon" && <>
            <div className="grid grid-cols-2 gap-3">
              <div><label className={labelClass}>Predicador/Maestro</label><input value={form.preacher_name} onChange={e => setForm({ ...form, preacher_name: e.target.value })} className={inputClass} /></div>
              <div><label className={labelClass}>Email</label><input value={form.preacher_email} onChange={e => setForm({ ...form, preacher_email: e.target.value })} className={inputClass} /></div>
            </div>
            <div><label className={labelClass}>Título del Mensaje</label><input value={form.sermon_title} onChange={e => setForm({ ...form, sermon_title: e.target.value })} className={inputClass} /></div>
            <div><label className={labelClass}>Serie</label><input value={form.sermon_series} onChange={e => setForm({ ...form, sermon_series: e.target.value })} className={inputClass} /></div>
            <div><label className={labelClass}>Escritura Principal</label><input value={form.main_scripture} onChange={e => setForm({ ...form, main_scripture: e.target.value })} className={inputClass} placeholder="Ej: Juan 3:16" /></div>
            <div><label className={labelClass}>Escrituras Adicionales (una por línea)</label>
              <textarea rows={3} value={(form.additional_scriptures || []).join("\n")} onChange={e => setForm({ ...form, additional_scriptures: e.target.value.split("\n").filter(Boolean) })} className={inputClass} />
            </div>
            <div><label className={labelClass}>Notas del Mensaje</label><textarea rows={4} value={form.sermon_notes} onChange={e => setForm({ ...form, sermon_notes: e.target.value })} className={inputClass} /></div>
          </>}

          {tab === "worship" && <>
            <div><label className={labelClass}>Líder de Adoración</label><input value={form.worship_leader} onChange={e => setForm({ ...form, worship_leader: e.target.value })} className={inputClass} /></div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className={labelClass}>Canciones</label>
                <button onClick={() => setShowSongLibrary(true)} className="flex items-center gap-1 text-ndfm-gold font-sans text-[10px] font-bold hover:text-ndfm-gold-light transition-colors">
                  <Library size={12} /> Biblioteca
                </button>
              </div>
              {(form.worship_songs || []).map((song, i) => (
                <div key={i} className="flex gap-2 items-center">
                  <input placeholder="Canción" value={song.title} onChange={e => { const s = [...form.worship_songs]; s[i] = { ...s[i], title: e.target.value }; setForm({ ...form, worship_songs: s }); }} className={`${inputClass} flex-1`} />
                  <input placeholder="Tono" value={song.key} onChange={e => { const s = [...form.worship_songs]; s[i] = { ...s[i], key: e.target.value }; setForm({ ...form, worship_songs: s }); }} className={`${inputClass} w-16`} />
                  <input placeholder="BPM" value={song.bpm || ""} onChange={e => { const s = [...form.worship_songs]; s[i] = { ...s[i], bpm: e.target.value }; setForm({ ...form, worship_songs: s }); }} className={`${inputClass} w-16`} />
                  <button onClick={() => setForm({ ...form, worship_songs: form.worship_songs.filter((_, j) => j !== i) })} className="text-red-400/50 hover:text-red-400"><Trash2 size={14} /></button>
                </div>
              ))}
              <button onClick={addSong} className="flex items-center gap-1 text-ndfm-gold font-sans text-[11px] font-bold"><Plus size={12} /> Agregar manualmente</button>
            </div>
            {showSongLibrary && <SongLibrary onSelectSong={(song) => setForm({ ...form, worship_songs: [...(form.worship_songs || []), song] })} onClose={() => setShowSongLibrary(false)} />}
          </>}

          {tab === "runshow" && <>
            <p className="font-sans text-[10px] text-white/30 mb-2">Arrastra para reordenar el orden del servicio</p>
            <DraggableRunOfShow
              items={form.run_of_show || []}
              onChange={(items) => setForm({ ...form, run_of_show: items })}
            />
          </>}

          {tab === "production" && <>
            <div><label className={labelClass}>Notas A/V (Gráficos, Proyección)</label><textarea rows={3} value={form.av_notes} onChange={e => setForm({ ...form, av_notes: e.target.value })} className={inputClass} placeholder="Configuración de gráficos, pantallas, ProPresenter..." /></div>
            <div>
              <label className={labelClass}>Slides / Gráficos</label>
              {(form.graphics_slides || []).map((sl, i) => (
                <div key={i} className="flex gap-2 mb-2 items-center">
                  <NativeSelect value={sl.type || "slide"} onChange={e => { const s = [...(form.graphics_slides||[])]; s[i] = { ...s[i], type: e.target.value }; setForm({ ...form, graphics_slides: s }); }} className={`${inputClass} w-28`}>
                    <option value="slide">Slide</option><option value="lower_third">Lower Third</option><option value="background">Background</option><option value="countdown">Countdown</option><option value="lyrics">Lyrics</option>
                  </NativeSelect>
                  <input placeholder="Contenido" value={sl.content || ""} onChange={e => { const s = [...(form.graphics_slides||[])]; s[i] = { ...s[i], content: e.target.value }; setForm({ ...form, graphics_slides: s }); }} className={`${inputClass} flex-1`} />
                  <button onClick={() => setForm({ ...form, graphics_slides: (form.graphics_slides||[]).filter((_, j) => j !== i) })} className="text-red-400/50 hover:text-red-400"><Trash2 size={14} /></button>
                </div>
              ))}
              <button onClick={addSlide} className="flex items-center gap-1 text-ndfm-gold font-sans text-[11px] font-bold"><Plus size={12} /> Agregar Slide</button>
            </div>
            <div><label className={labelClass}>Iluminación (Cues)</label><textarea rows={3} value={form.lighting_cues} onChange={e => setForm({ ...form, lighting_cues: e.target.value })} className={inputClass} placeholder="Cues por momento: adoración, mensaje, altar..." /></div>
            <div><label className={labelClass}>Notas de Producción</label><textarea rows={3} value={form.production_notes} onChange={e => setForm({ ...form, production_notes: e.target.value })} className={inputClass} placeholder="Audio, escenario, equipo necesario..." /></div>
            <div><label className={labelClass}>Notas Floor Manager</label><textarea rows={3} value={form.floor_notes} onChange={e => setForm({ ...form, floor_notes: e.target.value })} className={inputClass} placeholder="Logística, ujieres, posiciones..." /></div>
          </>}

          {tab === "ai" && (
            <AiServiceAssistant
              form={form}
              onApplySongs={(songs) => setForm({ ...form, worship_songs: [...(form.worship_songs || []), ...songs] })}
              onApplyRunOfShow={(items) => setForm({ ...form, run_of_show: [...(form.run_of_show || []), ...items] })}
            />
          )}

          {tab === "media" && <>
            <div>
              <label className={labelClass}>Videos / Media Assets</label>
              {(form.media_assets || []).map((m, i) => (
                <div key={i} className="bg-white/3 border border-white/8 rounded-xl p-3 space-y-2 mb-2">
                  <div className="flex gap-2 items-center">
                    <NativeSelect value={m.type || "video"} onChange={e => { const a = [...(form.media_assets||[])]; a[i] = { ...a[i], type: e.target.value }; setForm({ ...form, media_assets: a }); }} className={`${inputClass} w-28`}>
                      <option value="video">Video</option><option value="image">Imagen</option><option value="audio">Audio</option><option value="document">Documento</option>
                    </NativeSelect>
                    <input placeholder="URL" value={m.url || ""} onChange={e => { const a = [...(form.media_assets||[])]; a[i] = { ...a[i], url: e.target.value }; setForm({ ...form, media_assets: a }); }} className={`${inputClass} flex-1`} />
                    <button onClick={() => setForm({ ...form, media_assets: (form.media_assets||[]).filter((_, j) => j !== i) })} className="text-red-400/50 hover:text-red-400"><Trash2 size={14} /></button>
                  </div>
                  <input placeholder="Descripción" value={m.description || ""} onChange={e => { const a = [...(form.media_assets||[])]; a[i] = { ...a[i], description: e.target.value }; setForm({ ...form, media_assets: a }); }} className={inputClass} />
                </div>
              ))}
              <button onClick={addMedia} className="w-full py-2 border border-dashed border-white/15 rounded-xl text-ndfm-gold font-sans text-[11px] font-bold flex items-center justify-center gap-1"><Plus size={12} /> Agregar Media</button>
            </div>
          </>}
        </div>

        <div className="p-5 border-t border-white/8 shrink-0">
          <button onClick={handleSubmit} disabled={saving || !form.title || !form.date}
            className="w-full bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] py-3 rounded-xl hover:bg-ndfm-gold-light transition-all disabled:opacity-40 flex items-center justify-center gap-2">
            {saving ? <div className="w-4 h-4 border-2 border-ndfm-dark border-t-transparent rounded-full animate-spin" /> : "Guardar Servicio"}
          </button>
        </div>
      </div>
    </div>
  );
}