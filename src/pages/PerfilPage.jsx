import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { User, Mail, LogOut } from "lucide-react";

export default function PerfilPage() {
  const { user } = useAuth();
  const [saved, setSaved] = useState(false);

  const handleLogout = () => base44.auth.logout("/");

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />
      <section className="py-28 pt-36 px-6 lg:px-20">
        <div className="max-w-[700px] mx-auto">
          <BackButton />
          <div className="mt-8 text-center mb-10">
            <span className="block font-sans text-[10px] font-bold tracking-[3px] text-ndfm-gold uppercase mb-2">MI CUENTA</span>
            <h1 className="font-serif font-bold text-white" style={{ fontSize: "clamp(28px,4vw,44px)" }}>Mi Perfil</h1>
          </div>

          <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.2)] rounded-3xl p-8">
            {/* Avatar */}
            <div className="flex flex-col items-center mb-8">
              <div className="w-20 h-20 rounded-full bg-ndfm-gold/20 border-2 border-ndfm-gold flex items-center justify-center mb-3">
                <User size={32} className="text-ndfm-gold" />
              </div>
              <p className="font-serif font-bold text-white text-[20px]">{user?.full_name || "Usuario"}</p>
              <p className="font-sans text-[13px] text-white/45 flex items-center gap-1 mt-1"><Mail size={12} />{user?.email}</p>
            </div>

            <div className="border-t border-white/5 pt-6 space-y-3 mb-6">
              <div className="flex justify-between font-sans text-[13px]">
                <span className="text-white/45">Nombre</span>
                <span className="text-white">{user?.full_name || "—"}</span>
              </div>
              <div className="flex justify-between font-sans text-[13px]">
                <span className="text-white/45">Correo</span>
                <span className="text-white">{user?.email || "—"}</span>
              </div>
              <div className="flex justify-between font-sans text-[13px]">
                <span className="text-white/45">Rol</span>
                <span className="text-ndfm-gold capitalize">{user?.role || "usuario"}</span>
              </div>
            </div>

            {saved && (
              <div className="bg-green-900/20 border border-green-700/30 text-green-300 font-sans text-[13px] px-4 py-3 rounded-xl mb-4 text-center">
                ✓ Cambios guardados
              </div>
            )}

            <button onClick={handleLogout} className="w-full flex items-center justify-center gap-2 border border-red-800/40 text-red-400 font-sans font-semibold text-[13px] py-3 rounded-full hover:bg-red-900/20 transition-all duration-200">
              <LogOut size={14} /> Cerrar Sesión
            </button>
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
}