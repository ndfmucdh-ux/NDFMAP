import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { Send, BookOpen, Check, X, Clock, ChevronRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

const TYPE_META = {
  devocional: { label: "Devocional", color: "text-emerald-400", bg: "bg-emerald-500/15", href: "/devocionales" },
  plan_lectura: { label: "Plan de Lectura", color: "text-sky-400", bg: "bg-sky-500/15", href: "/planes-lectura" },
  ruta: { label: "Ruta de Aprendizaje", color: "text-purple-400", bg: "bg-purple-500/15", href: "/rutas" },
  clase: { label: "Clase", color: "text-amber-400", bg: "bg-amber-500/15", href: "/clases-discipulado" },
  reto: { label: "Reto Espiritual", color: "text-rose-400", bg: "bg-rose-500/15", href: "/retos" },
  discusion: { label: "Discusión Abierta", color: "text-ndfm-gold", bg: "bg-ndfm-gold/15", href: "/chat" },
};

export default function StudyInvitePanel() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [invites, setInvites] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    base44.entities.StudyInvite.filter({ to_email: user.email, status: "pendiente" }, "-created_date", 10)
      .then(setInvites)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user]);

  const handleResponse = async (id, status) => {
    const prev = invites;
    setInvites(p => p.filter(i => i.id !== id));
    try {
      await base44.entities.StudyInvite.update(id, { status });
    } catch (e) {
      console.error(e);
      setInvites(prev); // revert
      toast.error("No se pudo responder la invitación.");
    }
  };

  if (loading || invites.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gradient-to-r from-[#1A1D28] to-[#1E1B17] border border-indigo-500/15 rounded-[1.5rem] p-5 overflow-hidden"
    >
      <div className="flex items-center gap-2 mb-4">
        <div className="w-8 h-8 rounded-full bg-indigo-500/20 flex items-center justify-center">
          <Send size={14} className="text-indigo-400" />
        </div>
        <div>
          <h3 className="font-sans font-bold text-white text-[14px]">Invitaciones de Estudio</h3>
          <p className="font-sans text-[10px] text-white/40">{invites.length} pendiente{invites.length > 1 ? "s" : ""}</p>
        </div>
      </div>

      <div className="space-y-2.5">
        <AnimatePresence>
          {invites.map(inv => {
            const meta = TYPE_META[inv.type] || TYPE_META.discusion;
            return (
              <motion.div
                key={inv.id}
                layout
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20, height: 0 }}
                className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-3.5"
              >
                <div className="flex items-start gap-3">
                  <div className={`w-9 h-9 rounded-lg ${meta.bg} flex items-center justify-center shrink-0`}>
                    <BookOpen size={14} className={meta.color} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-sans font-bold text-[12px] text-white truncate">{inv.resource_title || meta.label}</p>
                    <p className="font-sans text-[10px] text-white/40 mt-0.5">
                      De: <span className="text-white/60">{inv.from_name || inv.from_email}</span>
                    </p>
                    {inv.message && <p className="font-sans text-[10px] text-white/30 mt-1 italic line-clamp-2">"{inv.message}"</p>}
                  </div>
                  <div className="flex gap-1.5 shrink-0">
                    <button onClick={() => { handleResponse(inv.id, "aceptada"); navigate(meta.href); }} className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center hover:bg-emerald-500/30 transition-colors">
                      <Check size={14} className="text-emerald-400" />
                    </button>
                    <button onClick={() => handleResponse(inv.id, "rechazada")} className="w-8 h-8 rounded-lg bg-white/[0.06] flex items-center justify-center hover:bg-red-500/20 transition-colors">
                      <X size={14} className="text-white/40" />
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}