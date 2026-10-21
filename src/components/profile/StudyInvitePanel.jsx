import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { Send, BookOpen, Check, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import useTx from "@/components/conectar/useTx";
import ProfileCard from "@/components/profile/calm/ProfileCard";

const TYPE_META = {
  devocional: { es: "Devocional", en: "Devotional", href: "/devocionales" },
  plan_lectura: { es: "Plan de lectura", en: "Reading plan", href: "/planes-lectura" },
  ruta: { es: "Ruta de aprendizaje", en: "Learning path", href: "/rutas" },
  clase: { es: "Clase", en: "Class", href: "/clases-discipulado" },
  reto: { es: "Reto espiritual", en: "Spiritual challenge", href: "/retos" },
  discusion: { es: "Discusión abierta", en: "Open discussion", href: "/chat" },
};

export default function StudyInvitePanel() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const tx = useTx();
  const [invites, setInvites] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    base44.entities.StudyInvite.filter({ to_email: user.email, status: "pendiente" }, "-created_date", 10)
      .then(setInvites)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user]);

  const handleResponse = async (id, status) => {
    const prev = invites;
    setInvites(p => p.filter(i => i.id !== id));
    try {
      await base44.entities.StudyInvite.update(id, { status });
    } catch (e) {
      console.error(e);
      setInvites(prev);
      toast.error(tx("No se pudo responder la invitación.", "Could not respond to the invitation."));
    }
  };

  if (loading || invites.length === 0) return null;

  return (
    <ProfileCard icon={Send} eyebrow={`${invites.length} ${tx("pendiente(s)", "pending")}`} title={tx("Invitaciones de estudio", "Study invitations")}>
      <ul className="space-y-2">
        {invites.map(inv => {
          const meta = TYPE_META[inv.type] || TYPE_META.discusion;
          return (
            <li key={inv.id} className="flex items-start gap-3 rounded-2xl border border-calm-line bg-calm-bg p-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-calm-sand text-calm-sage"><BookOpen size={16} /></span>
              <div className="min-w-0 flex-1">
                <p className="line-clamp-1 font-body text-[15px] font-semibold text-calm-ink">{inv.resource_title || tx(meta.es, meta.en)}</p>
                <p className="mt-0.5 font-body text-xs text-calm-muted">{tx("De", "From")}: {inv.from_name || inv.from_email}</p>
                {inv.message && <p className="mt-1 line-clamp-2 font-display text-[15px] italic text-calm-muted">“{inv.message}”</p>}
              </div>
              <div className="flex shrink-0 gap-1.5">
                <button onClick={() => { handleResponse(inv.id, "aceptada"); navigate(meta.href); }} aria-label={tx("Aceptar", "Accept")}
                  className="flex h-11 w-11 items-center justify-center rounded-full bg-calm-sage text-calm-paper"><Check size={16} /></button>
                <button onClick={() => handleResponse(inv.id, "rechazada")} aria-label={tx("Rechazar", "Decline")}
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-calm-line bg-calm-paper text-calm-muted hover:text-calm-ink"><X size={16} /></button>
              </div>
            </li>
          );
        })}
      </ul>
    </ProfileCard>
  );
}