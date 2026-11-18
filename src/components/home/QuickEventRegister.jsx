import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { CheckCircle2, UserPlus, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { nativeHaptics } from "@/lib/native";

/**
 * QuickEventRegister — Inline modal for quick RSVP on event cards.
 * Saves to RegistroEvento entity.
 */
export default function QuickEventRegister({ event, onClose }) {
  const { user } = useAuth();
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);
  const [personas, setPersonas] = useState(1);

  const handleRegister = async () => {
    if (!user) {
      base44.auth.redirectToLogin();
      return;
    }
    setSaving(true);
    await base44.entities.RegistroEvento.create({
      nombre: user.full_name || user.email,
      email: user.email,
      evento: event.title,
      personas,
    });
    // Also log in Asistencia for tracking — auto-detect category
    const title = (event.title || "").toLowerCase();
    let category = "evento";
    if (title.includes("clase") || title.includes("discipulado") || title.includes("escuela") || title.includes("dimensiones")) category = "clase";
    else if (title.includes("fellowship") || title.includes("gather") || title.includes("meet")) category = "fellowship";
    else if (title.includes("servicio") || title.includes("celebraci")) category = "servicio";
    await base44.entities.Asistencia.create({
      user_email: user.email,
      user_name: user.full_name || user.email,
      event_name: event.title,
      date: event.date || new Date().toISOString().split("T")[0],
      status: "presente",
      category,
      campus_id: event.campus_id || "",
    });
    setSaving(false);
    setDone(true);
    nativeHaptics.notification('Success');
    toast.success("¡Registrado exitosamente!");
    setTimeout(() => onClose?.(), 1800);
  };

  if (done) {
    return (
      <div className="absolute inset-0 z-20 bg-black/80 backdrop-blur-sm rounded-[1.25rem] flex flex-col items-center justify-center p-4 animate-[fadeIn_0.2s_ease-out]">
        <CheckCircle2 size={32} className="text-green-400 mb-2" />
        <p className="font-sans font-bold text-on-image text-[13px]">¡Registrado!</p>
        <p className="font-sans text-white/50 text-[10px] mt-1">Te esperamos</p>
      </div>
    );
  }

  return (
    <div
      className="absolute inset-0 z-20 bg-black/85 backdrop-blur-md rounded-[1.25rem] flex flex-col items-center justify-center p-4 animate-[fadeIn_0.15s_ease-out]"
      onClick={(e) => e.stopPropagation()}
    >
      <button onClick={onClose} className="absolute top-2 right-2 text-white/40 hover:text-white/70">
        <X size={16} />
      </button>
      <UserPlus size={22} className="text-ndfm-gold mb-2" />
      <p className="font-sans font-bold text-on-image text-[13px] mb-1">{event.title}</p>
      <p className="font-sans text-white/40 text-[10px] mb-3">Confirma tu asistencia</p>

      <div className="flex items-center gap-3 mb-4">
        <span className="font-sans text-white/50 text-[11px]">Personas:</span>
        <div className="flex items-center bg-white/10 rounded-full">
          <button
            onClick={() => setPersonas(Math.max(1, personas - 1))}
            className="w-7 h-7 flex items-center justify-center text-white/60 hover:text-white font-bold text-[14px]"
          >−</button>
          <span className="w-6 text-center font-sans font-bold text-on-image text-[13px]">{personas}</span>
          <button
            onClick={() => setPersonas(Math.min(10, personas + 1))}
            className="w-7 h-7 flex items-center justify-center text-white/60 hover:text-white font-bold text-[14px]"
          >+</button>
        </div>
      </div>

      <button
        onClick={handleRegister}
        disabled={saving}
        className="flex items-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[11px] px-5 py-2.5 rounded-full shadow-gold hover:bg-ndfm-gold-light transition-all disabled:opacity-50"
      >
        {saving ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle2 size={14} />}
        {saving ? "Registrando..." : "Confirmar Asistencia"}
      </button>
    </div>
  );
}