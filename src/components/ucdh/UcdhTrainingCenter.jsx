import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { GraduationCap, BookOpen, Award, ChevronRight, Download, CheckCircle2, Lock, BarChart3, Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { toast } from "sonner";

const TRACKS = [
  { id: "liderazgo", title: "Liderazgo Apostólico", mentor: "Ap. Danny Soria", icon: "👑", color: "from-amber-500/20 to-yellow-500/10 border-amber-400/25", modules: 12 },
  { id: "identidad", title: "Identidad y Carácter", mentor: "Ap. Damaris Soria", icon: "🛡️", color: "from-rose-500/20 to-pink-500/10 border-rose-400/25", modules: 10 },
  { id: "paternidad", title: "Diseño de Paternidad", mentor: "Formación Integral", icon: "🏠", color: "from-sky-500/20 to-blue-500/10 border-sky-400/25", modules: 8 },
  { id: "espiritu", title: "Escuela del Espíritu", mentor: "Vida Sobrenatural", icon: "🔥", color: "from-violet-500/20 to-purple-500/10 border-violet-400/25", modules: 10 },
];

export default function UcdhTrainingCenter() {
  const { user } = useAuth();
  const [progress, setProgress] = useState({});
  const [selectedTrack, setSelectedTrack] = useState(null);
  const [downloading, setDownloading] = useState(null);

  useEffect(() => {
    if (user) {
      base44.entities.RutaProgreso.filter({ user_email: user.email }, "-created_date", 50)
        .then(res => {
          const map = {};
          res.forEach(r => {
            if (!map[r.ruta_id]) map[r.ruta_id] = { completed: 0, total: 0 };
            map[r.ruta_id].total++;
            if (r.completed) map[r.ruta_id].completed++;
          });
          setProgress(map);
        }).catch(() => {});
    }
  }, [user]);

  const getTrackProgress = (trackId) => {
    const p = progress[trackId];
    if (!p || p.total === 0) return 0;
    return Math.round((p.completed / p.total) * 100);
  };

  return (
    <section className="py-20 px-4 md:px-6">
      <div className="max-w-[1100px] mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-14">
          <span className="inline-block font-sans text-[10px] font-black tracking-[4px] text-ndfm-gold uppercase mb-3">KINGDOM UNIVERSITY</span>
          <h2 className="font-serif font-black text-white text-[28px] md:text-[40px] leading-tight">Centro de Capacitación</h2>
          <p className="font-sans text-white/40 text-[14px] mt-3 max-w-[600px] mx-auto leading-relaxed">
            Visualiza tu progreso, accede a materiales exclusivos y descarga tus certificados de formación.
          </p>
          <div className="w-12 h-1 bg-ndfm-gold mx-auto mt-5 rounded-full" />
        </motion.div>

        {/* Overall Progress */}
        {user && (
          <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="mb-10">
            <div className="bg-ndfm-surface border border-white/8 rounded-2xl p-6 flex flex-col sm:flex-row items-center gap-6">
              <div className="w-20 h-20 rounded-full bg-ndfm-gold/10 border-2 border-ndfm-gold/40 flex items-center justify-center shrink-0">
                <BarChart3 size={32} className="text-ndfm-gold" />
              </div>
              <div className="flex-1 text-center sm:text-left">
                <h3 className="font-serif font-bold text-white text-[18px] mb-1">Tu Progreso General</h3>
                <p className="font-sans text-white/50 text-[13px] mb-3">Sigue avanzando en tus rutas de formación apostólica</p>
                <div className="w-full bg-white/10 rounded-full h-3 overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-ndfm-gold to-amber-500 rounded-full transition-all duration-700" style={{ width: `${Math.max(5, Object.keys(progress).length > 0 ? Object.values(progress).reduce((a, p) => a + (p.total > 0 ? (p.completed / p.total) * 100 : 0), 0) / Math.max(1, Object.keys(progress).length) : 0)}%` }} />
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Track Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {TRACKS.map((track, i) => {
            const pct = getTrackProgress(track.id);
            return (
              <motion.div
                key={track.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.5 }}
                onClick={() => setSelectedTrack(selectedTrack === track.id ? null : track.id)}
                className={`bg-gradient-to-br ${track.color} border rounded-2xl p-6 cursor-pointer group transition-all duration-300 hover:shadow-[0_8px_30px_rgba(209,171,92,0.12)] ${selectedTrack === track.id ? 'ring-1 ring-ndfm-gold/40' : ''}`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <span className="text-[28px]">{track.icon}</span>
                    <div>
                      <h4 className="font-serif font-bold text-white text-[16px] group-hover:text-ndfm-gold transition-colors">{track.title}</h4>
                      <p className="font-sans text-white/40 text-[11px] font-semibold">{track.mentor}</p>
                    </div>
                  </div>
                  <span className="font-sans text-[11px] text-white/40 font-bold">{track.modules} módulos</span>
                </div>

                {/* Progress bar */}
                <div className="w-full bg-black/20 rounded-full h-2 mb-2 overflow-hidden">
                  <div className="h-full bg-ndfm-gold rounded-full transition-all duration-500" style={{ width: `${Math.max(2, pct)}%` }} />
                </div>
                <div className="flex justify-between items-center">
                  <span className="font-sans text-[11px] text-white/50">{pct}% completado</span>
                  {pct >= 100 ? (
                    <span className="flex items-center gap-1 font-sans text-[11px] text-green-400 font-bold"><CheckCircle2 size={12} /> Completado</span>
                  ) : (
                    <span className="flex items-center gap-1 font-sans text-[11px] text-ndfm-gold font-bold">Continuar <ChevronRight size={12} /></span>
                  )}
                </div>

                {/* Expanded details */}
                {selectedTrack === track.id && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="mt-4 pt-4 border-t border-white/10 space-y-3">
                    <a href="/rutas" className="flex items-center gap-3 bg-white/5 border border-white/8 rounded-xl p-3 hover:bg-white/10 transition-colors">
                      <BookOpen size={16} className="text-ndfm-gold shrink-0" />
                      <div className="flex-1">
                        <p className="font-sans text-[12px] text-white font-bold">Materiales de Estudio</p>
                        <p className="font-sans text-[10px] text-white/40">Accede al contenido exclusivo Awaken</p>
                      </div>
                      <ChevronRight size={14} className="text-white/30" />
                    </a>
                    <a href="/biblioteca" className="flex items-center gap-3 bg-white/5 border border-white/8 rounded-xl p-3 hover:bg-white/10 transition-colors">
                      <GraduationCap size={16} className="text-ndfm-gold shrink-0" />
                      <div className="flex-1">
                        <p className="font-sans text-[12px] text-white font-bold">Biblioteca Multimedia</p>
                        <p className="font-sans text-[10px] text-white/40">Videos, audios y documentos</p>
                      </div>
                      <ChevronRight size={14} className="text-white/30" />
                    </a>
                    {pct >= 100 ? (
                      <button
                        onClick={async (e) => {
                          e.stopPropagation();
                          setDownloading(track.id);
                          const res = await base44.functions.invoke("generateCertificate", {
                            trackId: track.id,
                            trackTitle: track.title,
                            mentorName: track.mentor,
                          });
                          if (res.data) {
                            const blob = new Blob([res.data], { type: "application/pdf" });
                            const url = URL.createObjectURL(blob);
                            const a = document.createElement("a");
                            a.href = url;
                            a.download = `Certificado_${track.title.replace(/\s+/g, "_")}.pdf`;
                            a.click();
                            URL.revokeObjectURL(url);
                            toast.success("¡Certificado descargado!");
                          }
                          setDownloading(null);
                        }}
                        className="flex items-center gap-3 w-full bg-ndfm-gold/10 border border-ndfm-gold/40 rounded-xl p-3 hover:bg-ndfm-gold/20 transition-colors"
                      >
                        {downloading === track.id ? <Loader2 size={16} className="text-ndfm-gold animate-spin shrink-0" /> : <Download size={16} className="text-ndfm-gold shrink-0" />}
                        <div className="flex-1 text-left">
                          <p className="font-sans text-[12px] text-ndfm-gold font-bold">{downloading === track.id ? "Generando..." : "Descargar Certificado"}</p>
                          <p className="font-sans text-[10px] text-ndfm-gold/65">Certificado de {track.title}</p>
                        </div>
                        <Award size={14} className="text-ndfm-gold" />
                      </button>
                    ) : (
                      <div className="flex items-center gap-3 bg-white/3 border border-white/5 rounded-xl p-3 opacity-50">
                        <Lock size={16} className="text-white/30 shrink-0" />
                        <p className="font-sans text-[11px] text-white/30">Completa el curso para descargar tu certificado</p>
                      </div>
                    )}
                  </motion.div>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}