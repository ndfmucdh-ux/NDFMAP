import { motion } from "framer-motion";
import { Heart, UserPlus, MessageSquare, Send, Smile, Share2 } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function ProfileQuickActions({ onLike, liked, onFollow, following, onShare, isSelf }) {
  const navigate = useNavigate();

  const actions = isSelf ? [
    { icon: Send, label: "Invitar", color: "from-indigo-500/25 to-purple-500/20", border: "border-indigo-500/30", text: "text-indigo-300", glow: "hover:shadow-[0_0_14px_rgba(99,102,241,0.3)]", onClick: () => navigate("/perfil") },
    { icon: MessageSquare, label: "Chat", color: "from-emerald-500/25 to-teal-500/20", border: "border-emerald-500/30", text: "text-emerald-300", glow: "hover:shadow-[0_0_14px_rgba(16,185,129,0.3)]", onClick: () => navigate("/chat") },
    { icon: Share2, label: "Compartir", color: "from-sky-500/20 to-cyan-500/15", border: "border-sky-500/25", text: "text-sky-300", glow: "hover:shadow-[0_0_14px_rgba(14,165,233,0.3)]", onClick: onShare },
  ] : [
    { icon: Heart, label: liked ? "Liked" : "Like", color: liked ? "from-rose-500/25 to-pink-500/20" : "from-white/5 to-white/5", border: liked ? "border-rose-500/40" : "border-white/10", text: liked ? "text-rose-300" : "text-white/60", onClick: onLike, filled: liked },
    { icon: UserPlus, label: following ? "Siguiendo" : "Squad Up", color: following ? "from-ndfm-gold/15 to-amber-500/10" : "from-ndfm-gold/20 to-amber-500/15", border: following ? "border-ndfm-gold/30" : "border-ndfm-gold/25", text: following ? "text-ndfm-gold" : "text-ndfm-gold", onClick: onFollow },
    { icon: MessageSquare, label: "Mensaje", color: "from-white/5 to-white/5", border: "border-white/10", text: "text-white/60", onClick: () => navigate("/chat") },
    { icon: Send, label: "Invitar", color: "from-indigo-500/20 to-purple-500/20", border: "border-indigo-500/25", text: "text-indigo-300", onClick: () => navigate("/perfil") },
  ];

  return (
    <div className="flex items-center gap-2 flex-wrap">
      {actions.map((a, i) => (
        <motion.button
          key={a.label}
          whileTap={{ scale: 0.9 }}
          whileHover={{ scale: 1.05, boxShadow: "0 0 16px rgba(209,171,92,0.2)" }}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.05 }}
          onClick={a.onClick}
          className={`flex items-center gap-1.5 bg-gradient-to-r ${a.color} border ${a.border} ${a.text} ${a.glow || ""} px-3.5 py-2 rounded-full font-sans text-[10px] font-bold transition-all`}
        >
          <a.icon size={13} className={a.filled ? "fill-current" : ""} />
          {a.label}
        </motion.button>
      ))}
    </div>
  );
}