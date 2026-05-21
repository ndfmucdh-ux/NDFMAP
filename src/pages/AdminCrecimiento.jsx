import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { isAdminRole } from "@/lib/roles";
import { useAuth } from "@/lib/AuthContext";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import MobileHeader from "../components/MobileHeader";
import { BarChart3, Users, BookOpen, Home, TrendingUp, Calendar } from "lucide-react";
import CrecimientoCharts from "../components/admin/CrecimientoCharts";
import CrecimientoStats from "../components/admin/CrecimientoStats";

export default function AdminCrecimiento() {
  const { user } = useAuth();
  const isAdmin = isAdminRole(user);
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({ members: [], attendance: [], planProgress: [], casas: [] });

  useEffect(() => {
    if (!isAdmin) return;
    Promise.all([
      base44.entities.User.list("-created_date", 500),
      base44.entities.Asistencia.list("-date", 500),
      base44.entities.PlanLecturaProgreso.list("-created_date", 500),
      base44.entities.CasaDeVida.list("-created_date", 100),
    ]).then(([members, attendance, planProgress, casas]) => {
      setData({ members, attendance, planProgress, casas });
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [isAdmin]);

  if (!isAdmin) {
    return (
      <div className="bg-ndfm-dark min-h-screen flex items-center justify-center">
        <p className="text-white/50 font-sans">Acceso restringido a administradores.</p>
      </div>
    );
  }

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />
      <MobileHeader title="Crecimiento" />

      <div className="relative bg-ndfm-deeper py-20 pt-28 lg:py-24 lg:pt-32 px-6 text-center overflow-hidden">
        <div className="absolute inset-0">
          <img src="https://images.unsplash.com/photo-1552664730-d307ca884978?w=1600&q=80" alt="" className="w-full h-full object-cover opacity-30" />
          <div className="absolute inset-0 bg-gradient-to-b from-ndfm-dark/80 to-ndfm-dark" />
        </div>
        <div className="relative z-10 max-w-[680px] mx-auto">
          <div className="hidden lg:block mb-4"><BackButton fallback="/admin/centro" /></div>
          <span className="inline-flex items-center gap-2 bg-ndfm-gold/20 border border-ndfm-gold/30 text-ndfm-gold font-sans text-[10px] font-bold tracking-[3px] uppercase px-5 py-1.5 rounded-full mb-4">
            <BarChart3 size={14} /> PANEL PASTORAL
          </span>
          <h1 className="font-serif font-black text-white text-[32px] md:text-[48px] leading-tight">Reporte de Crecimiento</h1>
          <p className="font-serif text-white/60 text-[15px] mt-3">Métricas de la congregación, asistencia, planes de lectura y nuevos miembros.</p>
        </div>
      </div>

      <div className="max-w-[1100px] mx-auto px-4 md:px-6 py-8">
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-4 border-ndfm-gold/30 border-t-ndfm-gold rounded-full animate-spin" />
          </div>
        ) : (
          <>
            <CrecimientoStats data={data} />
            <CrecimientoCharts data={data} />
          </>
        )}
      </div>

      <Footer />
    </div>
  );
}