import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { Heart, Flame, HandHeart, Sparkles, ArrowRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { Link } from "react-router-dom";

export default function RealTimePrayerWidget() {
  const { user } = useAuth();
  const [peticiones, setPeticiones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [praying, setPraying] = useState(null);
  const [totalPraying, setTotalPraying] = useState(0);
  const [justPrayed, setJustPrayed] = useState(null);

  useEffect(() => {
    base44.entities.PeticionOracion.filter({ status: "activa", privacy: "publica" }, "-created_date", 20)
      .then(data => {
        setPeticiones(data);
        setTotalPraying(data.reduce((s, p) => s + (p.praying_count || 0), 0));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handlePray = async (p) => {
    if (!user) { toast.error("Inicia sesión para orar"); return; }
    if ((p.praying_by || []).includes(user.email)) { toast.info("Ya estás orando por esta petición"); return; }
    setPraying(p.id);
    const updatedBy = [...(p.praying_by || []), user.email];
    const updated = await base44.entities.PeticionOracion.update(p.id, {
      praying_by: updatedBy,
      praying_count: (p.praying_count || 0) + 1,
    });
    setPeticiones(prev => prev.map(x => x.id === p.id ? updated : x));
    setTotalPraying(prev => prev + 1);
    setJustPrayed(p.id);
    setTimeout(() => setJustPrayed(null), 2000);
    setPraying(null);
    toast.success("🙏 ¡Gracias por orar!");
  };

  const userIsPraying = (p) => user && (p.praying_by || []).includes(user.email);

  if (loading) return null;
  if (peticiones.length === 0) return null;

  return (
    <div className="relative overflow-hidden rounded-[2rem] border border-purple-500/20 shadow-2xl">
      {/* Animated gradient background */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#1C1520] via-[#1A1418] to-[#171411]" />
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-purple-500 via-rose-500 to-ndfm-gold" />
      <div className="absolute -top-20 -right-20 w-60 h-60 bg-purple-500/5 rounded-full blur-3xl" />
      <div className="absolute -bottom-20 -left-20 w-60 h-60 bg-rose-500/5 rounded-full blur-3xl" />

      {/* Header */}
      <div className="relative z-10 px-5 pt-5 pb-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <motion.div
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
            className="w-11 h-11 rounded-xl bg-gradient-to-br from-purple-500/30 to-rose-500/25 flex items-center justify-center relative shadow-lg"
          >
            <HandHeart size={20} className="text-purple-300" />
            <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-green-500 rounded-full border-2 border-[#1C1520]">
              <span className="absolute inset-0 rounded-full bg-green-400 animate-ping opacity-60" />
            </span>
          </motion.div>
          <div>
            <h3 className="font-serif font-bold text-white text-[17px] leading-tight">Oración en Vivo</h3>
            <p className="font-sans text-[10px] text-purple-300/60">Intercesión colectiva en tiempo real</p>
          </div>
        </div>

        {/* Live counter */}
        <motion.div
          animate={{ opacity: [0.7, 1, 0.7] }}
          transition={{ repeat: Infinity, duration: 3 }}
          className="flex items-center gap-2 bg-gradient-to-r from-amber-500/15 to-orange-500/10 border border-amber-500/25 px-4 py-2 rounded-full"
        >
          <Flame size={14} className="text-amber-400" />
          <span className="font-sans text-[13px] font-black text-amber-300">{totalPraying}</span>
          <span className="font-sans text-[9px] text-amber-400/60 font-bold hidden sm:inline">intercesiones</span>
        </motion.div>
      </div>

      {/* Feed */}
      <div className="relative z-10 px-5 pb-4 space-y-3 max-h-[380px] overflow-y-auto">
        {peticiones.slice(0, 6).map((p, i) => {
          const isPraying = userIsPraying(p);
          const count = p.praying_count || 0;
          const displayName = p.anonimo ? "Anónimo" : (p.nombre || "Hermano/a");
          const isJustPrayed = justPrayed === p.id;

          return (
            <motion.div
              key={p.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.06 }}
              className={`relative rounded-2xl p-4 transition-all duration-500 ${
                isJustPrayed
                  ? "bg-purple-500/10 border border-purple-500/30 shadow-[0_0_20px_rgba(168,85,247,0.1)]"
                  : "bg-white/[0.03] border border-white/[0.06] hover:bg-white/[0.06] hover:border-white/[0.12]"
              }`}
            >
              {/* Glow on pray */}
              <AnimatePresence>
                {isJustPrayed && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute top-2 right-2 z-20"
                  >
                    <Sparkles size={16} className="text-ndfm-gold animate-pulse" />
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-purple-500/30 to-rose-500/20 flex items-center justify-center shrink-0 mt-0.5 shadow-md">
                  <span className="text-[14px]">🙏</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <span className="font-sans text-[11px] font-bold text-white">{displayName}</span>
                    {p.categoria && (
                      <span className="font-sans text-[8px] font-bold text-purple-300 bg-purple-500/15 px-2 py-0.5 rounded-full uppercase tracking-wider border border-purple-500/20">
                        {p.categoria}
                      </span>
                    )}
                  </div>
                  <p className="font-serif text-[13px] text-white/65 leading-relaxed line-clamp-2">{p.texto}</p>

                  <div className="flex items-center justify-between mt-3">
                    {/* Prayer count with avatars */}
                    <div className="flex items-center gap-2">
                      {count > 0 && (
                        <div className="flex items-center -space-x-1.5">
                          {(p.praying_by || []).slice(0, 4).map((email, idx) => (
                            <div key={idx} className="w-5 h-5 rounded-full bg-gradient-to-br from-ndfm-gold/40 to-purple-500/30 flex items-center justify-center border-2 border-[#1C1520] shadow-sm">
                              <span className="text-[7px] font-bold text-white">{email[0]?.toUpperCase()}</span>
                            </div>
                          ))}
                          {count > 4 && <span className="font-sans text-[8px] text-white/35 ml-2">+{count - 4}</span>}
                        </div>
                      )}
                      <div className="flex items-center gap-1">
                        <Flame size={11} className="text-amber-400" />
                        <span className="font-sans text-[10px] font-bold text-amber-300">{count}</span>
                      </div>
                    </div>

                    {/* Pray button */}
                    <motion.button
                      whileTap={{ scale: 0.88 }}
                      whileHover={{ scale: 1.05 }}
                      onClick={() => handlePray(p)}
                      disabled={praying === p.id || isPraying}
                      className={`flex items-center gap-1.5 px-4 py-2 rounded-full font-sans text-[10px] font-bold transition-all duration-300 shadow-md ${
                        isPraying
                          ? "bg-gradient-to-r from-purple-500/25 to-rose-500/20 border border-purple-400/40 text-purple-200"
                          : "bg-gradient-to-r from-white/[0.06] to-white/[0.03] border border-white/10 text-white/60 hover:from-purple-500/25 hover:to-rose-500/20 hover:border-purple-400/40 hover:text-purple-200 hover:shadow-[0_0_12px_rgba(168,85,247,0.2)]"
                      }`}
                    >
                      {isPraying ? (
                        <><Heart size={11} className="fill-purple-300 text-purple-300" /> Orando</>
                      ) : praying === p.id ? (
                        <div className="w-3 h-3 border-2 border-purple-400 border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <><Heart size={11} /> Orar</>
                      )}
                    </motion.button>
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* CTA Footer */}
      <div className="relative z-10 px-5 pb-5">
        <Link
          to="/oracion"
          className="flex items-center justify-center gap-2 w-full py-3.5 rounded-2xl bg-gradient-to-r from-purple-500/15 to-rose-500/10 border border-purple-500/25 font-sans text-[12px] font-bold text-purple-200 hover:from-purple-500/25 hover:to-rose-500/20 hover:border-purple-400/40 hover:shadow-[0_4px_20px_rgba(168,85,247,0.15)] transition-all group"
        >
          <HandHeart size={14} /> Ver Muro de Oración Completo
          <ArrowRight size={13} className="group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>
    </div>
  );
}