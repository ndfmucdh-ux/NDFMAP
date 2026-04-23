import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { motion, AnimatePresence } from "framer-motion";
import { Heart, Send, Shield, Eye, EyeOff } from "lucide-react";

export default function MinistryPrayerWall({ ministryId, accentText, accentBg, accentBorder, accentGlow }) {
  const { user } = useAuth();
  const [petitions, setPetitions] = useState([]);
  const [text, setText] = useState("");
  const [anonymous, setAnonymous] = useState(false);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    base44.entities.PeticionOracion.filter({ categoria: ministryId }, "-created_date", 20)
      .then(setPetitions)
      .catch(() => {
        // Fallback: get general petitions
        base44.entities.PeticionOracion.list("-created_date", 10).then(setPetitions).catch(() => {});
      });
  }, [ministryId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim() || !user) return;
    setSending(true);
    const petition = await base44.entities.PeticionOracion.create({
      nombre: anonymous ? "Anónimo" : (user.full_name || "Miembro"),
      categoria: ministryId,
      texto: text,
      anonimo: anonymous,
      privacy: "publica",
      status: "activa",
      praying_count: 0,
      praying_by: [],
    });
    setPetitions(prev => [petition, ...prev]);
    setText("");
    setSending(false);
  };

  const handlePray = async (petition) => {
    if (!user) return;
    const alreadyPraying = petition.praying_by?.includes(user.email);
    const newPrayingBy = alreadyPraying
      ? petition.praying_by.filter(e => e !== user.email)
      : [...(petition.praying_by || []), user.email];
    const updated = await base44.entities.PeticionOracion.update(petition.id, {
      praying_by: newPrayingBy,
      praying_count: newPrayingBy.length,
    });
    setPetitions(prev => prev.map(p => p.id === petition.id ? { ...p, ...updated } : p));
  };

  return (
    <section className="py-16 px-6 lg:px-20">
      <div className="max-w-[800px] mx-auto">
        <div className="text-center mb-8">
          <span className="font-sans text-[9px] font-black tracking-[5px] text-white/30 uppercase">MURO DE ORACIÓN</span>
          <h2 className="font-serif font-black text-white text-[28px] mt-2">Oremos Juntos</h2>
          <div className="w-12 h-[2px] mx-auto mt-3" style={{ background: accentGlow }} />
        </div>

        {/* Submit form */}
        {user && (
          <form onSubmit={handleSubmit} className={`bg-ndfm-surface border ${accentBorder} rounded-2xl p-5 mb-6`}>
            <textarea
              value={text}
              onChange={e => setText(e.target.value)}
              placeholder="Comparte tu petición de oración..."
              rows={3}
              className="w-full bg-transparent border-none text-white font-sans text-[14px] resize-none focus:outline-none placeholder:text-white/25"
            />
            <div className="flex items-center justify-between mt-3">
              <button type="button" onClick={() => setAnonymous(!anonymous)} className="flex items-center gap-2 font-sans text-[11px] text-white/40 hover:text-white/60">
                {anonymous ? <EyeOff size={14} /> : <Eye size={14} />}
                {anonymous ? "Anónimo" : "Con tu nombre"}
              </button>
              <button type="submit" disabled={!text.trim() || sending} className={`flex items-center gap-2 ${accentBg} border ${accentBorder} ${accentText} font-sans font-bold text-[12px] px-5 py-2.5 rounded-xl disabled:opacity-40`}>
                <Send size={13} /> Enviar Petición
              </button>
            </div>
          </form>
        )}

        {/* Petitions list */}
        <div className="space-y-3">
          <AnimatePresence>
            {petitions.map(p => (
              <motion.div
                key={p.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className={`bg-ndfm-surface/50 border border-white/5 rounded-xl p-4`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="font-sans text-[10px] font-bold text-white/30 mb-1">
                      {p.anonimo ? "🙏 Anónimo" : p.nombre}
                    </p>
                    <p className="font-serif text-white/70 text-[14px] leading-relaxed">{p.texto}</p>
                  </div>
                  <button
                    onClick={() => handlePray(p)}
                    className={`shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-xl text-[11px] font-bold transition-all ${
                      p.praying_by?.includes(user?.email)
                        ? `${accentBg} ${accentText} border ${accentBorder}`
                        : "bg-white/5 text-white/40 border border-white/10 hover:bg-white/10"
                    }`}
                  >
                    <Heart size={13} className={p.praying_by?.includes(user?.email) ? "fill-current" : ""} />
                    {p.praying_count || 0}
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          {petitions.length === 0 && (
            <p className="text-center font-sans text-white/25 text-[13px] py-8">Sé el primero en compartir una petición de oración.</p>
          )}
        </div>
      </div>
    </section>
  );
}