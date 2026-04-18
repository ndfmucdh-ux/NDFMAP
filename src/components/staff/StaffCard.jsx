import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

function getObjectPosition(member) {
  // Prefer numeric avatar_position_y (0-100), fallback to legacy string
  if (member.avatar_position_y != null && member.avatar_position_y !== undefined) {
    return `center ${member.avatar_position_y}%`;
  }
  if (member.avatar_position === 'center') return 'center center';
  if (member.avatar_position === 'bottom') return 'center bottom';
  return 'center 20%';
}

const PAGE_LINKS = {
  "danny soria": "/ap-danny-soria",
  "damaris soria": "/ap-damaris-soria",
  "rafael mojica": "/apostoles",
  "claribel mojica": "/apostoles",
};

function getPageLink(name) {
  const lower = (name || "").toLowerCase();
  for (const [key, path] of Object.entries(PAGE_LINKS)) {
    if (lower.includes(key)) return path;
  }
  return null;
}

export default function StaffCard({ member, index, onEdit, isAdmin }) {
  const navigate = useNavigate();
  const pageLink = getPageLink(member.full_name);
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08, duration: 0.5 }}
      className="group relative rounded-[1.5rem] overflow-hidden border border-white/8 hover:border-ndfm-gold/40 transition-all duration-500 bg-ndfm-surface shadow-lg hover:shadow-[0_12px_40px_rgba(209,171,92,0.15)]"
    >
      {/* Photo */}
      <div className="relative h-[340px] md:h-[360px] overflow-hidden">
        {member.avatar_url ? (
          <img
            src={member.avatar_url}
            alt={member.full_name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            style={{ objectPosition: getObjectPosition(member) }}
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-ndfm-charcoal to-ndfm-dark flex items-center justify-center">
            <span className="font-serif font-black text-[64px] text-ndfm-gold/30">
              {member.full_name?.charAt(0) || "?"}
            </span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A0806] via-[#0A0806]/20 to-transparent opacity-90" />
        
        {/* Admin edit button */}
        {isAdmin && onEdit && (
          <button
            onClick={(e) => { e.stopPropagation(); onEdit(member); }}
            className="absolute top-3 right-3 z-20 w-8 h-8 bg-white/80 rounded-full flex items-center justify-center text-ndfm-dark hover:bg-white shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.85 2.85 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>
          </button>
        )}
      </div>

      {/* Info */}
      <div className="relative z-10 -mt-16 px-5 pb-6">
        <div className="bg-ndfm-surface/90 backdrop-blur-xl border border-white/10 rounded-2xl p-5 group-hover:border-ndfm-gold/20 transition-colors">
          <h3 className="font-serif font-bold text-white text-[18px] leading-tight mb-1 group-hover:text-ndfm-gold transition-colors">
            {member.full_name}
          </h3>
          <p className="font-sans text-ndfm-gold text-[12px] font-bold tracking-wide uppercase mb-3">
            {member.role || member.team}
          </p>
          {member.bio && (
            <p className="font-sans text-white/50 text-[13px] leading-relaxed line-clamp-3">
              {member.bio}
            </p>
          )}
          {pageLink && (
            <button
              onClick={(e) => { e.stopPropagation(); navigate(pageLink); window.scrollTo(0, 0); }}
              className="mt-3 flex items-center gap-1.5 text-ndfm-gold font-sans text-[11px] font-bold hover:gap-2.5 transition-all"
            >
              Ver Página Completa <ArrowRight size={12} />
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
}