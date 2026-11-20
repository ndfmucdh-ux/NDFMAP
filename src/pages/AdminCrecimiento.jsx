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
      <div className="flex items-center justify-center py-16">
        <p className="text-white/50 font-sans">Acceso restringido a administradores.</p>
      </div>
    );
  }

  return (
    <div>
      <div className="max-w-[1100px] mx-auto py-2">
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

    </div>
  );
}