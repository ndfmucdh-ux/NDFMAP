import { useState, useEffect } from "react";
import { useAuth } from "@/lib/AuthContext";
import { base44 } from "@/api/base44Client";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import { CheckCircle, XCircle, Loader2, Award, Flame, QrCode, LogIn } from "lucide-react";
import { motion } from "framer-motion";

export default function CheckinEvent() {
  const { user } = useAuth();
  const [status, setStatus] = useState("loading"); // loading | success | already | error | login
  const [result, setResult] = useState(null);
  const [eventTitle, setEventTitle] = useState("");

  const params = new URLSearchParams(window.location.search);
  const eventId = params.get("event_id") || "";
  const title = params.get("event_title") || "Evento";

  useEffect(() => {
    setEventTitle(decodeURIComponent(title));
  }, [title]);

  useEffect(() => {
    if (!user) {
      setStatus("login");
      return;
    }

    const doCheckin = async () => {
      setStatus("loading");
      const res = await base44.functions.invoke("eventQrCheckin", {
        event_id: eventId,
        event_title: decodeURIComponent(title),
      });

      const data = res.data;
      if (data.success) {
        setResult(data);
        setStatus("success");
      } else if (data.already_checked_in) {
        setResult(data);
        setStatus("already");
      } else {
        setResult(data);
        setStatus("error");
      }
    };

    doCheckin();
  }, [user, eventId]);

  return (
    <div className="bg-ndfm-dark min-h-screen flex flex-col">
      <Nav />
      <div className="flex-1 flex items-center justify-center px-6 py-32">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-[420px] w-full text-center"
        >
          {status === "loading" && (
            <div className="space-y-4">
              <Loader2 size={48} className="text-ndfm-gold mx-auto animate-spin" />
              <h2 className="font-serif font-bold text-white text-[24px]">Registrando asistencia...</h2>
              <p className="font-sans text-[14px] text-white/50">{eventTitle}</p>
            </div>
          )}

          {status === "login" && (
            <div className="bg-ndfm-surface border border-ndfm-gold/30 rounded-3xl p-10 space-y-5">
              <LogIn size={48} className="text-ndfm-gold mx-auto" />
              <h2 className="font-serif font-bold text-white text-[24px]">Inicia Sesión</h2>
              <p className="font-sans text-[14px] text-white/50">Necesitas iniciar sesión para registrar tu asistencia en <span className="text-ndfm-gold font-bold">{eventTitle}</span></p>
              <button
                onClick={() => base44.auth.redirectToLogin(window.location.href)}
                className="w-full bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] py-3.5 rounded-full shadow-gold hover:bg-ndfm-gold-light transition-all"
              >
                Iniciar Sesión
              </button>
            </div>
          )}

          {status === "success" && (
            <div className="bg-ndfm-surface border border-green-500/30 rounded-3xl p-10 space-y-5">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", bounce: 0.5 }}
              >
                <CheckCircle size={64} className="text-green-400 mx-auto" />
              </motion.div>
              <h2 className="font-serif font-bold text-white text-[26px]">¡Check-In Exitoso!</h2>
              <p className="font-sans text-[14px] text-white/50">{eventTitle}</p>
              
              <div className="bg-ndfm-gold/10 border border-ndfm-gold/20 rounded-2xl p-5 space-y-3">
                <div className="flex items-center justify-center gap-3">
                  <Award size={20} className="text-ndfm-gold" />
                  <span className="font-sans font-black text-ndfm-gold text-[28px]">+{result?.points_earned || 25}</span>
                  <span className="font-sans text-[12px] text-white/50">Puntos de Fe</span>
                </div>
                {result?.streak > 1 && (
                  <div className="flex items-center justify-center gap-2">
                    <Flame size={16} className="text-orange-400" />
                    <span className="font-sans text-[13px] text-orange-400 font-bold">Racha: {result.streak} días</span>
                  </div>
                )}
                <p className="font-sans text-[11px] text-white/40">Total: {result?.new_total || 0} pts</p>
              </div>

              <a
                href="/"
                className="inline-flex items-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] px-8 py-3.5 rounded-full shadow-gold hover:bg-ndfm-gold-light transition-all mt-2"
              >
                Ir al Inicio
              </a>
            </div>
          )}

          {status === "already" && (
            <div className="bg-ndfm-surface border border-amber-500/30 rounded-3xl p-10 space-y-5">
              <QrCode size={48} className="text-amber-400 mx-auto" />
              <h2 className="font-serif font-bold text-white text-[24px]">Ya registraste tu asistencia</h2>
              <p className="font-sans text-[14px] text-white/50">Ya hiciste check-in para <span className="text-ndfm-gold font-bold">{eventTitle}</span> hoy.</p>
              <a href="/" className="inline-flex items-center gap-2 bg-white/10 text-white font-sans font-bold text-[13px] px-6 py-3 rounded-full border border-white/20 hover:border-ndfm-gold/30 transition-all">
                Ir al Inicio
              </a>
            </div>
          )}

          {status === "error" && (
            <div className="bg-ndfm-surface border border-red-500/30 rounded-3xl p-10 space-y-5">
              <XCircle size={48} className="text-red-400 mx-auto" />
              <h2 className="font-serif font-bold text-white text-[24px]">Error</h2>
              <p className="font-sans text-[14px] text-white/50">{result?.message || "Hubo un error al registrar tu asistencia."}</p>
              <a href="/" className="inline-flex items-center gap-2 bg-white/10 text-white font-sans font-bold text-[13px] px-6 py-3 rounded-full border border-white/20">
                Ir al Inicio
              </a>
            </div>
          )}
        </motion.div>
      </div>
      <Footer />
    </div>
  );
}