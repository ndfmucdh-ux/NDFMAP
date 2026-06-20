import { useState, useEffect } from "react";
import { ArrowRight, Crown, Edit2, Upload, Save, X, MoveVertical } from "lucide-react";
import AnimatedIcon from "../AnimatedIcon";
import AiImageGenerator from "../AiImageGenerator";
import { base44 } from "@/api/base44Client";

export default function UcdhLeaderCard({ name, title, image, bio, delay = 0, onNavigate, color = "gold", imagePositionY, isAdmin, cardId }) {
  const [expanded, setExpanded] = useState(false);
  const [editing, setEditing] = useState(false);
  const [posY, setPosY] = useState(imagePositionY ?? 20);
  const [cardImage, setCardImage] = useState(image);
  const [saving, setSaving] = useState(false);
  const [visible, setVisible] = useState(false);

  // Load saved settings from DB
  useEffect(() => {
    if (!cardId) return;
    base44.entities.PageSetting.filter({ page_id: cardId }, "-created_date", 1).then(res => {
      if (res.length > 0) {
        if (res[0].image_url) setCardImage(res[0].image_url);
        if (res[0].image_position_y != null) setPosY(res[0].image_position_y);
      }
    }).catch(() => {});
  }, [cardId]);

  // Use IntersectionObserver for buttery smooth reveal — no framer-motion whileInView
  // which causes re-mount/re-render flicker on scroll
  const cardRef = (node) => {
    if (!node) return;
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setVisible(true); obs.disconnect(); } },
      { threshold: 0.1 }
    );
    obs.observe(node);
  };

  const handleSavePosition = async () => {
    if (!cardId) return;
    setSaving(true);
    const existing = await base44.entities.PageSetting.filter({ page_id: cardId }, "-created_date", 1);
    const payload = { page_id: cardId, image_url: cardImage, image_position_y: posY };
    if (existing.length > 0) {
      await base44.entities.PageSetting.update(existing[0].id, payload);
    } else {
      await base44.entities.PageSetting.create(payload);
    }
    setSaving(false);
    setEditing(false);
  };

  return (
    <div
      ref={cardRef}
      className="group relative transition-all duration-700 ease-out"
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(32px)',
        transitionDelay: `${delay * 1000}ms`,
      }}
    >
      <div className="absolute -inset-[2px] bg-gradient-to-br from-ndfm-gold/30 via-transparent to-ndfm-gold/15 rounded-[2rem] opacity-0 group-hover:opacity-100 transition-opacity duration-700 blur-sm" />
      <div className="relative bg-ndfm-surface border border-white/8 group-hover:border-ndfm-gold/40 rounded-[2rem] overflow-hidden transition-[border-color] duration-500 shadow-xl group-hover:shadow-[0_20px_60px_rgba(209,171,92,0.15)]">
        {/* Photo — NO transform transition to prevent scroll flicker */}
        <div className="relative h-[300px] sm:h-[360px] overflow-hidden">
          <img
            src={cardImage}
            alt={name}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover"
            style={{
              objectPosition: `center ${posY}%`,
              backgroundColor: '#171411',
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ndfm-surface via-transparent to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-gradient-to-r from-transparent via-ndfm-gold/50 to-transparent" />

          {/* Admin edit button */}
          {isAdmin && (
            <button
              onClick={(e) => { e.stopPropagation(); setEditing(true); }}
              className="absolute top-3 right-3 z-10 bg-black/60 hover:bg-black/80 backdrop-blur-md border border-white/20 px-3 py-1.5 rounded-full text-white font-sans text-[11px] font-bold flex items-center gap-1.5 transition-colors"
            >
              <Edit2 size={12} /> Editar Foto
            </button>
          )}
        </div>

        {/* Content */}
        <div className="p-6 md:p-8">
          <div className="flex items-center gap-3 mb-3">
            <AnimatedIcon icon={Crown} size={14} containerSize="w-8 h-8" gradient={color} animate={true} rounded="rounded-lg" />
            <span className="font-sans text-[9px] font-black tracking-[3px] text-ndfm-gold uppercase bg-ndfm-gold/10 border border-ndfm-gold/20 px-4 py-1.5 rounded-full">
              {title}
            </span>
          </div>
          <h3 className="font-serif font-black text-white text-[22px] md:text-[26px] leading-tight mb-3 group-hover:text-ndfm-gold transition-colors duration-300">
            {name}
          </h3>
          <p className={`font-sans text-white/50 text-[13px] leading-[1.85] mb-3 ${!expanded ? "line-clamp-3 md:line-clamp-none" : ""}`}>{bio}</p>
          {bio?.length > 120 && (
            <button onClick={() => setExpanded(!expanded)} className="md:hidden font-sans text-ndfm-gold text-[12px] font-bold mb-3">
              {expanded ? "Ver menos" : "Leer más..."}
            </button>
          )}
          {onNavigate && (
            <button
              onClick={onNavigate}
              className="flex items-center gap-2 text-ndfm-gold font-sans text-[12px] font-bold hover:gap-3 transition-all"
            >
              Ver Ministry Hub <ArrowRight size={14} />
            </button>
          )}
        </div>
      </div>

      {/* Admin Edit Modal */}
      {editing && (
        <div className="fixed inset-0 z-[200] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setEditing(false)}>
          <div className="bg-ndfm-surface border border-ndfm-gold/30 rounded-3xl p-6 w-full max-w-[420px]" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-5">
              <h3 className="font-serif font-bold text-white text-[18px]">Editar Tarjeta: {name.split(' ').slice(-1)[0]}</h3>
              <button onClick={() => setEditing(false)} className="text-white/40 hover:text-white"><X size={18} /></button>
            </div>

            {/* Preview */}
            <div className="relative w-full rounded-xl overflow-hidden border border-white/10 mb-4" style={{ aspectRatio: "4/3" }}>
              <img
                src={cardImage}
                alt="preview"
                className="w-full h-full object-cover"
                style={{ objectPosition: `center ${posY}%`, backgroundColor: '#171411' }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
              <div className="absolute bottom-2 left-2 font-sans text-[9px] text-white/50 bg-black/50 px-2 py-0.5 rounded">Y: {posY}%</div>
            </div>

            {/* Vertical position slider */}
            <div className="flex items-center gap-3 mb-4">
              <MoveVertical size={14} className="text-ndfm-gold shrink-0" />
              <span className="font-sans text-[10px] text-white/40 w-16 shrink-0">Vertical</span>
              <input
                type="range" min={0} max={100} step={1} value={posY}
                onChange={e => setPosY(Number(e.target.value))}
                className="flex-1 accent-[#D1AB5C] h-1.5 rounded-full appearance-none bg-white/10 cursor-pointer"
              />
            </div>

            {/* Upload image */}
            <label className="flex items-center justify-center gap-2 w-full bg-black/40 border border-white/20 rounded-xl py-3 cursor-pointer hover:bg-white/5 transition-colors mb-3">
              <Upload size={14} className="text-ndfm-gold" />
              <span className="font-sans text-[12px] font-bold text-white/70">Cambiar Imagen</span>
              <input type="file" className="hidden" accept="image/*" onChange={async (e) => {
                const file = e.target.files[0];
                if (!file) return;
                setSaving(true);
                const { file_url } = await base44.integrations.Core.UploadFile({ file });
                setCardImage(file_url);
                setSaving(false);
              }} />
            </label>
            <AiImageGenerator onImageGenerated={(url) => setCardImage(url)} contextHint={`profile photo card for ${name}`} />

            <button
              onClick={handleSavePosition}
              disabled={saving}
              className="w-full mt-4 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] py-3 rounded-xl hover:bg-ndfm-gold-light transition-all flex items-center justify-center gap-2 shadow-gold"
            >
              {saving ? <div className="w-4 h-4 border-2 border-ndfm-dark border-t-transparent rounded-full animate-spin" /> : <><Save size={14} /> Guardar</>}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}