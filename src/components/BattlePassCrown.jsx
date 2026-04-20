import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Trophy, Flame } from "lucide-react";
import { useNavigate } from "react-router-dom";

const MINISTRY_MAP = {
  superkids: "SuperKids",
  youthverse: "YouthVerse",
  "hijas del rey": "Hijas del Rey",
  "hijos del rey": "Hijos del Rey",
  matrimonios: "Matrimonios",
  "casas de vida": "Casas de Vida",
  guarderia: "Guardería",
  voluntarios: "Voluntarios",
  adoracion: "Adoración",
  mentoria: "Mentoría",
  discipulado: "Discipulado",
};

export default function BattlePassCrown() {
  const navigate = useNavigate();
  const [winner, setWinner] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const compute = async () => {
      const attendance = await base44.entities.Asistencia.list("-date", 500).catch(() => []);
      const now = new Date();
      const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      const recent = attendance.filter(a => a.status === "presente" && new Date(a.date) >= sevenDaysAgo);

      const scores = {};
      recent.forEach(a => {
        const name = (a.event_name || "").toLowerCase();
        Object.entries(MINISTRY_MAP).forEach(([key, label]) => {
          if (name.includes(key)) {
            scores[label] = (scores[label] || 0) + 1;
          }
        });
      });

      if (Object.keys(scores).length === 0) {
        // Demo fallback
        setWinner({ name: "Adoración", score: 42 });
      } else {
        const top = Object.entries(scores).sort((a, b) => b[1] - a[1])[0];
        setWinner({ name: top[0], score: top[1] });
      }
      setLoading(false);
    };
    compute();
  }, []);

  if (loading || !winner) return null;

  return (
    <section className="py-3 lg:py-6 px-4 lg:px-20 max-w-[1200px] mx-auto">
      <div
        onClick={() => { navigate("/leaders-hub"); window.scrollTo(0, 0); }}
        className="relative bg-ndfm-surface border border-ndfm-gold/25 rounded-2xl lg:rounded-3xl overflow-hidden cursor-pointer group hover:border-ndfm-gold/50 transition-all"
      >
        {/* Glow effect */}
        <div className="absolute inset-0 bg-gradient-to-r from-ndfm-gold/5 via-transparent to-ndfm-gold/5 opacity-0 group-hover:opacity-100 transition-opacity" />
        
        <div className="relative z-10 p-5 md:p-6 flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-ndfm-gold/30 to-amber-600/20 flex items-center justify-center shrink-0 shadow-lg">
            <Trophy size={28} className="text-ndfm-gold" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-0.5">
              <span className="font-sans text-[9px] font-bold text-ndfm-gold bg-ndfm-gold/10 px-2.5 py-0.5 rounded-full uppercase tracking-wider">Ministerio del Mes</span>
              <Flame size={12} className="text-orange-400 animate-pulse" />
            </div>
            <h3 className="font-serif font-bold text-white text-[20px] md:text-[24px] leading-tight group-hover:text-ndfm-gold transition-colors">
              {winner.name}
            </h3>
            <p className="font-sans text-[11px] text-white/40 mt-0.5">
              {winner.score} puntos esta semana · Corona activa
            </p>
          </div>
          <div className="text-4xl shrink-0 hidden sm:block" style={{ textShadow: "0 0 20px rgba(209,171,92,0.5)" }}>👑</div>
        </div>
      </div>
    </section>
  );
}