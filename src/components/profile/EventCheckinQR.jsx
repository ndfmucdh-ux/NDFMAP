import { useState, useEffect, useRef } from "react";
import { QrCode, Check, Zap, Flame, Sparkles } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { motion, AnimatePresence } from "framer-motion";

// Module-level cache to dedupe concurrent status calls across multiple mounts
// of this component on the same page. Prevents hammering the eventCheckin
// endpoint (which hits the per-function rate limit at 5+ rapid calls).
let _statusCache = { ts: 0, promise: null, data: null };
const STATUS_TTL = 30 * 1000; // 30s

function fetchStatusOnce() {
  const now = Date.now();
  if (_statusCache.data && now - _statusCache.ts < STATUS_TTL) {
    return Promise.resolve(_statusCache.data);
  }
  if (_statusCache.promise) return _statusCache.promise;
  _statusCache.promise = base44.functions
    .invoke("eventCheckin", { action: "status" })
    .then(res => {
      _statusCache.data = res.data;
      _statusCache.ts = Date.now();
      _statusCache.promise = null;
      return res.data;
    })
    .catch(err => {
      _statusCache.promise = null;
      return null;
    });
  return _statusCache.promise;
}

export default function EventCheckinQR({ user }) {
  const [status, setStatus] = useState(_statusCache.data);
  const [loading, setLoading] = useState(!_statusCache.data);
  const [checking, setChecking] = useState(false);
  const [result, setResult] = useState(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    if (!user?.email) { setLoading(false); return; }
    fetchStatusOnce().then(data => {
      if (!mountedRef.current) return;
      setStatus(data);
      setLoading(false);
    });
    return () => { mountedRef.current = false; };
  }, [user?.email]);

  const refreshStatus = async () => {
    _statusCache = { ts: 0, promise: null, data: null }; // bust cache
    const data = await fetchStatusOnce();
    if (mountedRef.current) setStatus(data);
  };

  const doCheckin = async () => {
    setChecking(true);
    try {
      const res = await base44.functions.invoke("eventCheckin", { action: "checkin" });
      setResult(res.data);
      if (res.data?.success || res.data?.already_checked_in) {
        await refreshStatus();
      }
      if (res.data?.success) {
        setTimeout(() => mountedRef.current && setResult(null), 5000);
      }
    } catch (err) {
      setResult({ error: true, message: "No se pudo registrar ahora. Intenta de nuevo." });
    } finally {
      setChecking(false);
    }
  };

  const qrData = JSON.stringify({
    type: "ndfm_checkin",
    email: user.email,
    name: user.full_name || user.email,
    ts: Date.now()
  });

  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(qrData)}&bgcolor=ffffff&color=171411`;

  if (loading) {
    return (
      <div className="border-t border-white/10 pt-6 mt-8">
        <div className="flex justify-center py-6"><div className="w-5 h-5 border-2 border-ndfm-gold/30 border-t-ndfm-gold rounded-full animate-spin" /></div>
      </div>
    );
  }

  const alreadyCheckedIn = status?.checked_in;

  return (
    <div className="border-t border-white/10 pt-6 mt-8">
      <h3 className="font-serif font-bold text-white text-[16px] mb-2 flex items-center gap-2">
        <QrCode size={18} className="text-ndfm-gold" /> Check-In de Asistencia
      </h3>
      <p className="font-sans text-[11px] text-white/40 mb-4">
        {alreadyCheckedIn ? "Ya registraste tu asistencia hoy ✓" : "Presiona para registrar tu asistencia al llegar"}
      </p>

      {/* QR Code */}
      <div className="flex flex-col items-center gap-4">
        <div className={`notranslate p-3 rounded-2xl border-2 transition-all ${alreadyCheckedIn ? 'bg-green-500/10 border-green-500/30' : 'bg-white border-ndfm-gold/30 hover:shadow-gold'}`} translate="no">
          <img src={qrUrl} alt="QR Check-in" className="w-[130px] h-[130px]" />
        </div>

        {/* Check-in Button */}
        {!alreadyCheckedIn ? (
          <button onClick={doCheckin} disabled={checking}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-ndfm-gold to-amber-500 text-ndfm-dark font-sans font-black text-[14px] uppercase tracking-wider shadow-gold hover:brightness-110 disabled:opacity-50 flex items-center justify-center gap-2 transition-all">
            {checking ? (
              <div className="w-5 h-5 border-2 border-ndfm-dark border-t-transparent rounded-full animate-spin" />
            ) : (
              <><Zap size={16} /> Registrar Asistencia</>
            )}
          </button>
        ) : (
          <div className="w-full py-3 rounded-xl bg-green-500/15 border border-green-500/30 text-center">
            <p className="font-sans font-bold text-green-400 text-[13px] flex items-center justify-center gap-2">
              <Check size={16} /> Asistencia Registrada Hoy
            </p>
          </div>
        )}

        {/* Streak */}
        {(status?.streak || 0) > 0 && (
          <div className="flex items-center gap-2 bg-orange-500/10 border border-orange-500/20 px-4 py-2 rounded-full">
            <Flame size={14} className="text-orange-400" />
            <span className="font-sans text-[11px] font-bold text-orange-400">Racha: {status.streak} asistencias consecutivas</span>
          </div>
        )}
      </div>

      {/* Celebration Result */}
      <AnimatePresence>
        {result?.success && (
          <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
            className="mt-4 bg-gradient-to-r from-ndfm-gold/20 to-amber-500/10 border border-ndfm-gold/40 rounded-2xl p-4 text-center">
            <div className="flex items-center justify-center gap-2 mb-1">
              <Sparkles size={16} className="text-ndfm-gold" />
              <span className="font-serif font-bold text-ndfm-gold text-[16px]">+{result.points_earned} Puntos de Fe</span>
            </div>
            <p className="font-sans text-[11px] text-white/50">{result.message}</p>
          </motion.div>
        )}
      </AnimatePresence>

      {result?.already_checked_in && (
        <p className="mt-3 font-sans text-[11px] text-amber-400 text-center">{result.message}</p>
      )}
    </div>
  );
}