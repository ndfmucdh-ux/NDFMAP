import { motion } from "framer-motion";
import { Heart, Users, Bell, Wand2, CheckCircle2, Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import useLongPressReveal from "@/hooks/useLongPressReveal";

export default function PrayerRequestCard({ p, i, user, isAdmin, tab, notifyingId, aiGeneratingId, onPray, onAnswered, onNotify, onAiPrayer }) {
  // Admin tools stay hidden until a long-press on the card.
  const tools = useLongPressReveal(Boolean(isAdmin && tab === "activo"));
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
      {...tools.bind}
      className="gold-glow flex items-start gap-3 rounded-2xl border border-[#D9B972]/30 bg-calm-paper p-4"
    >
      <div className="flex-1">
        <div className="flex flex-wrap items-center gap-2 mb-2">
          <span className="whitespace-nowrap font-body font-semibold text-[#1c1a18] text-[10px] uppercase tracking-widest bg-[#D9B972] px-2.5 py-0.5 rounded-full">{p.categoria}</span>
          {p.privacy && p.privacy !== "publica" && <span className="font-sans text-[9px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap bg-calm-sand text-calm-muted border border-calm-line">{p.privacy === "lideres" ? "🔒 Líderes" : "🤫 Privada"}</span>}
          {p.assigned_intercessor && <span className="font-sans text-[9px] font-bold px-2 py-0.5 rounded-full bg-purple-500/15 text-purple-400 border border-purple-500/20">🙏 Intercesor asignado</span>}
          <span className="font-body font-semibold text-[13px] text-calm-ink flex items-center gap-2">
            <Users size={14} className="text-calm-sage" /> {p.anonimo ? "Hermano(a) en Cristo" : p.nombre || "Hermano(a) en Cristo"}
          </span>
          {p.created_date && <span className="font-body text-[12px] text-calm-muted md:ml-auto">{new Date(p.created_date).toLocaleDateString()}</span>}
        </div>
        <p className="font-display text-calm-ink text-[17px] md:text-[19px] leading-snug">"{p.texto}"</p>
      </div>

      <div className="flex flex-col gap-2 shrink-0">
        <button
          onClick={() => onPray(p)}
          aria-label="Estoy orando por esta petición"
          aria-pressed={!!user && p.praying_by?.includes(user.email)}
          className={`flex flex-col items-center justify-center gap-1 w-14 h-14 rounded-xl transition-all shadow-lg border ${p.praying_count > 0 ? 'bg-calm-sage/15 border-calm-sage text-calm-sage' : 'bg-calm-sand border-calm-line text-calm-muted hover:bg-ndfm-gold/10 hover:border-ndfm-gold/40 hover:text-ndfm-gold'}`}
        >
          <Heart size={24} className={p.praying_count > 0 ? "fill-calm-sage" : ""} />
          <span className="font-sans text-[13px] font-black">{p.praying_count || 0}</span>
        </button>

        {!isAdmin && user?.id && p.created_by_id === user.id && tab === 'activo' && <button onClick={() => onAnswered(p)} className="min-h-11 text-sm text-calm-sage underline">Respondida</button>}
        {isAdmin && tools.show && tab === "activo" && (
          <>
            <button
              onClick={() => onNotify(p)}
              disabled={notifyingId === p.id}
              className="flex items-center justify-center gap-1 w-[72px] py-2 rounded-xl bg-ndfm-gold/20 text-ndfm-gold border border-ndfm-gold/30 hover:bg-ndfm-gold hover:text-ndfm-dark transition-colors font-sans text-[9px] uppercase font-bold text-center leading-tight disabled:opacity-50"
              title="Enviar Notificación Privada"
            >
              {notifyingId === p.id ? "..." : <><Bell size={12}/> Notificar</>}
            </button>
            <button
              onClick={() => onAiPrayer(p)}
              disabled={aiGeneratingId === p.id}
              className="flex items-center justify-center gap-1 w-[72px] py-2 rounded-xl bg-purple-500/20 text-purple-400 border border-purple-500/30 hover:bg-purple-500 hover:text-white transition-colors font-sans text-[9px] uppercase font-bold text-center leading-tight"
              title="Generar Reflexión con IA"
            >
              {aiGeneratingId === p.id ? <Loader2 size={12} className="animate-spin"/> : <><Wand2 size={12}/> IA</>}
            </button>
            <button
              onClick={() => onAnswered(p)}
              className="flex items-center justify-center gap-1 w-[72px] py-2 rounded-xl bg-green-500/20 text-green-400 border border-green-500/30 hover:bg-green-500 hover:text-white transition-colors font-sans text-[9px] uppercase font-bold text-center leading-tight"
              title="Marcar como Respondida"
            >
              <CheckCircle2 size={12}/> Milagro
            </button>
            <input
              placeholder="Intercesor"
              className="w-[72px] px-1.5 py-1.5 rounded-xl bg-black/30 border border-white/10 text-white font-sans text-[8px] outline-none focus:border-ndfm-gold text-center"
              defaultValue={p.assigned_intercessor || ""}
              onBlur={async (e) => {
                if (e.target.value !== (p.assigned_intercessor || "")) {
                  await base44.entities.PeticionOracion.update(p.id, { assigned_intercessor: e.target.value });
                  if (e.target.value) {
                    await base44.entities.Notificacion.create({ title: "Te han asignado una petición de oración", message: `El equipo pastoral te asignó interceder por: "${p.texto.substring(0,60)}..."`, type: "sistema", date: new Date().toISOString(), user_email: e.target.value });
                  }
                }
              }}
            />
          </>
        )}
      </div>
    </motion.div>
  );
}