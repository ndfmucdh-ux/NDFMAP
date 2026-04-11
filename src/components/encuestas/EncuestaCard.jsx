import { ClipboardList, CheckCircle, Users, ChevronRight } from "lucide-react";

const CAT_COLORS = {
  Mensaje: "from-amber-500 to-orange-600",
  Necesidades: "from-sky-500 to-blue-600",
  Evento: "from-emerald-500 to-teal-600",
  General: "from-purple-500 to-violet-600",
  Liderazgo: "from-rose-500 to-pink-600",
};

export default function EncuestaCard({ encuesta, completed, onRespond }) {
  const gradient = CAT_COLORS[encuesta.category] || CAT_COLORS.General;

  return (
    <div className={`bg-ndfm-surface border rounded-2xl p-5 transition-all ${completed ? 'border-green-500/20 opacity-70' : 'border-white/10 hover:border-ndfm-gold/30 cursor-pointer'}`}
      onClick={!completed ? onRespond : undefined}>
      <div className="flex items-start gap-4">
        <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center shrink-0 shadow-md`}>
          {completed ? <CheckCircle size={20} className="text-white" /> : <ClipboardList size={20} className="text-white" />}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-sans text-[10px] font-bold text-white/40 uppercase tracking-wider">{encuesta.category}</span>
            {completed && <span className="font-sans text-[10px] font-bold text-green-400 bg-green-400/10 px-2 py-0.5 rounded-full">Completada</span>}
          </div>
          <h3 className="font-serif font-bold text-white text-[16px] mb-1">{encuesta.title}</h3>
          {encuesta.description && <p className="font-sans text-[12px] text-white/50 line-clamp-2">{encuesta.description}</p>}
          <div className="flex items-center gap-3 mt-3">
            <span className="font-sans text-[11px] text-white/30 flex items-center gap-1">
              <Users size={12} /> {encuesta.responses_count || 0} respuestas
            </span>
            <span className="font-sans text-[11px] text-white/30">{encuesta.questions?.length || 0} preguntas</span>
          </div>
        </div>
        {!completed && <ChevronRight size={20} className="text-ndfm-gold shrink-0 mt-2" />}
      </div>
    </div>
  );
}