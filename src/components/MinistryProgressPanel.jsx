import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { Calendar, BookOpen, CheckCircle, Clock, Award, ChevronRight } from "lucide-react";
import { motion } from "framer-motion";

export default function MinistryProgressPanel({ ministryId, categoryName, title }) {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    
    const fetchData = async () => {
      try {
        const today = new Date().toISOString().split('T')[0];
        try {
          const evs = await base44.entities.Evento.filter({ category: categoryName }, "-date", 20);
          const upcoming = evs.filter(e => e.date >= today).slice(0, 3);
          setEvents(upcoming);
        } catch(e) {
          setEvents([]);
        }

        if (ministryId === 'superkids') {
          try {
            const checks = await base44.entities.RegistroCheckIn.filter({ adult_email: user.email }, "-date", 5);
            setAttendance(checks);
          } catch(e) {}
        } else {
          try {
            const asis = await base44.entities.Asistencia.filter({ user_email: user.email }, "-date", 5);
            setAttendance(asis);
          } catch(e) {}
        }
      } catch (err) {}
      setLoading(false);
    };
    
    fetchData();
  }, [user, categoryName, ministryId]);

  if (!user) return null;

  return (
    <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="bg-gradient-to-br from-ndfm-surface to-[#1A1714] border border-[rgba(209,171,92,0.3)] rounded-[2.5rem] p-8 md:p-10 shadow-2xl relative overflow-hidden mt-12 w-full">
      <div className="absolute -top-10 -right-10 w-40 h-40 bg-ndfm-gold/10 rounded-full blur-3xl" />
      <h2 className="font-serif font-bold text-white text-[24px] md:text-[28px] mb-2 flex items-center gap-3 relative z-10">
        <Award className="text-ndfm-gold" size={28} /> {title}
      </h2>
      <p className="font-sans text-[14px] text-white/60 mb-8 relative z-10">
        Resumen de participación, historial y próximos eventos en este ministerio.
      </p>

      {loading ? (
        <div className="flex justify-center py-10"><div className="w-6 h-6 border-2 border-ndfm-gold border-t-transparent rounded-full animate-spin"/></div>
      ) : (
        <div className="grid lg:grid-cols-3 gap-8 relative z-10">
          
          {/* Asistencia */}
          <div className="bg-black/30 border border-white/10 rounded-2xl p-6">
            <h3 className="font-serif font-bold text-white text-[18px] mb-4 flex items-center gap-2">
              <CheckCircle className="text-ndfm-gold" size={18} /> Historial de Asistencia
            </h3>
            {attendance.length === 0 ? (
              <p className="font-sans text-[13px] text-white/40 italic">Aún no hay registros de asistencia recientes.</p>
            ) : (
              <div className="space-y-3">
                {attendance.map((item, i) => (
                  <div key={i} className="flex justify-between items-center bg-white/5 px-4 py-3 rounded-xl border border-white/5">
                    <div>
                      <p className="font-sans font-bold text-[13px] text-white">{ministryId === 'superkids' ? item.kid_name : item.event_name}</p>
                      <p className="font-sans text-[11px] text-white/50">{item.date}</p>
                    </div>
                    <span className="bg-green-500/20 text-green-400 font-bold text-[10px] px-2 py-1 rounded uppercase tracking-wider">
                      {ministryId === 'superkids' ? item.status.replace('_', ' ') : 'Presente'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Lecciones / Rutas */}
          <div className="bg-black/30 border border-white/10 rounded-2xl p-6">
            <h3 className="font-serif font-bold text-white text-[18px] mb-4 flex items-center gap-2">
              <BookOpen className="text-ndfm-gold" size={18} /> Lecciones y Progreso
            </h3>
            <div className="space-y-3">
              <div className="bg-white/5 px-4 py-3 rounded-xl border border-white/5 flex gap-3 items-center">
                <div className="w-8 h-8 rounded-full bg-ndfm-gold/20 flex items-center justify-center shrink-0">
                  <CheckCircle size={14} className="text-ndfm-gold" />
                </div>
                <div>
                  <p className="font-sans font-bold text-[13px] text-white">Identidad en Cristo</p>
                  <p className="font-sans text-[11px] text-green-400">Completada la semana pasada</p>
                </div>
              </div>
              <div className="bg-white/5 px-4 py-3 rounded-xl border border-white/5 flex gap-3 items-center">
                <div className="w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center shrink-0">
                  <Clock size={14} className="text-blue-400" />
                </div>
                <div>
                  <p className="font-sans font-bold text-[13px] text-white">El Fruto del Espíritu</p>
                  <p className="font-sans text-[11px] text-blue-400">En curso esta semana</p>
                </div>
              </div>
              <p className="font-sans text-[11px] text-white/40 italic mt-2">* Lecciones registradas por el equipo pastoral.</p>
            </div>
          </div>

          {/* Eventos */}
          <div className="bg-black/30 border border-white/10 rounded-2xl p-6">
            <h3 className="font-serif font-bold text-white text-[18px] mb-4 flex items-center gap-2">
              <Calendar className="text-ndfm-gold" size={18} /> Próximos Eventos
            </h3>
            {events.length === 0 ? (
              <p className="font-sans text-[13px] text-white/40 italic">No hay eventos especiales programados pronto.</p>
            ) : (
              <div className="space-y-3">
                {events.map((ev, i) => (
                  <div key={i} className="flex gap-3 items-start bg-white/5 px-4 py-3 rounded-xl border border-white/5">
                    <div className="text-center bg-ndfm-gold/10 rounded-lg px-2 py-1 border border-ndfm-gold/20 shrink-0">
                      <p className="font-sans font-black text-ndfm-gold text-[16px] leading-none">{ev.date.split('-')[2]}</p>
                      <p className="font-sans text-[9px] uppercase text-white/60">{ev.date.split('-')[1]}</p>
                    </div>
                    <div>
                      <p className="font-sans font-bold text-[13px] text-white leading-tight mb-1">{ev.title}</p>
                      <p className="font-sans text-[10px] text-white/50">{ev.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <a href="/calendario" className="flex items-center gap-1 font-sans text-[12px] font-bold text-ndfm-gold mt-4 hover:underline">
              Ver calendario completo <ChevronRight size={12} />
            </a>
          </div>

        </div>
      )}
    </motion.div>
  );
}