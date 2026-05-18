import { User, Mail, Zap, Calendar, X, Shield } from "lucide-react";

const BADGE_MAP = [
  { min: 1000, icon: "👑", text: "Líder", color: "text-amber-400" },
  { min: 500, icon: "🛡️", text: "Guardián", color: "text-blue-400" },
  { min: 200, icon: "🔥", text: "Consistente", color: "text-orange-400" },
  { min: 1, icon: "🌱", text: "Paso de Fe", color: "text-green-400" },
];

function getBadge(points) {
  return BADGE_MAP.find(b => points >= b.min) || null;
}

export function MemberGridCard({ member, onClick }) {
  const pts = member.points || 0;
  const badge = getBadge(pts);

  return (
    <button
      onClick={() => onClick(member)}
      className="w-full text-left bg-white/[0.05] border border-white/[0.08] hover:border-ndfm-gold/30 rounded-2xl p-4 transition-all duration-200 group hover:bg-white/[0.07] active:scale-[0.98]"
    >
      <div className="flex items-center gap-3.5">
        <div className="relative w-12 h-12 rounded-full shrink-0 overflow-hidden border-2 border-white/10 group-hover:border-ndfm-gold/30 transition-colors">
          {member.avatar_url ? (
            <img src={member.avatar_url} alt="" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full bg-ndfm-gold/10 flex items-center justify-center">
              <User size={18} className="text-ndfm-gold/60" />
            </div>
          )}
          {badge && (
            <div className="absolute -bottom-0.5 -right-0.5 w-5 h-5 bg-ndfm-dark border border-ndfm-gold/40 rounded-full flex items-center justify-center text-[10px]">
              {badge.icon}
            </div>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-sans font-bold text-white text-[14px] truncate group-hover:text-ndfm-gold transition-colors">
            {member.profile_name || member.full_name}
          </p>
          <div className="flex items-center gap-2 mt-0.5">
            <span className="font-sans text-[9px] font-bold uppercase tracking-wider text-ndfm-gold bg-ndfm-gold/10 px-2 py-0.5 rounded-full">
              {member.role || "Miembro"}
            </span>
            {pts > 0 && (
              <span className="flex items-center gap-0.5 font-sans text-[10px] text-ndfm-gold/70 font-bold">
                <Zap size={9} /> {pts}
              </span>
            )}
          </div>
        </div>
      </div>
    </button>
  );
}

export function MemberDetailModal({ member, onClose }) {
  if (!member) return null;
  const pts = member.points || 0;
  const badge = getBadge(pts);
  const joinDate = member.created_date ? new Date(member.created_date).toLocaleDateString("es-US", { year: "numeric", month: "long" }) : null;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4" onClick={onClose}>
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" style={{ WebkitBackdropFilter: "blur(12px)" }} />

      {/* Card */}
      <div
        className="relative w-full max-w-[400px] rounded-3xl overflow-hidden animate-[fadeIn_0.2s_ease-out]"
        onClick={e => e.stopPropagation()}
        style={{
          background: "linear-gradient(180deg, rgba(42,38,32,0.97) 0%, rgba(24,22,18,0.98) 100%)",
          border: "1px solid rgba(209,171,92,0.2)",
          boxShadow: "0 24px 80px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.05)",
        }}
      >
        {/* Close */}
        <button onClick={onClose} className="absolute top-4 right-4 z-10 p-2 rounded-full bg-black/30 backdrop-blur-md text-white/50 hover:text-white transition-colors">
          <X size={16} />
        </button>

        {/* Avatar Section */}
        <div className="pt-8 pb-6 px-6 flex flex-col items-center text-center">
          <div className="relative mb-4">
            <div className="w-24 h-24 rounded-full overflow-hidden border-3 border-ndfm-gold/30 shadow-gold">
              {member.avatar_url ? (
                <img src={member.avatar_url} alt="" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-ndfm-gold/10 flex items-center justify-center">
                  <User size={36} className="text-ndfm-gold/50" />
                </div>
              )}
            </div>
            {badge && (
              <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 bg-ndfm-dark border border-ndfm-gold/40 rounded-full px-2.5 py-0.5 flex items-center gap-1 shadow-lg">
                <span className="text-[12px]">{badge.icon}</span>
                <span className={`font-sans text-[9px] font-bold ${badge.color}`}>{badge.text}</span>
              </div>
            )}
          </div>

          <h2 className="font-serif font-black text-white text-[22px] leading-tight">
            {member.profile_name || member.full_name}
          </h2>

          <div className="flex items-center gap-2 mt-2">
            <span className="font-sans text-[10px] font-bold uppercase tracking-[2px] text-ndfm-gold bg-ndfm-gold/10 px-3 py-1 rounded-full border border-ndfm-gold/20">
              {member.role || "Miembro"}
            </span>
          </div>
        </div>

        {/* Info Cards */}
        <div className="px-5 pb-6 space-y-2">
          <InfoRow icon={Mail} label="Email" value={member.email} />
          {member.phone && <InfoRow icon={Shield} label="Teléfono" value={member.phone} />}
          {joinDate && <InfoRow icon={Calendar} label="Miembro desde" value={joinDate} />}
          {pts > 0 && <InfoRow icon={Zap} label="Puntos de Fe" value={`${pts} pts`} highlight />}
          {member.campus_name && <InfoRow icon={Shield} label="Campus" value={member.campus_name} />}
        </div>

        {/* Bottom accent */}
        <div className="h-1 bg-gradient-to-r from-transparent via-ndfm-gold/30 to-transparent" />
      </div>
    </div>
  );
}

function InfoRow({ icon: Icon, label, value, highlight }) {
  return (
    <div className={`flex items-center gap-3 px-4 py-3 rounded-xl ${highlight ? "bg-ndfm-gold/[0.08] border border-ndfm-gold/15" : "bg-white/[0.03] border border-white/[0.05]"}`}>
      <Icon size={14} className={highlight ? "text-ndfm-gold" : "text-white/30"} />
      <div className="flex-1 min-w-0">
        <p className="font-sans text-[9px] text-white/30 uppercase tracking-wider">{label}</p>
        <p className={`font-sans font-semibold text-[13px] truncate ${highlight ? "text-ndfm-gold" : "text-white/80"}`}>{value}</p>
      </div>
    </div>
  );
}