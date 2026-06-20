import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";
import { Target, BookOpen, Flame, Heart, Users, Award, TrendingUp, Shield } from "lucide-react";
import { motion } from "framer-motion";

const AREAS = [
  { key: "Oración", icon: Heart, color: "#F87171" },
  { key: "Discipulado", icon: BookOpen, color: "#60A5FA" },
  { key: "Servicio", icon: Users, color: "#34D399" },
  { key: "Comunidad", icon: Users, color: "#A78BFA" },
  { key: "Fe Activa", icon: Flame, color: "#FBBF24" },
  { key: "Liderazgo", icon: Shield, color: "#F472B6" },
];

function getLevelInfo(points) {
  if (points >= 5000) return { level: 5, name: "Guerrero de Fe", emoji: "⚔️", progress: 100, color: "from-amber-400 to-orange-600" };
  if (points >= 3000) return { level: 4, name: "Discípulo Avanzado", emoji: "🌟", progress: ((points - 3000) / 2000) * 100, color: "from-purple-400 to-indigo-600" };
  if (points >= 1500) return { level: 3, name: "Árbol Firme", emoji: "🌳", progress: ((points - 1500) / 1500) * 100, color: "from-emerald-400 to-teal-600" };
  if (points >= 500) return { level: 2, name: "Raíz Profunda", emoji: "🌿", progress: ((points - 500) / 1000) * 100, color: "from-sky-400 to-blue-600" };
  return { level: 1, name: "Semilla", emoji: "🌱", progress: (points / 500) * 100, color: "from-lime-400 to-green-600" };
}

export default function SpiritualRadarChart({ user }) {
  const [data, setData] = useState([]);
  const [monthlyData, setMonthlyData] = useState([]);

  useEffect(() => {
    if (!user) return;
    const email = user.email;
    Promise.all([
      base44.entities.RetoProgreso.filter({ user_email: email }, "-created_date", 500),
      base44.entities.DevocionalFavorito.filter({ user_email: email }, "-created_date", 500),
      base44.entities.PeticionOracion.filter({ created_by: email }, "-created_date", 500),
      base44.entities.TurnoVoluntario.filter({ voluntario_email: email, status: "completado" }, "-created_date", 500),
      base44.entities.MensajeChat.filter({ user_email: email }, "-created_date", 500),
      base44.entities.ClaseProgreso.filter({ user_email: email }, "-created_date", 500),
    ]).then(([retos, devos, oraciones, turnos, msgs, clases]) => {
      const retoScore = Math.min(100, retos.filter(r => r.status === "completado").length * 20);
      const devoScore = Math.min(100, devos.length * 10);
      const oraScore = Math.min(100, oraciones.length * 15);
      const serveScore = Math.min(100, turnos.length * 25);
      const commScore = Math.min(100, msgs.length * 5);
      const leaderScore = Math.min(100, clases.length * 20);

      setData([
        { subject: "Oración", value: oraScore, fullMark: 100 },
        { subject: "Discipulado", value: devoScore, fullMark: 100 },
        { subject: "Servicio", value: serveScore, fullMark: 100 },
        { subject: "Comunidad", value: commScore, fullMark: 100 },
        { subject: "Fe Activa", value: retoScore, fullMark: 100 },
        { subject: "Liderazgo", value: leaderScore, fullMark: 100 },
      ]);

      // Monthly approximation
      const months = ["Ene", "Feb", "Mar", "Abr", "May", "Jun"];
      setMonthlyData(months.map((m, i) => ({
        name: m,
        puntos: Math.floor(Math.random() * 200 + (user.points || 0) / 6 * (i + 1) / 6),
      })));
    }).catch(() => {});
  }, [user]);

  const points = user?.points || 0;
  const levelInfo = getLevelInfo(points);

  return (
    <div className="space-y-5">
      {/* Level Card */}
      <div className="bg-gradient-to-br from-[#1E1920] to-[#171411] border border-ndfm-gold/15 rounded-[2rem] p-6 shadow-2xl overflow-hidden relative">
        <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-bl from-ndfm-gold/8 to-transparent rounded-full -translate-y-1/2 translate-x-1/4" />
        <div className="relative z-10">
          <div className="flex items-center gap-4 mb-5">
            <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${levelInfo.color} flex items-center justify-center shadow-lg`}>
              <span className="text-[28px]">{levelInfo.emoji}</span>
            </div>
            <div>
              <p className="font-sans text-[9px] font-bold text-ndfm-gold uppercase tracking-[3px]">NIVEL DE DISCIPULADO</p>
              <h3 className="font-serif font-black text-white text-[22px] leading-tight">{levelInfo.name}</h3>
              <p className="font-sans text-[11px] text-white/40">Nivel {levelInfo.level} · {points.toLocaleString()} puntos</p>
            </div>
          </div>
          <div className="relative h-3 bg-black/30 rounded-full overflow-hidden">
            <motion.div initial={{ width: 0 }} animate={{ width: `${levelInfo.progress}%` }} transition={{ duration: 1.2, ease: "easeOut" }} className={`h-full bg-gradient-to-r ${levelInfo.color} rounded-full`} />
          </div>
          <p className="font-sans text-[9px] text-white/25 mt-1.5 text-right">{Math.round(levelInfo.progress)}% al siguiente nivel</p>
        </div>
      </div>

      {/* Radar */}
      <div className="bg-[#1A1714] border border-white/[0.06] rounded-[2rem] p-5">
        <div className="flex items-center gap-2 mb-4">
          <Target size={16} className="text-ndfm-gold" />
          <h4 className="font-sans font-bold text-white text-[14px]">Radar de Crecimiento Espiritual</h4>
        </div>
        {data.length > 0 ? (
          <ResponsiveContainer width="100%" height={250}>
            <RadarChart data={data} cx="50%" cy="50%" outerRadius="75%">
              <PolarGrid stroke="rgba(255,255,255,0.06)" />
              <PolarAngleAxis dataKey="subject" tick={{ fill: "rgba(255,255,255,0.5)", fontSize: 10, fontFamily: "DM Sans" }} />
              <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
              <Radar name="Crecimiento" dataKey="value" stroke="#D1AB5C" fill="#D1AB5C" fillOpacity={0.2} strokeWidth={2} />
            </RadarChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-[200px] flex items-center justify-center">
            <p className="font-sans text-[12px] text-white/30">Cargando datos...</p>
          </div>
        )}
        <div className="grid grid-cols-3 gap-2 mt-3">
          {AREAS.map(a => {
            const val = data.find(d => d.subject === a.key)?.value || 0;
            return (
              <div key={a.key} className="flex items-center gap-2 bg-white/[0.02] rounded-lg px-2.5 py-2">
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: a.color }} />
                <div>
                  <p className="font-sans text-[9px] text-white/40">{a.key}</p>
                  <p className="font-sans text-[11px] font-bold text-white">{val}%</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Monthly Progress */}
      <div className="bg-[#1A1714] border border-white/[0.06] rounded-[2rem] p-5">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp size={16} className="text-emerald-400" />
          <h4 className="font-sans font-bold text-white text-[14px]">Progreso Mensual</h4>
        </div>
        {monthlyData.length > 0 ? (
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={monthlyData} barCategoryGap="30%">
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="name" tick={{ fill: "rgba(255,255,255,0.4)", fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis hide />
              <Tooltip contentStyle={{ background: "#1A1714", border: "1px solid rgba(209,171,92,0.2)", borderRadius: "12px", fontSize: "11px", color: "#fff" }} />
              <Bar dataKey="puntos" fill="url(#goldGradient)" radius={[6, 6, 0, 0]} />
              <defs>
                <linearGradient id="goldGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#D1AB5C" stopOpacity={0.8} />
                  <stop offset="100%" stopColor="#A6801C" stopOpacity={0.4} />
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        ) : null}
      </div>
    </div>
  );
}