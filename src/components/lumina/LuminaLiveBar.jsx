import { useState, useEffect } from "react";
import { Radio, Clock, Users, ChevronRight } from "lucide-react";
import { format, differenceInMinutes } from "date-fns";

export default function LuminaLiveBar({ services }) {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(t);
  }, []);

  const todayStr = format(now, "yyyy-MM-dd");
  const todayServices = services.filter(s => s.date === todayStr && s.status !== "cancelado");

  if (todayServices.length === 0) return null;

  const nextService = todayServices[0];
  const serviceHour = parseInt((nextService.time || "11:00").split(":")[0]) || 11;
  const serviceDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), serviceHour, 0);
  const minsUntil = differenceInMinutes(serviceDate, now);
  const isLive = minsUntil <= 0 && minsUntil > -120;

  return (
    <div className={`rounded-2xl p-4 flex items-center gap-4 border ${isLive ? "bg-gradient-to-r from-red-500/15 to-orange-500/10 border-red-500/25" : "bg-gradient-to-r from-ndfm-gold/10 to-amber-500/5 border-ndfm-gold/20"}`}>
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${isLive ? "bg-red-500/20" : "bg-ndfm-gold/15"}`}>
        {isLive ? <Radio size={20} className="text-red-400 animate-pulse" /> : <Clock size={20} className="text-ndfm-gold" />}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5">
          {isLive && <span className="font-sans text-[9px] font-black tracking-[2px] text-red-400 uppercase bg-red-500/20 px-2 py-0.5 rounded-full">● EN VIVO</span>}
          <h4 className="font-sans text-[13px] font-bold text-white truncate">{nextService.title}</h4>
        </div>
        <p className="font-sans text-[11px] text-white/40">
          {isLive ? "Celebración en progreso" : minsUntil <= 60 ? `Comienza en ${minsUntil} min` : `Hoy a las ${nextService.time}`}
          {nextService.preacher_name && ` · ${nextService.preacher_name}`}
        </p>
      </div>
      {nextService.run_of_show?.length > 0 && (
        <span className="font-sans text-[9px] text-white/30 bg-white/5 px-2 py-1 rounded-lg shrink-0">
          {nextService.run_of_show.length} elementos
        </span>
      )}
    </div>
  );
}