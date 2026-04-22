import { useState, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { Wand2, Loader2, CheckCircle2, XCircle, Play, Pause, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function BulkRegenerate({ embedded }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const isAdmin = ["admin", "super_admin", "master_admin"].includes(user?.role);
  const [running, setRunning] = useState(false);
  const [paused, setPaused] = useState(false);
  const pauseRef = useRef(false);
  const [log, setLog] = useState([]);
  const [stats, setStats] = useState({ total: 0, success: 0, failed: 0, currentIndex: 0 });

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-ndfm-dark flex items-center justify-center">
        <p className="text-white/50 font-sans">Admin access required</p>
      </div>
    );
  }

  const addLog = (msg, type = "info") => {
    setLog(prev => [...prev, { msg, type, time: new Date().toLocaleTimeString() }]);
  };

  const runBulk = async () => {
    setRunning(true);
    setPaused(false);
    pauseRef.current = false;
    setLog([]);
    setStats({ total: 0, success: 0, failed: 0, currentIndex: 0 });

    const BATCH_SIZE = 1;
    const SPEAKERS = ["Danny Soria", "Rafael Mojica"];
    let startIndex = 0;
    let totalSermons = 999;
    let successCount = 0;
    let failCount = 0;

    addLog(`Starting bulk regeneration for: ${SPEAKERS.join(", ")}`, "info");

    while (startIndex < totalSermons) {
      if (pauseRef.current) {
        addLog("⏸️ Paused by user. Click Resume to continue.", "warn");
        while (pauseRef.current) {
          await new Promise(r => setTimeout(r, 500));
        }
        addLog("▶️ Resuming...", "info");
      }

      try {
        addLog(`Processing sermons ${startIndex + 1}-${startIndex + BATCH_SIZE}...`, "info");
        
        const res = await base44.functions.invoke("bulkRegenerateSermons", {
          speakers: SPEAKERS,
          maxCount: BATCH_SIZE,
          startIndex,
          batchSize: BATCH_SIZE,
          model: "claude_sonnet_4_6"
        });

        const data = res.data;
        totalSermons = data.total;
        successCount += data.success;
        failCount += data.failed;

        data.processed?.forEach(p => {
          addLog(`✓ ${p.title} (${p.chars} chars)`, "success");
        });
        data.errors?.forEach(e => {
          addLog(`✗ ${e.title}: ${e.error}`, "error");
        });

        setStats({ total: totalSermons, success: successCount, failed: failCount, currentIndex: startIndex + BATCH_SIZE });
        startIndex += BATCH_SIZE;

        // Small delay between calls
        if (startIndex < totalSermons) {
          await new Promise(r => setTimeout(r, 1000));
        }
      } catch (err) {
        addLog(`Error in batch: ${err.message}. Retrying in 5s...`, "error");
        failCount += BATCH_SIZE;
        setStats(prev => ({ ...prev, failed: failCount }));
        await new Promise(r => setTimeout(r, 5000));
        // Don't advance startIndex — retry same batch
      }
    }

    addLog(`🎉 Done! ${successCount} regenerated, ${failCount} failed out of ${totalSermons}`, "success");
    setRunning(false);
  };

  const togglePause = () => {
    pauseRef.current = !pauseRef.current;
    setPaused(!paused);
  };

  const pct = stats.total > 0 ? Math.round((stats.currentIndex / stats.total) * 100) : 0;

  const Wrapper = embedded ? "div" : "div";

  return (
    <div className={embedded ? "" : "min-h-screen bg-ndfm-dark p-4 sm:p-8"}>
      <div className={embedded ? "" : "max-w-[700px] mx-auto"}>
        {!embedded && (
          <button onClick={() => navigate(-1)} className="flex items-center gap-2 font-sans text-[12px] text-white/40 hover:text-ndfm-gold mb-6">
            <ArrowLeft size={14} /> Volver
          </button>
        )}

        <div className="bg-ndfm-surface border border-ndfm-gold/20 rounded-3xl p-6 sm:p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-2xl bg-ndfm-gold/15 flex items-center justify-center">
              <Wand2 size={22} className="text-ndfm-gold" />
            </div>
            <div>
              <h1 className="font-serif font-bold text-white text-[22px]">Regenerar Resúmenes IA</h1>
              <p className="font-sans text-white/40 text-[12px]">Ap. Danny Soria + Ap. Rafael Mojica</p>
            </div>
          </div>

          {/* Progress */}
          {stats.total > 0 && (
            <div className="mb-6">
              <div className="flex justify-between items-center mb-2">
                <span className="font-sans text-[11px] text-white/50">{stats.currentIndex} / {stats.total} sermones</span>
                <span className="font-sans text-[11px] text-ndfm-gold font-bold">{pct}%</span>
              </div>
              <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-ndfm-gold to-amber-400 rounded-full transition-all duration-500" style={{ width: `${pct}%` }} />
              </div>
              <div className="flex gap-4 mt-3">
                <span className="flex items-center gap-1 font-sans text-[11px] text-emerald-400"><CheckCircle2 size={12} /> {stats.success} éxitos</span>
                <span className="flex items-center gap-1 font-sans text-[11px] text-red-400"><XCircle size={12} /> {stats.failed} errores</span>
              </div>
            </div>
          )}

          {/* Controls */}
          <div className="flex gap-3 mb-6">
            {!running ? (
              <button onClick={runBulk} className="flex items-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] px-6 py-3 rounded-xl shadow-gold hover:bg-ndfm-gold-light transition-all">
                <Play size={16} /> Iniciar Regeneración
              </button>
            ) : (
              <button onClick={togglePause} className="flex items-center gap-2 bg-white/10 border border-white/20 text-white font-sans font-bold text-[13px] px-6 py-3 rounded-xl hover:bg-white/15 transition-all">
                {paused ? <><Play size={16} /> Reanudar</> : <><Pause size={16} /> Pausar</>}
              </button>
            )}
            {running && (
              <div className="flex items-center gap-2 font-sans text-[12px] text-ndfm-gold">
                <Loader2 size={14} className="animate-spin" /> Procesando...
              </div>
            )}
          </div>

          {/* Log */}
          <div className="bg-black/40 border border-white/10 rounded-2xl p-4 max-h-[400px] overflow-y-auto space-y-1.5">
            {log.length === 0 && (
              <p className="font-sans text-[12px] text-white/25 text-center py-8">
                Presiona "Iniciar" para regenerar todos los resúmenes con el formato completo de 8 secciones.
              </p>
            )}
            {log.map((l, i) => (
              <div key={i} className={`font-sans text-[11px] leading-snug flex gap-2 ${
                l.type === "success" ? "text-emerald-400" :
                l.type === "error" ? "text-red-400" :
                l.type === "warn" ? "text-amber-400" :
                "text-white/50"
              }`}>
                <span className="text-white/20 shrink-0">{l.time}</span>
                <span>{l.msg}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}