import { useState, useEffect } from "react";
import { useAuth } from "@/lib/AuthContext";
import { UserRound, LogIn } from "lucide-react";
import HomeReturnButton from "@/components/shared/HomeReturnButton";

/**
 * Shared guard for account-gated pages.
 * Shows a short-lived spinner while auth resolves (hard 6s timeout — never spins forever),
 * then an on-brand "create profile / log in" gate for unauthenticated visitors.
 */
export default function AccountGate({
  title = "Crea tu perfil",
  message = "Necesitas una cuenta NDFM para acceder a esta sección. Es gratis y toma menos de un minuto.",
}) {
  const { isLoadingAuth, isLoadingPublicSettings, navigateToLogin } = useAuth();
  const [timedOut, setTimedOut] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setTimedOut(true), 6000);
    return () => clearTimeout(t);
  }, []);

  const loading = (isLoadingAuth || isLoadingPublicSettings) && !timedOut;

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20" role="status">
        <div className="w-10 h-10 border-4 border-ndfm-gold/30 border-t-ndfm-gold rounded-full animate-spin mb-4" />
        <p className="font-sans text-white/40 text-[13px]">Cargando...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center py-16 px-6 text-center max-w-[420px] mx-auto">
      <div className="w-16 h-16 rounded-2xl bg-ndfm-gold/10 border border-ndfm-gold/25 flex items-center justify-center mb-5">
        <UserRound size={28} className="text-ndfm-gold" />
      </div>
      <h2 className="font-serif font-black text-white text-[24px] mb-2">{title}</h2>
      <p className="font-sans text-white/50 text-[13px] leading-relaxed mb-7">{message}</p>
      <button
        onClick={() => navigateToLogin()}
        className="w-full flex items-center justify-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] py-3.5 rounded-full shadow-gold hover:bg-ndfm-gold-light transition-colors mb-3"
      >
        <LogIn size={16} /> Iniciar Sesión / Crear Cuenta
      </button>
      <HomeReturnButton />
    </div>
  );
}