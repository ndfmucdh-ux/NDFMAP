import { Clock, ShieldCheck, LogOut } from "lucide-react";
import { base44 } from "@/api/base44Client";
import HomeReturnButton from "@/components/shared/HomeReturnButton";

export default function PendingApprovalScreen({ user }) {
  return (
    <div className="fixed inset-0 bg-ndfm-dark flex items-center justify-center p-6 z-[999]">
      <div className="max-w-[400px] w-full text-center">
        <div className="mb-6"><HomeReturnButton /></div>
        <div className="w-20 h-20 rounded-full bg-ndfm-gold/15 border border-ndfm-gold/25 flex items-center justify-center mx-auto mb-6">
          <Clock size={32} className="text-ndfm-gold" />
        </div>

        <h1 className="font-serif font-black text-white text-[24px] mb-3">Aprobación Pendiente</h1>
        <div className="w-12 h-1 bg-ndfm-gold mx-auto rounded-full mb-5" />

        <p className="font-sans text-white/60 text-[14px] leading-relaxed mb-6">
          Tu cuenta ha sido registrada exitosamente. Un administrador debe aprobar tu acceso antes de que puedas utilizar la plataforma.
        </p>

        <div className="bg-ndfm-surface border border-white/10 rounded-2xl p-5 mb-6">
          <div className="flex items-center gap-3 mb-3">
            <ShieldCheck size={16} className="text-ndfm-gold" />
            <span className="font-sans text-[12px] font-bold text-ndfm-gold">¿Qué sucede ahora?</span>
          </div>
          <ul className="space-y-2 text-left">
            <li className="font-sans text-[12px] text-white/50 flex items-start gap-2">
              <span className="text-ndfm-gold mt-0.5">1.</span>
              Los administradores han sido notificados de tu registro.
            </li>
            <li className="font-sans text-[12px] text-white/50 flex items-start gap-2">
              <span className="text-ndfm-gold mt-0.5">2.</span>
              Revisarán tu solicitud lo antes posible.
            </li>
            <li className="font-sans text-[12px] text-white/50 flex items-start gap-2">
              <span className="text-ndfm-gold mt-0.5">3.</span>
              Recibirás acceso una vez aprobado.
            </li>
          </ul>
        </div>

        {user?.email && (
          <p className="font-sans text-[11px] text-white/30 mb-4">
            Registrado como: {user.email}
          </p>
        )}

        <button
          onClick={() => base44.auth.logout(window.location.href)}
          className="flex items-center gap-2 mx-auto font-sans text-[12px] text-white/40 hover:text-white transition-colors"
        >
          <LogOut size={14} /> Cerrar Sesión
        </button>
      </div>
    </div>
  );
}