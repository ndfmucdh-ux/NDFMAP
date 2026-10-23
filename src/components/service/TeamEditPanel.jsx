import { useState } from "react";
import NativeSelect from "@/components/ui/NativeSelect";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { Save, RefreshCw, X, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

const inputClass = "w-full bg-black/30 border border-white/10 rounded-xl px-4 py-2.5 text-[13px] text-white font-sans focus:border-ndfm-gold outline-none";
const labelClass = "block text-[10px] font-sans text-white/40 uppercase tracking-wider mb-1.5";

export default function TeamEditPanel({ service, teamView, accentColor = "blue", onClose, onSaved }) {
  const { user } = useAuth();
  const [form, setForm] = useState({ ...service });
  const [saving, setSaving] = useState(false);
  const [syncing, setSyncing] = useState(false);

  const accent = {
    blue: { border: "border-blue-500/30", bg: "bg-blue-500/10", text: "text-blue-400" },
    orange: { border: "border-orange-500/30", bg: "bg-orange-500/10", text: "text-orange-400" },
    emerald: { border: "border-emerald-500/30", bg: "bg-emerald-500/10", text: "text-emerald-400" },
  }[accentColor] || { border: "border-blue-500/30", bg: "bg-blue-500/10", text: "text-blue-400" };

  const handleSave = async () => {
    setSaving(true);
    const updates = {};
    if (teamView === "av") {
      updates.av_notes = form.av_notes;
      updates.graphics_slides = form.graphics_slides;
      updates.media_assets = form.media_assets;
    } else if (teamView === "production") {
      updates.production_notes = form.production_notes;
      updates.lighting_cues = form.lighting_cues;
    } else if (teamView === "floor") {
      updates.floor_notes = form.floor_notes;
      updates.announcements = form.announcements;
      updates.special_needs = form.special_needs;
    }
    // Shared fields all teams can edit
    updates.run_of_show = form.run_of_show;
    updates.last_edited_by = user?.full_name || user?.email || "Unknown";
    updates.last_edited_at = new Date().toISOString();
    try {
      await base44.entities.ServicioSemanal.update(service.id, updates);
      toast.success("Cambios guardados.");
      onSaved();
    } catch (e) {
      console.error(e);
      toast.error("No se pudieron guardar los cambios. Intenta de nuevo.");
    }
    setSaving(false);
  };

  const handleSync = async () => {
    setSyncing(true);
    try {
      const fresh = await base44.entities.ServicioSemanal.filter({ id: service.id }, "-created_date", 1);
      if (fresh.length > 0) setForm({ ...fresh[0] });
    } catch (e) {
      console.error(e);
      toast.error("No se pudo sincronizar.");
    }
    setSyncing(false);
  };

  const addRunItem = () => setForm({ ...form, run_of_show: [...(form.run_of_show || []), { time: "", item: "", responsible: "", notes: "" }] });
  const updateRunItem = (idx, field, val) => {
    const items = [...(form.run_of_show || [])];
    items[idx] = { ...items[idx], [field]: val };
    setForm({ ...form, run_of_show: items });
  };
  const removeRunItem = (idx) => setForm({ ...form, run_of_show: (form.run_of_show || []).filter((_, i) => i !== idx) });

  const addSlide = () => setForm({ ...form, graphics_slides: [...(form.graphics_slides || []), { type: "slide", content: "", notes: "" }] });

  return (
    <div className="fixed inset-0 z-[200] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <div className={`bg-ndfm-surface border ${accent.border} rounded-3xl w-full max-w-[650px] max-h-[85vh] flex flex-col`} onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between p-5 border-b border-white/8 shrink-0">
          <div>
            <p className={`font-sans text-[9px] font-bold ${accent.text} uppercase tracking-[2px]`}>
              {teamView === "av" ? "A/V TEAM" : teamView === "production" ? "PRODUCTION" : "FLOOR MANAGER"} — EDITAR
            </p>
            <h3 className="font-serif font-bold text-white text-[16px] mt-0.5">{service.title} · {service.date}</h3>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={handleSync} disabled={syncing} className={`p-2 ${accent.bg} rounded-full ${accent.text} hover:opacity-80`} title="Sincronizar últimos cambios">
              <RefreshCw size={14} className={syncing ? "animate-spin" : ""} />
            </button>
            <button onClick={onClose} className="text-white/40 hover:text-white"><X size={18} /></button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {/* A/V specific fields */}
          {teamView === "av" && (
            <>
              <div><label className={labelClass}>Notas A/V (Gráficos, Proyección)</label><textarea rows={4} value={form.av_notes || ""} onChange={e => setForm({ ...form, av_notes: e.target.value })} className={inputClass} placeholder="Detalles de gráficos, fondos, presentaciones..." /></div>
              <div>
                <label className={labelClass}>Slides / Gráficos</label>
                {(form.graphics_slides || []).map((sl, i) => (
                  <div key={i} className="flex gap-2 mb-2 items-start">
                    <NativeSelect value={sl.type || "slide"} onChange={e => { const s = [...(form.graphics_slides||[])]; s[i] = { ...s[i], type: e.target.value }; setForm({ ...form, graphics_slides: s }); }} className={`${inputClass} w-28`}>
                      <option value="slide">Slide</option><option value="lower_third">Lower Third</option><option value="background">Background</option><option value="countdown">Countdown</option><option value="lyrics">Lyrics</option>
                    </NativeSelect>
                    <input placeholder="Contenido" value={sl.content || ""} onChange={e => { const s = [...(form.graphics_slides||[])]; s[i] = { ...s[i], content: e.target.value }; setForm({ ...form, graphics_slides: s }); }} className={`${inputClass} flex-1`} />
                    <button onClick={() => setForm({ ...form, graphics_slides: (form.graphics_slides||[]).filter((_, j) => j !== i) })} className="text-red-400/50 hover:text-red-400 mt-2"><Trash2 size={14} /></button>
                  </div>
                ))}
                <button onClick={addSlide} className={`flex items-center gap-1 ${accent.text} font-sans text-[11px] font-bold`}><Plus size={12} /> Agregar Slide</button>
              </div>
            </>
          )}

          {/* Production specific fields */}
          {teamView === "production" && (
            <>
              <div><label className={labelClass}>Notas de Producción</label><textarea rows={4} value={form.production_notes || ""} onChange={e => setForm({ ...form, production_notes: e.target.value })} className={inputClass} placeholder="Audio, escenario, configuración técnica..." /></div>
              <div><label className={labelClass}>Iluminación (Cues)</label><textarea rows={3} value={form.lighting_cues || ""} onChange={e => setForm({ ...form, lighting_cues: e.target.value })} className={inputClass} placeholder="Cues de iluminación por momento del servicio..." /></div>
            </>
          )}

          {/* Floor Manager specific fields */}
          {teamView === "floor" && (
            <>
              <div><label className={labelClass}>Notas Floor Manager</label><textarea rows={4} value={form.floor_notes || ""} onChange={e => setForm({ ...form, floor_notes: e.target.value })} className={inputClass} placeholder="Logística, posiciones, indicaciones de flujo..." /></div>
              <div><label className={labelClass}>Anuncios (uno por línea)</label><textarea rows={3} value={(form.announcements || []).join("\n")} onChange={e => setForm({ ...form, announcements: e.target.value.split("\n").filter(Boolean) })} className={inputClass} /></div>
              <div><label className={labelClass}>Necesidades Especiales</label><textarea rows={2} value={form.special_needs || ""} onChange={e => setForm({ ...form, special_needs: e.target.value })} className={inputClass} /></div>
            </>
          )}

          {/* Run of Show — shared across all teams */}
          <div>
            <label className={labelClass}>Run of Show (Orden del Servicio)</label>
            {(form.run_of_show || []).map((item, i) => (
              <div key={i} className="bg-white/3 border border-white/8 rounded-xl p-3 space-y-2 mb-2">
                <div className="flex gap-2">
                  <input placeholder="Hora" value={item.time || ""} onChange={e => updateRunItem(i, "time", e.target.value)} className={`${inputClass} w-20`} />
                  <input placeholder="Elemento" value={item.item || ""} onChange={e => updateRunItem(i, "item", e.target.value)} className={`${inputClass} flex-1`} />
                  <button onClick={() => removeRunItem(i)} className="text-red-400/50 hover:text-red-400"><Trash2 size={14} /></button>
                </div>
                <div className="flex gap-2">
                  <input placeholder="Responsable" value={item.responsible || ""} onChange={e => updateRunItem(i, "responsible", e.target.value)} className={`${inputClass} flex-1`} />
                  <input placeholder="Notas" value={item.notes || ""} onChange={e => updateRunItem(i, "notes", e.target.value)} className={`${inputClass} flex-1`} />
                </div>
              </div>
            ))}
            <button onClick={addRunItem} className="w-full py-2 border border-dashed border-white/15 rounded-xl text-ndfm-gold font-sans text-[11px] font-bold flex items-center justify-center gap-1"><Plus size={12} /> Agregar Elemento</button>
          </div>
        </div>

        <div className="p-5 border-t border-white/8 shrink-0 flex gap-3">
          <button onClick={handleSync} disabled={syncing} className="flex items-center gap-2 bg-white/5 border border-white/15 text-white/60 font-sans font-bold text-[12px] px-5 py-3 rounded-xl hover:border-white/30 transition-all">
            <RefreshCw size={14} className={syncing ? "animate-spin" : ""} /> Sincronizar
          </button>
          <button onClick={handleSave} disabled={saving} className="flex-1 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] py-3 rounded-xl hover:bg-ndfm-gold-light transition-all disabled:opacity-40 flex items-center justify-center gap-2">
            {saving ? <div className="w-4 h-4 border-2 border-ndfm-dark border-t-transparent rounded-full animate-spin" /> : <><Save size={14} /> Guardar Cambios</>}
          </button>
        </div>
      </div>
    </div>
  );
}