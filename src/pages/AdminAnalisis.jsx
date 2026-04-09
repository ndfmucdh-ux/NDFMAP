import { useState, useEffect } from "react";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { useAuth } from "@/lib/AuthContext";
import { Shield, TrendingUp, Users, Heart, Calendar } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from "recharts";

export default function AdminAnalisis() {
  const { user } = useAuth();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.role === 'admin') {
      const mockData = [
        { month: 'Ene', asistencia: 120, donaciones: 4000, nuevos: 12 },
        { month: 'Feb', asistencia: 150, donaciones: 4500, nuevos: 18 },
        { month: 'Mar', asistencia: 180, donaciones: 5200, nuevos: 25 },
        { month: 'Abr', asistencia: 210, donaciones: 6100, nuevos: 30 }
      ];
      setData(mockData);
      setLoading(false);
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
            <BackButton />
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />
      <div className="pt-32 px-6 max-w-[1200px] mx-auto">
        <BackButton />
        <div className="mt-8 mb-10">
          <h1 className="font-serif font-black text-white text-[36px] mb-2 flex items-center gap-3">
             <TrendingUp className="text-ndfm-gold" /> Análisis Ministerial
          </h1>
          <p className="font-sans text-white/50 text-[14px]">Métricas avanzadas de crecimiento, asistencia y donaciones.</p>
        </div>

        {loading ? (
          <div className="flex justify-center items-center h-40">
            <div className="w-8 h-8 border-4 border-white/20 border-t-ndfm-gold rounded-full animate-spin"></div>
          </div>
        ) : (
          <div className="space-y-8 mb-16">
            <div className="grid lg:grid-cols-2 gap-8">
              <div className="bg-ndfm-surface border border-white/10 rounded-2xl p-6">
                <h3 className="font-serif font-bold text-white text-[18px] mb-6 flex items-center gap-2">
                  <Users size={18} className="text-ndfm-gold"/> Crecimiento de Asistencia
                </h3>
                <div className="h-[300px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                      <XAxis dataKey="month" stroke="rgba(255,255,255,0.3)" fontSize={12} tickLine={false} axisLine={false} />
                      <YAxis stroke="rgba(255,255,255,0.3)" fontSize={12} tickLine={false} axisLine={false} />
                      <Tooltip cursor={{fill: 'rgba(255,255,255,0.05)'}} contentStyle={{backgroundColor: '#211F1A', borderColor: 'rgba(209,171,92,0.3)', borderRadius: '12px'}} />
                      <Bar dataKey="asistencia" fill="#D1AB5C" radius={[4,4,0,0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-ndfm-surface border border-white/10 rounded-2xl p-6">
                <h3 className="font-serif font-bold text-white text-[18px] mb-6 flex items-center gap-2">
                  <Heart size={18} className="text-ndfm-gold"/> Donaciones Estimadas ($)
                </h3>
                <div className="h-[300px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={data}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                      <XAxis dataKey="month" stroke="rgba(255,255,255,0.3)" fontSize={12} tickLine={false} axisLine={false} />
                      <YAxis stroke="rgba(255,255,255,0.3)" fontSize={12} tickLine={false} axisLine={false} />
                      <Tooltip contentStyle={{backgroundColor: '#211F1A', borderColor: 'rgba(209,171,92,0.3)', borderRadius: '12px'}} />
                      <Line type="monotone" dataKey="donaciones" stroke="#D1AB5C" strokeWidth={3} dot={{r: 4, fill: '#D1AB5C'}} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}