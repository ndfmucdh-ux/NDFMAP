import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Radio } from "lucide-react";
import { base44 } from "@/api/base44Client";

/**
 * LiveAlertBanner — Checks if a service is currently live via:
 * 1. Manual toggle: is_live === true on any ServicioSemanal record for today
 * 2. Scheduled window: today's service with live_start_time / live_end_time in ET
 * 3. Fallback: Sunday 10:45AM–1:30PM ET (default if no service record found)
 */

function getETNow() {
  return new Date(new Date().toLocaleString("en-US", { timeZone: "America/New_York" }));
}

function hhmToMins(hhmm) {
  if (!hhmm) return null;
  const [h, m] = hhmm.split(":").map(Number);
  if (isNaN(h) || isNaN(m)) return null;
  return h * 60 + m;
}

function todayStr() {
  const et = getETNow();
  return `${et.getFullYear()}-${String(et.getMonth() + 1).padStart(2, "0")}-${String(et.getDate()).padStart(2, "0")}`;
}

export default function LiveAlertBanner() {
  const navigate = useNavigate();
  const [live, setLive] = useState(false);
  const [serviceTitle, setServiceTitle] = useState("");

  const checkLive = async () => {
    const today = todayStr();
    const et = getETNow();
    const nowMins = et.getHours() * 60 + et.getMinutes();

    try {
      const services = await base44.entities.ServicioSemanal.filter({ date: today }, "-created_date", 20);
      const confirmed = services.filter(s => s.status !== "cancelado" && s.status !== "borrador");

      // Check manual toggle first
      const manualLive = confirmed.find(s => s.is_live === true);
      if (manualLive) {
        setLive(true);
        setServiceTitle(manualLive.sermon_title || manualLive.title || "");
        return;
      }

      // Check scheduled live window
      const scheduled = confirmed.find(s => {
        const start = hhmToMins(s.live_start_time);
        const end = hhmToMins(s.live_end_time);
        return start !== null && end !== null && nowMins >= start && nowMins <= end;
      });
      if (scheduled) {
        setLive(true);
        setServiceTitle(scheduled.sermon_title || scheduled.title || "");
        return;
      }

      // If no services found for today, use Sunday fallback
      if (confirmed.length === 0) {
        const day = et.getDay();
        const isSundayWindow = day === 0 && nowMins >= 645 && nowMins <= 810;
        setLive(isSundayWindow);
        setServiceTitle("");
        return;
      }

      setLive(false);
    } catch {
      // Fallback to Sunday default if entity read fails
      const day = et.getDay();
      const nowM = et.getHours() * 60 + et.getMinutes();
      setLive(day === 0 && nowM >= 645 && nowM <= 810);
    }
  };

  useEffect(() => {
    checkLive();
    const id = setInterval(checkLive, 60000);
    return () => clearInterval(id);
  }, []);

  if (!live) return null;

  return (
    <button
      onClick={() => { navigate("/transmision"); window.scrollTo({ top: 0 }); }}
      className="w-full flex items-center justify-center gap-3 py-3.5 px-4 relative overflow-hidden group active:scale-[0.99] transition-transform"
      style={{
        background: "linear-gradient(90deg, rgba(220,38,38,0.15) 0%, rgba(220,38,38,0.08) 50%, rgba(220,38,38,0.15) 100%)",
        borderBottom: "1px solid rgba(220,38,38,0.2)",
      }}
    >
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: "linear-gradient(90deg, transparent 0%, rgba(239,68,68,0.12) 50%, transparent 100%)",
          animation: "liveSweep 3s ease-in-out infinite",
        }}
      />

      <div className="relative flex items-center gap-2.5 z-10">
        <span className="relative flex h-2.5 w-2.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500" />
        </span>
        <Radio size={14} className="text-red-400" />
        <span className="font-sans text-[12px] font-black text-red-300 uppercase tracking-[2px]">
          EN VIVO AHORA
        </span>
        <span className="font-sans text-[11px] text-white/50 hidden sm:inline truncate max-w-[200px]">
          {serviceTitle ? `— ${serviceTitle}` : "— Toca para unirte"}
        </span>
        <span className="font-sans text-[11px] text-white/50 sm:hidden">
          — Únete →
        </span>
      </div>

      <style>{`
        @keyframes liveSweep {
          0%, 100% { transform: translateX(-100%); }
          50% { transform: translateX(100%); }
        }
      `}</style>
    </button>
  );
}