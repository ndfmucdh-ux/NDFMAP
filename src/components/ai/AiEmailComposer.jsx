import { useState } from "react";
import NativeSelect from "@/components/ui/NativeSelect";
import { base44 } from "@/api/base44Client";
import { Sparkles, Send, Wand2, X, Loader2, CheckCircle } from "lucide-react";

const DEPARTMENTS = [
  "General", "Adoración", "SuperKids", "YouthVerse", "Matrimonios",
  "Voluntarios", "Casas de Vida", "Pastoral", "Eventos", "Mentoría",
  "Ujieres", "A/V Team", "Producción", "Floor Managers", "Discipulado"
];

export default function AiEmailComposer({ onClose }) {
  const [department, setDepartment] = useState("General");
  const [purpose, setPurpose] = useState("");
  const [recipients, setRecipients] = useState("");
  const [language, setLanguage] = useState("español");
  const [generated, setGenerated] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const handleGenerate = async () => {
    if (!purpose.trim()) return;
    setGenerating(true);
    const res = await base44.functions.invoke("aiCommunications", {
      action: "generate",
      department,
      purpose,
      language
    });
    setGenerated(res.data.generated);
    setGenerating(false);
  };

  const handleSend = async () => {
    if (!recipients.trim() || !generated) return;
    setSending(true);
    const recipientList = recipients.split(",").map(e => e.trim()).filter(Boolean);
    await base44.functions.invoke("aiCommunications", {
      action: "send",
      department,
      recipients: recipientList,
      subject: generated.subject,
      customBody: generated.bodyHtml,
      ctaText: generated.ctaText
    });
    setSending(false);
    setSent(true);
  };

  return (
    <div className="fixed inset-0 z-[200] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-ndfm-surface border border-ndfm-gold/30 rounded-3xl w-full max-w-[560px] max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between p-5 border-b border-white/8 sticky top-0 bg-ndfm-surface z-10">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-purple-500/15 flex items-center justify-center">
              <Sparkles size={16} className="text-purple-400" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-white text-[17px]">Hermana Elena — IA Email</h3>
              <p className="font-sans text-[10px] text-white/40">Genera emails pastorales con IA</p>
            </div>
          </div>
          <button onClick={onClose} className="text-white/40 hover:text-white"><X size={18} /></button>
        </div>

        <div className="p-5 space-y-4">
          {sent ? (
            <div className="text-center py-8">
              <CheckCircle size={48} className="text-emerald-400 mx-auto mb-4" />
              <h3 className="font-serif font-bold text-white text-[20px] mb-2">¡Email Enviado!</h3>
              <p className="font-sans text-[13px] text-white/50">Se ha creado un registro en el log de emails.</p>
              <button onClick={onClose} className="mt-4 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] px-6 py-2.5 rounded-full">Cerrar</button>
            </div>
          ) : (
            <>
              {/* Department */}
              <div>
                <label className="block font-sans text-[10px] text-white/40 uppercase tracking-wider mb-1.5">Departamento</label>
                <NativeSelect value={department} onChange={e => setDepartment(e.target.value)}
                  className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none">
                  {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                </NativeSelect>
              </div>

              {/* Language */}
              <div>
                <label className="block font-sans text-[10px] text-white/40 uppercase tracking-wider mb-1.5">Idioma</label>
                <NativeSelect value={language} onChange={e => setLanguage(e.target.value)}
                  className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none">
                  <option value="español">Español</option>
                  <option value="English">English</option>
                  <option value="Português">Português</option>
                  <option value="Français">Français</option>
                  <option value="Kreyòl Ayisyen">Kreyòl</option>
                </NativeSelect>
              </div>

              {/* Purpose */}
              <div>
                <label className="block font-sans text-[10px] text-white/40 uppercase tracking-wider mb-1.5">Propósito del Email</label>
                <textarea value={purpose} onChange={e => setPurpose(e.target.value)} rows={3}
                  placeholder="Ej: Invitar a voluntarios al retiro del próximo sábado, incluir detalles del evento..."
                  className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none resize-none placeholder:text-white/25" />
              </div>

              {/* Generate button */}
              {!generated && (
                <button onClick={handleGenerate} disabled={generating || !purpose.trim()}
                  className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-purple-500 to-indigo-500 text-white font-sans font-bold text-[13px] py-3 rounded-xl disabled:opacity-40 hover:brightness-110 transition-all">
                  {generating ? <Loader2 size={16} className="animate-spin" /> : <Wand2 size={16} />}
                  {generating ? "Generando..." : "Generar con IA"}
                </button>
              )}

              {/* Preview */}
              {generated && (
                <div className="space-y-4">
                  <div className="bg-black/30 border border-ndfm-gold/15 rounded-xl p-4">
                    <p className="font-sans text-[9px] text-ndfm-gold uppercase tracking-[2px] mb-2">PREVIEW GENERADO</p>
                    <h4 className="font-serif font-bold text-white text-[16px] mb-2">{generated.subject}</h4>
                    <div className="font-sans text-[12px] text-white/60 leading-relaxed" dangerouslySetInnerHTML={{ __html: generated.bodyHtml }} />
                    {generated.verse && (
                      <div className="mt-3 bg-ndfm-gold/5 border-l-2 border-ndfm-gold/30 px-3 py-2 rounded-r-lg">
                        <p className="font-serif text-[12px] text-white/60 italic">"{generated.verse}"</p>
                        <p className="font-sans text-[10px] text-ndfm-gold font-bold mt-1">{generated.verseRef}</p>
                      </div>
                    )}
                  </div>

                  <button onClick={() => { setGenerated(null); }} className="font-sans text-[11px] text-purple-400 hover:underline">
                    ← Regenerar
                  </button>

                  {/* Recipients */}
                  <div>
                    <label className="block font-sans text-[10px] text-white/40 uppercase tracking-wider mb-1.5">Destinatarios (separados por coma)</label>
                    <textarea value={recipients} onChange={e => setRecipients(e.target.value)} rows={2}
                      placeholder="email1@ejemplo.com, email2@ejemplo.com"
                      className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none resize-none placeholder:text-white/25" />
                  </div>

                  <button onClick={handleSend} disabled={sending || !recipients.trim()}
                    className="w-full flex items-center justify-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] py-3.5 rounded-xl disabled:opacity-40 hover:bg-ndfm-gold-light transition-all shadow-gold">
                    {sending ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
                    {sending ? "Enviando..." : "Enviar Email"}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}