import { motion } from "framer-motion";
import { Heart, Users, Bell, Wand2, CheckCircle2, Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";

export default function PrayerRequestCard({ p, i, user, isAdmin, tab, notifyingId, aiGeneratingId, onPray, onAnswered, onNotify, onAiPrayer }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
      className="bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-3xl p-6 md:p-8 flex gap-5 items-start hover:border-[rgba(209,171,92,0.4)] hover:shadow-[0_10px_40px_rgba(0,0,0,0.3)] transition-all group"
    >
      <div className="flex-1">
        <div className="flex flex-wrap items-center gap-3 mb-4">
          <span className="font-sans font-black text-ndfm-dark text-[10px] uppercase tracking-widest bg-ndfm-gold px-3 py-1 rounded-full shadow-md">{p.categoria}</span>
          {p.privacy && p.privacy !== "publica" && <span className="font-sans text-[9px] font-bold px-2 py-0.5 rounded-full bg-white/10 text-white/40 border border-white/10">{p.privacy === "lideres" ? "🔒 Líderes" : "🤫 Privada"}</span>}
          {p.assigned_intercessor && <span className="font-sans text-[9px] font-bold px-2 py-0.5 rounded-full bg-purple-500/15 text-purple-400 border border-purple-500/20">🙏 Intercesor asignado</span>}
          <span className="font-sans font-bold text-[13px] text-white/80 flex items-center gap-2">
            <Users size={14} className="text-white/40" /> {p.anonimo ? "Hermano(a) en Cristo" : p.nombre || "Hermano(a) en Cristo"}
          </span>
          {p.created_date && <span className="font-sans text-[11px] text-white/30 md:ml-auto">{new Date(p.created_date).toLocaleDateString()}</span>}
        </div>
        <p className="font-serif text-white/90 text-[16px] md:text-[18px] leading-relaxed mb-4 italic">"{p.texto}"</p>
      </div>

      <div className="flex flex-col gap-2 shrink-0">
        <button
          onClick={() => onPray(p)}
          aria-label="Estoy orando por esta petición"
          aria-pressed={!!user && p.praying_by?.includes(user.email)}
          className={`flex flex-col items-center justify-center gap-2 w-[72px] h-[72px] rounded-2xl transition-all shadow-lg border ${p.praying_count > 0 ? 'bg-ndfm-gold/10 border-ndfm-gold/40 text-ndfm-gold' : 'bg-black/30 border-white/10 text-white/40 hover:bg-ndfm-gold/10 hover:border-ndfm-gold/40 hover:text-ndfm-gold'}`}
        >
          <Heart size={24} className={p.praying_count > 0 ? "fill-ndfm-gold" : ""} />
          <span className="font-sans text-[13px] font-black">{p.praying_count || 0}</span>
        </button>

        {!isAdmin && user?.id && p.created_by_id === user.id && tab === 'activo' && <button onClick={() => onAnswered(p)} className="min-h-11 text-sm text-calm-sage underline">Respondida</button>}
        {isAdmin && tab === "activo" && (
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