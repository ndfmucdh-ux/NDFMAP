import { useState } from "react";
import { motion } from "framer-motion";
import { Crown } from "lucide-react";
import AnimatedIcon from "../AnimatedIcon";

export default function ApostleProfileCard({ name, role, bio, image, delay = 0, color = "gold", imagePositionY }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.7, ease: "easeOut" }}
      className="relative group"
    >
      {/* Outer glow ring */}
      <div className="absolute -inset-[2px] bg-gradient-to-br from-ndfm-gold/40 via-transparent to-ndfm-gold/20 rounded-[2rem] opacity-0 group-hover:opacity-100 transition-opacity duration-700 blur-sm" />

      <div className="relative bg-ndfm-surface border border-white/10 group-hover:border-ndfm-gold/40 rounded-[2rem] overflow-hidden transition-all duration-500 shadow-xl group-hover:shadow-[0_20px_60px_rgba(209,171,92,0.2)]">
        {/* Image area — taller for premium feel */}
        <div className="relative h-[460px] md:h-[500px] overflow-hidden">
          <img
            src={image}
            alt={name}
            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-[1200ms]"
            style={{ objectPosition: `center ${imagePositionY ?? 30}%` }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ndfm-surface via-ndfm-surface/30 to-transparent" />
          {/* Gold accent line at bottom */}
          <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-gradient-to-r from-transparent via-ndfm-gold/60 to-transparent" />
        </div>

        {/* Content */}
        <div className="relative -mt-16 px-6 pb-7 z-10">
          <div className="bg-ndfm-surface/95 backdrop-blur-xl border border-white/10 group-hover:border-ndfm-gold/25 rounded-2xl p-6 transition-colors duration-500">
            {/* Role badge with animated icon */}
            <div className="flex items-center gap-3 mb-3">
              <AnimatedIcon icon={Crown} size={14} containerSize="w-8 h-8" gradient={color} animate={true} rounded="rounded-lg" />
              <span className="font-sans text-[9px] font-black tracking-[3px] text-ndfm-gold uppercase bg-ndfm-gold/10 border border-ndfm-gold/20 px-4 py-1.5 rounded-full">
                {role}
              </span>
            </div>
            <h3 className="font-serif font-black text-white text-[22px] md:text-[26px] leading-tight mb-3 group-hover:text-ndfm-gold transition-colors duration-300">
              {name}
            </h3>
            <p className={`font-sans text-white/55 text-[13px] leading-[1.85] mb-0 ${!expanded ? "line-clamp-3 md:line-clamp-none" : ""}`}>
              {bio}
            </p>
            {bio?.length > 120 && (
              <button onClick={() => setExpanded(!expanded)} className="md:hidden font-sans text-ndfm-gold text-[12px] font-bold mt-2">
                {expanded ? "Ver menos" : "Leer más..."}
              </button>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}