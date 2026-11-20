import { Link } from "react-router-dom";
import { Pencil } from "lucide-react";
import useLongPressReveal from "@/hooks/useLongPressReveal";
import { CARD, PHOTO, SHADE } from "@/components/home/veritasCard";

const PAGE_LINKS = {
  "danny soria": "/ap-danny-soria",
  "damaris soria": "/ap-damaris-soria",
  "rafael mojica": "/apostoles",
  "claribel mojica": "/apostoles",
};

function getPageLink(name) {
  const lower = (name || "").toLowerCase();
  const hit = Object.keys(PAGE_LINKS).find(k => lower.includes(k));
  return hit ? PAGE_LINKS[hit] : null;
}

function getObjectPosition(member) {
  if (member.avatar_position_y != null) return `center ${member.avatar_position_y}%`;
  if (member.avatar_position === "center") return "center center";
  if (member.avatar_position === "bottom") return "center bottom";
  return "center 20%";
}

/** Compact Veritas team card. Admins press and hold to reveal the edit action. */
export default function StaffCard({ member, onEdit, isAdmin }) {
  const link = getPageLink(member.full_name);
  const tools = useLongPressReveal(!!(isAdmin && onEdit));
  const body = (
    <>
      {member.avatar_url
        ? <img src={member.avatar_url} alt={member.full_name} loading="lazy" className={PHOTO} style={{ objectPosition: getObjectPosition(member) }} />
        : <span className="absolute inset-0 flex items-center justify-center font-display text-6xl text-[#D9B972]/30">{member.full_name?.charAt(0) || "?"}</span>}
      <div className={SHADE} />
      <div className="relative">
        <p className="line-clamp-1 font-body text-[10px] font-semibold uppercase tracking-[0.14em] text-[#D9B972]">{member.role || member.team}</p>
        <h3 className="mt-0.5 line-clamp-2 font-display text-lg font-medium leading-tight text-[#FAF5EB]">{member.full_name}</h3>
      </div>
    </>
  );
  const cls = `${CARD} flex min-h-[13rem] flex-col justify-end p-3`;
  return (
    <div {...tools.bind} onClickCapture={(e) => { if (tools.consumed()) { e.stopPropagation(); e.preventDefault(); } }}>
      {link ? <Link to={link} className={cls}>{body}</Link> : <div className={cls}>{body}</div>}
      {tools.show && (
        <button type="button" onClick={() => { tools.hide(); onEdit(member); }} aria-label={`Editar ${member.full_name}`} className="mt-1 flex h-10 w-10 items-center justify-center rounded-full text-calm-muted"><Pencil size={16} /></button>
      )}
    </div>
  );
}