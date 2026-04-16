import { Users, Radio, Settings, Trash2 } from "lucide-react";

const CATEGORY_IMAGES = {
  "Intercesión General": "https://images.unsplash.com/photo-1507692049790-de58290a4334?w=600&q=80",
  "Sanidad": "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=600&q=80",
  "Familia": "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=600&q=80",
  "Naciones": "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=600&q=80",
  "Jóvenes": "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=600&q=80",
  "Liderazgo": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&q=80",
  "Avivamiento": "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=600&q=80",
  "Emergencia": "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=600&q=80",
};

export default function SalaCard({ sala, onJoin, onEdit, onDelete, isAdmin, isActive }) {
  const activeCount = sala.active_users?.length || 0;
  const img = sala.image_url || CATEGORY_IMAGES[sala.category] || CATEGORY_IMAGES["Intercesión General"];

  return (
    <div
      onClick={() => onJoin(sala)}
      className={`relative rounded-2xl overflow-hidden cursor-pointer group transition-all duration-300 border ${isActive ? 'border-ndfm-gold shadow-gold' : 'border-white/10 hover:border-ndfm-gold/40'} bg-ndfm-surface shadow-lg`}
    >
      <div className="relative h-[100px] overflow-hidden">
        <img src={img} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        <div className="absolute inset-0 bg-gradient-to-t from-ndfm-surface via-black/40 to-transparent" />
        {activeCount > 0 && (
          <div className="absolute top-2 left-2 flex items-center gap-1 bg-green-500/90 text-white font-sans text-[9px] font-bold pl-1 pr-2.5 py-0.5 rounded-full shadow-lg">
            {/* Show up to 3 user avatars */}
            <div className="flex -space-x-1.5 mr-1">
              {(sala.active_users || []).slice(0, 3).map((u, i) => (
                u.avatar ? (
                  <img key={u.email} src={u.avatar} alt="" className="w-4 h-4 rounded-full object-cover border border-white/80" style={{ zIndex: 3 - i }} />
                ) : (
                  <div key={u.email || i} className="w-4 h-4 rounded-full bg-ndfm-gold/80 flex items-center justify-center border border-white/80 text-[6px] font-bold text-ndfm-dark" style={{ zIndex: 3 - i }}>
                    {u.name?.charAt(0)}
                  </div>
                )
              ))}
            </div>
            <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
            {activeCount} orando
          </div>
        )}
        <div className="absolute top-2 right-2 bg-black/60 backdrop-blur-sm text-ndfm-gold font-sans text-[8px] font-bold px-2 py-1 rounded-full uppercase tracking-wider">
          {sala.category}
        </div>
        {isAdmin && (
          <div className="absolute bottom-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity z-10">
            <button onClick={(e) => { e.stopPropagation(); onEdit(sala); }} className="w-6 h-6 bg-white/80 rounded-full flex items-center justify-center text-ndfm-dark hover:bg-white">
              <Settings size={10} />
            </button>
            <button onClick={(e) => { e.stopPropagation(); onDelete(sala); }} className="w-6 h-6 bg-red-500/80 rounded-full flex items-center justify-center text-white hover:bg-red-500">
              <Trash2 size={10} />
            </button>
          </div>
        )}
      </div>
      <div className="p-4">
        <h3 className="font-serif font-bold text-white text-[15px] leading-tight mb-1 group-hover:text-ndfm-gold transition-colors">{sala.name}</h3>
        {sala.description && <p className="font-sans text-white/40 text-[11px] line-clamp-2 mb-2">{sala.description}</p>}
        <div className="flex items-center gap-2 text-white/30 font-sans text-[10px]">
          <Users size={11} /> {activeCount} intercesores activos
        </div>
      </div>
    </div>
  );
}