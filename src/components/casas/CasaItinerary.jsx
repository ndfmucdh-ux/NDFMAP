import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Calendar, Clock, MapPin, BookOpen, Users } from "lucide-react";

export default function CasaItinerary({ casa }) {
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    base44.entities.CasaClase.filter({ casa_id: casa.id, status: "programada" }, "date", 20).then(data => {
      setClasses(data);
      setLoading(false);
    });
  }, [casa.id]);

  return (
    <div>
      {/* Casa Info */}
      <div className="bg-ndfm-surface border border-ndfm-gold/20 rounded-2xl p-6 mb-6">
        <h2 className="font-serif font-bold text-white text-[24px] mb-2">{casa.name}</h2>
        <p className="font-sans text-ndfm-gold text-[13px] font-semibold mb-3">Líder: {casa.leader}</p>
        {casa.description && <p className="font-sans text-white/50 text-[13px] mb-4">{casa.description}</p>}
        <div className="flex flex-wrap gap-x-5 gap-y-2 text-white/50 font-sans text-[12px]">
          <span className="flex items-center gap-1.5"><Calendar size={12} className="text-ndfm-gold" /> {casa.day}</span>
          <span className="flex items-center gap-1.5"><Clock size={12} className="text-ndfm-gold" /> {casa.time}</span>
          <span className="flex items-center gap-1.5"><MapPin size={12} className="text-ndfm-gold" /> {casa.zone || "Michigan"}</span>
          <span className="flex items-center gap-1.5"><Users size={12} className="text-ndfm-gold" /> {casa.members_count || 0} miembros</span>
        </div>
      </div>

      {/* Upcoming Classes */}
      <h3 className="font-serif font-bold text-white text-[18px] mb-4 flex items-center gap-2"><BookOpen size={16} className="text-ndfm-gold" /> Próximas Clases</h3>
      {loading ? (
        <div className="flex justify-center p-8"><div className="w-6 h-6 border-2 border-ndfm-gold border-t-transparent rounded-full animate-spin" /></div>
      ) : classes.length === 0 ? (
        <p className="text-white/40 font-sans text-[13px]">No hay clases programadas actualmente.</p>
      ) : (
        <div className="space-y-3">
          {classes.map(c => (
            <div key={c.id} className="bg-ndfm-surface border border-white/10 rounded-xl p-4">
              <h4 className="font-serif font-bold text-white text-[15px] mb-1">{c.title}</h4>
              <p className="font-sans text-[11px] text-ndfm-gold flex items-center gap-1"><Calendar size={10} /> {c.date} a las {c.time}</p>
              {c.topic && <p className="font-sans text-[11px] text-white/40 mt-1">📖 {c.topic}</p>}
              {c.description && <p className="font-sans text-[11px] text-white/30 mt-1">{c.description}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}