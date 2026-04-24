import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Crown } from "lucide-react";
import AnimatedIcon from "../AnimatedIcon";

export default function UcdhLeaderCard({ name, title, image, bio, delay = 0, onNavigate, color = "gold", imagePositionY }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay, duration: 0.6 }}
      className="group relative"
    >
      <div className="absolute -inset-[2px] bg-gradient-to-br from-ndfm-gold/30 via-transparent to-ndfm-gold/15 rounded-[2rem] opacity-0 group-hover:opacity-100 transition-opacity duration-700 blur-sm" />
      <div className="relative bg-ndfm-surface border border-white/8 group-hover:border-ndfm-gold/40 rounded-[2rem] overflow-hidden transition-all duration-500 shadow-xl group-hover:shadow-[0_20px_60px_rgba(209,171,92,0.15)]">
        {/* Photo */}
        <div className="relative h-[300px] sm:h-[360px] overflow-hidden">
          <img src={image} alt={name} className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-[1200ms]"
            style={{ objectPosition: `center ${imagePositionY ?? 20}%` }} />
          <div className="absolute inset-0 bg-gradient-to-t from-ndfm-surface via-transparent to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-gradient-to-r from-transparent via-ndfm-gold/50 to-transparent" />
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
    </motion.div>
  );
}