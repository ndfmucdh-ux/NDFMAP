import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { useAuth } from "@/lib/AuthContext";
import { User, Mail, LogOut } from "lucide-react";
import { base44 } from "@/api/base44Client";

export default function PerfilPage() {
  const { user, logout } = useAuth();

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />
      <div className="relative bg-ndfm-deeper py-28 pt-36 px-6 text-center">
        <div className="max-w-[680px] mx-auto">
          <BackButton />
          <div className="mt-8">
            <span className="inline-block bg-ndfm-gold text-ndfm-dark font-sans text-[10px] font-bold tracking-[3px] uppercase px-4 py-2 rounded-full mb-5">PERFIL</span>
            <h1 className="font-serif font-black text-white mb-4" style={{ fontSize: "clamp(32px,5vw,52px)" }}>Mi Perfil</h1>
            <div className="w-8 h-0.5 bg-ndfm-gold mx-auto" />
          </div>
        </div>
      </div>

      <div className="py-16 px-6 lg:px-20 max-w-[600px] mx-auto">
        {user ? (
          <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.2)] rounded-3xl p-8">
            <div className="w-20 h-20 rounded-full bg-ndfm-gold/20 flex items-center justify-center mx-auto mb-6">
              <User size={36} className="text-ndfm-gold" />
            </div>
            <h2 className="font-serif font-black text-white text-[24px] text-center mb-1">{user.full_name}</h2>
            <div className="flex items-center justify-center gap-2 text-white/50 font-sans text-[13px] mb-2">
              <Mail size={13} />{user.email}
            </div>
            <p className="text-center font-sans text-[11px] font-bold text-ndfm-gold bg-ndfm-gold/10 px-3 py-1 rounded-full w-fit mx-auto mb-8 capitalize">{user.role || "Miembro"}</p>
            <div className="border-t border-white/10 pt-6 text-center">
              <button onClick={() => logout()} className="flex items-center gap-2 text-white/50 hover:text-red-400 font-sans text-[13px] transition-colors mx-auto">
                <LogOut size={15} /> Cerrar sesión
              </button>
            </div>
          </div>
        ) : (
          <div className="text-center py-12">
            <User size={48} className="text-white/20 mx-auto mb-4" />
            <p className="font-serif text-white/40 text-[18px] mb-8 leading-relaxed max-w-[400px] mx-auto">
              Inicia sesión de forma segura utilizando tu correo, número de teléfono, o con un solo clic usando tu cuenta de Google o Apple.
            </p>
            <button onClick={() => base44.auth.redirectToLogin(window.location.href)} className="bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[15px] px-10 py-4 rounded-full shadow-gold hover:bg-ndfm-gold-light hover:scale-[1.02] active:scale-[0.98] transition-all">
              Iniciar Sesión
            </button>
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}