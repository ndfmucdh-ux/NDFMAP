import { CheckCircle, Users, ChevronRight, FileText } from "lucide-react";

const CAT_GRADIENTS = {
  Eventos: "from-orange-500 to-red-600",
  Voluntariado: "from-emerald-500 to-teal-600",
  Membresía: "from-sky-500 to-blue-600",
  Grupos: "from-violet-500 to-purple-600",
  Oración: "from-pink-500 to-rose-600",
  Mentoría: "from-amber-500 to-yellow-600",
  Ministerios: "from-indigo-500 to-blue-600",
  General: "from-slate-500 to-slate-600",
};

export default function FormCard({ form, completed, catImage, onOpen }) {
  const gradient = CAT_GRADIENTS[form.category] || CAT_GRADIENTS.General;

  return (
    <div
      onClick={!completed ? onOpen : undefined}
      className={`group relative bg-ndfm-surface border rounded-2xl overflow-hidden transition-all duration-300 ${
        completed ? 'border-green-500/15 opacity-60' : 'border-white/8 hover:border-ndfm-gold/30 cursor-pointer hover:shadow-[0_12px_40px_rgba(0,0,0,0.3)]'
      }`}
    >
      {/* Image strip */}
      <div className="relative h-[100px] overflow-hidden">
        <img src={form.image_url || catImage || "https://images.unsplash.com/photo-1552664730-d307ca884978?w=700&q=80"}
          alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
        <div className="absolute inset-0 bg-gradient-to-t from-ndfm-surface via-ndfm-surface/60 to-transparent" />
        <div className="absolute top-3 left-3">
          <span className={`font-sans text-[9px] font-bold text-white px-2.5 py-1 rounded-full bg-gradient-to-r ${gradient} shadow-md`}>
            {form.category}
          </span>
        </div>
        {completed && (
          <div className="absolute top-3 right-3 bg-green-500/90 rounded-full p-1.5 shadow-md">
            <CheckCircle size={14} className="text-white" />
          </div>
        )}
      </div>

      <div className="p-5 pt-2">
        <h3 className="font-serif font-bold text-white text-[16px] mb-1.5 group-hover:text-ndfm-gold transition-colors leading-tight">{form.title}</h3>
        {form.description && <p className="font-sans text-[12px] text-white/40 line-clamp-2 mb-3">{form.description}</p>}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="font-sans text-[10px] text-white/25 flex items-center gap-1"><Users size={10} /> {form.responses_count || 0}</span>
            <span className="font-sans text-[10px] text-white/25 flex items-center gap-1"><FileText size={10} /> {form.fields?.length || 0} campos</span>
          </div>
          {!completed && <ChevronRight size={16} className="text-ndfm-gold opacity-0 group-hover:opacity-100 transition-opacity" />}
        </div>
      </div>
    </div>
  );
}