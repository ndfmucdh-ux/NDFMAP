import { useState, useEffect } from "react";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { useAuth } from "@/lib/AuthContext";
import { base44 } from "@/api/base44Client";
import { Users, CalendarCheck, Heart, Shield, BarChart3 } from "lucide-react";

export default function AdminReportes() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    users: 0,
    asistencia: 0,
    peticiones: 0,
    voluntarios: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.role === 'admin') {
      Promise.all([
        base44.entities.User.list(),
        base44.entities.Asistencia.list(),
        base44.entities.PeticionOracion.list(),
        base44.entities.TurnoVoluntario.list()
      ]).then(([users, asistencia, peticiones, voluntarios]) => {
        setStats({
          users: users.length,
          asistencia: asistencia.length,
          peticiones: peticiones.length,
          voluntarios: voluntarios.length
        });
        setLoading(false);
      }).catch((e) => {
        console.error(e);
        setLoading(false);
      });
    } else {
      setLoading(false);
    }
  }, [user]);

  if (!user || user.role !== 'admin') {
    return (
      <div className="bg-ndfm-dark min-h-screen">
        <Nav />
        <div className="py-48 px-6 text-center max-w-[600px] mx-auto">
            <Shield size={56} className="text-red-500/50 mx-auto mb-6" />
            <h2 className="font-serif font-black text-white text-[28px] mb-4">Acceso Denegado</h2>
            <p className="font-serif text-white/60 text-[16px] mb-8">Esta página es exclusiva para administradores del sistema.</p>
            <BackButton />
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />
      <div className="relative bg-ndfm-deeper py-28 pt-36 px-6 text-center">
        <div className="max-w-[680px] mx-auto">
          <BackButton />
          <div className="mt-8">
            <span className="inline-block bg-ndfm-gold text-ndfm-dark font-sans text-[10px] font-bold tracking-[3px] uppercase px-4 py-2 rounded-full mb-5">ADMINISTRACIÓN</span>
            <h1 className="font-serif font-black text-white mb-4" style={{ fontSize: "clamp(32px,5vw,52px)" }}>Panel de Reportes</h1>
            <div className="w-8 h-0.5 bg-ndfm-gold mx-auto mb-5" />
            <p className="font-serif text-white/65 text-[17px] leading-relaxed">Métricas globales y estadísticas generales de la iglesia.</p>
          </div>
        </div>
      </div>

      <div className="py-16 px-6 lg:px-20 max-w-[1000px] mx-auto min-h-[400px]">
        {loading ? (
          <div className="flex justify-center items-center h-40">
            <div className="w-8 h-8 border-4 border-white/20 border-t-ndfm-gold rounded-full animate-spin"></div>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <a href="/admin/pastoral" className="bg-ndfm-surface border border-[rgba(209,171,92,0.3)] p-6 rounded-2xl flex flex-col items-center text-center hover:scale-105 transition-transform shadow-lg block hover:border-ndfm-gold/60 cursor-pointer">
              <Users size={32} className="text-ndfm-gold mb-4 mx-auto" />
              <p className="font-sans text-[12px] text-white/60 font-bold uppercase tracking-wider mb-2 text-center">Miembros (Seguimiento)</p>
              <p className="font-serif font-black text-white text-[40px] leading-none text-center">{stats.users}</p>
            </a>
            <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.3)] p-6 rounded-2xl flex flex-col items-center text-center hover:scale-105 transition-transform shadow-lg">
              <CalendarCheck size={32} className="text-ndfm-gold mb-4" />
              <p className="font-sans text-[12px] text-white/60 font-bold uppercase tracking-wider mb-2">Asistencias</p>
              <p className="font-serif font-black text-white text-[40px] leading-none">{stats.asistencia}</p>
            </div>
            <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.3)] p-6 rounded-2xl flex flex-col items-center text-center hover:scale-105 transition-transform shadow-lg">
              <Heart size={32} className="text-ndfm-gold mb-4" />
              <p className="font-sans text-[12px] text-white/60 font-bold uppercase tracking-wider mb-2">Peticiones</p>
              <p className="font-serif font-black text-white text-[40px] leading-none">{stats.peticiones}</p>
            </div>
            <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.3)] p-6 rounded-2xl flex flex-col items-center text-center hover:scale-105 transition-transform shadow-lg">
              <BarChart3 size={32} className="text-ndfm-gold mb-4" />
              <p className="font-sans text-[12px] text-white/60 font-bold uppercase tracking-wider mb-2">Turnos</p>
              <p className="font-serif font-black text-white text-[40px] leading-none">{stats.voluntarios}</p>
            </div>
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}