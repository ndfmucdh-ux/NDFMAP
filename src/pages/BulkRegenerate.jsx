import { useState, useRef, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { Wand2, Loader2, CheckCircle2, XCircle, Play, Pause, ArrowLeft, AlertTriangle, RotateCcw, Search, ChevronDown } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { isAdminRole } from "@/lib/roles";

// Check if a sermon has the proper 8-section format
function hasProperFormat(summary) {
  if (!summary || summary.trim().length < 300) return false;
  const required = ["Versículo Clave", "Tema Central", "Reflexión", "Aplicación", "Declaración", "Oración"];
  const optional = ["Puntos Clave", "Enseñanzas del Mensaje", "Enseñanza"]; // old or new name
  const found = required.filter(s => summary.includes(s));
  const hasTeachings = optional.some(s => summary.includes(s));
  const hasVerses = summary.includes("Versículos Referenciados") || summary.includes("Versículos");
  return found.length >= 5 && (hasTeachings || hasVerses); // core sections + at least teachings or verses
}

export default function BulkRegenerate({ embedded }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const isAdmin = isAdminRole(user);
  const [sermons, setSermons] = useState([]);
  const [needsFix, setNeedsFix] = useState([]);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [paused, setPaused] = useState(false);
  const pauseRef = useRef(false);
  const stopRef = useRef(false);
  const [log, setLog] = useState([]);
  const [stats, setStats] = useState({ total: 0, success: 0, failed: 0, currentIndex: 0 });
  const logEndRef = useRef(null);
  const [manualSearch, setManualSearch] = useState("");
  const [manualProcessing, setManualProcessing] = useState(null); // sermonId being processed
  const [showManual, setShowManual] = useState(false);

  useEffect(() => {
    if (!isAdmin) { setLoading(false); return; }
    base44.entities.Sermon.list("-created_date", 500).then(all => {
      setSermons(all);
      const bad = all.filter(s => !hasProperFormat(s.ai_summary));
      setNeedsFix(bad);
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [log]);

  if (!isAdmin) {
    return <div className="py-20 text-center"><p className="text-white/50 font-sans">Admin access required</p></div>;
  }

  const addLog = (msg, type = "info") => {
    setLog(prev => [...prev, { msg, type, time: new Date().toLocaleTimeString() }]);
  };

  const runBulk = async () => {
    setRunning(true);
    setPaused(false);
    pauseRef.current = false;
    stopRef.current = false;
    setLog([]);

    const toProcess = needsFix;
    const total = toProcess.length;
    let successCount = 0;
    let failCount = 0;

    setStats({ total, success: 0, failed: 0, currentIndex: 0 });
    addLog(`Found ${total} sermons needing regeneration (out of ${sermons.length} total)`, "info");

    for (let i = 0; i < total; i++) {
      if (stopRef.current) {
        addLog("🛑 Stopped by user.", "warn");
        break;
      }

      while (pauseRef.current) {
        await new Promise(r => setTimeout(r, 500));
      }

      const s = toProcess[i];
      addLog(`[${i + 1}/${total}] Processing: ${s.title}`, "info");

      try {
        const res = await base44.functions.invoke("regenerateSingleSermon", { sermonId: s.id });
        if (res.data?.success) {
          successCount++;
          addLog(`✓ ${s.title} (${res.data.chars} chars)`, "success");
        } else {
          failCount++;
          addLog(`✗ ${s.title}: ${res.data?.error || "Unknown error"}`, "error");
        }
      } catch (err) {
        failCount++;
        addLog(`✗ ${s.title}: ${err.message}`, "error");
      }

      setStats({ total, success: successCount, failed: failCount, currentIndex: i + 1 });

      // Delay between calls to avoid rate limiting
      if (i < total - 1 && !stopRef.current) {
        await new Promise(r => setTimeout(r, 2000));
      }
    }

    addLog(`🎉 Done! ${successCount} regenerated, ${failCount} failed out of ${total}`, "success");
    setRunning(false);
  };

  const togglePause = () => {
    pauseRef.current = !pauseRef.current;
    setPaused(!paused);
    if (pauseRef.current) addLog("⏸️ Paused", "warn");
    else addLog("▶️ Resumed", "info");
  };

  const handleStop = () => {
    stopRef.current = true;
    pauseRef.current = false;
    setPaused(false);
  };

  const regenerateSingle = async (s) => {
    setManualProcessing(s.id);
    addLog(`[Manual] Processing: ${s.title}`, "info");
    try {
      const res = await base44.functions.invoke("regenerateSingleSermon", { sermonId: s.id });
      if (res.data?.success) {
        addLog(`✓ ${s.title} (${res.data.chars} chars)`, "success");
        // Refresh sermons list
        const all = await base44.entities.Sermon.list("-created_date", 500);
        setSermons(all);
        setNeedsFix(all.filter(s2 => !hasProperFormat(s2.ai_summary)));
      } else {
        addLog(`✗ ${s.title}: ${res.data?.error || "Unknown error"}`, "error");
      }
    } catch (err) {
      addLog(`✗ ${s.title}: ${err.message}`, "error");
    }
    setManualProcessing(null);
  };

  const filteredSermons = manualSearch.trim()
    ? sermons.filter(s => s.title?.toLowerCase().includes(manualSearch.toLowerCase()) || s.speaker?.toLowerCase().includes(manualSearch.toLowerCase()))
    : sermons;

  const pct = stats.total > 0 ? Math.round((stats.currentIndex / stats.total) * 100) : 0;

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
              <p className="font-sans text-white/40 text-[12px]">Formato estándar de 8 secciones</p>
            </div>
          </div>

          {/* Status Overview */}
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 size={24} className="animate-spin text-ndfm-gold" />
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-3 mb-6">
              <div className="bg-white/5 border border-white/10 rounded-xl p-3 text-center">
                <p className="font-sans text-[9px] text-white/30 uppercase tracking-wider">Total</p>
                <p className="font-serif font-black text-white text-[24px]">{sermons.length}</p>
              </div>
              <div className="bg-green-500/10 border border-green-500/20 rounded-xl p-3 text-center">
                <p className="font-sans text-[9px] text-green-400/60 uppercase tracking-wider">Formato OK</p>
                <p className="font-serif font-black text-green-400 text-[24px]">{sermons.length - needsFix.length}</p>
              </div>
              <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-3 text-center">
                <p className="font-sans text-[9px] text-amber-400/60 uppercase tracking-wider">Necesitan Fix</p>
                <p className="font-serif font-black text-amber-400 text-[24px]">{needsFix.length}</p>
              </div>
            </div>
          )}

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
          <div className="flex flex-wrap gap-3 mb-6">
            {!running ? (
              <button onClick={runBulk} disabled={loading || needsFix.length === 0}
                className="flex items-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] px-6 py-3 rounded-xl shadow-gold hover:bg-ndfm-gold-light transition-all disabled:opacity-50">
                <Play size={16} /> Regenerar {needsFix.length} Sermones
              </button>
            ) : (
              <>
                <button onClick={togglePause} className="flex items-center gap-2 bg-white/10 border border-white/20 text-white font-sans font-bold text-[13px] px-5 py-3 rounded-xl hover:bg-white/15 transition-all">
                  {paused ? <><Play size={16} /> Reanudar</> : <><Pause size={16} /> Pausar</>}
                </button>
                <button onClick={handleStop} className="flex items-center gap-2 bg-red-500/20 border border-red-500/30 text-red-400 font-sans font-bold text-[13px] px-5 py-3 rounded-xl hover:bg-red-500/30 transition-all">
                  <XCircle size={16} /> Detener
                </button>
              </>
            )}
            {running && (
              <div className="flex items-center gap-2 font-sans text-[12px] text-ndfm-gold">
                <Loader2 size={14} className="animate-spin" /> Procesando...
              </div>
            )}
          </div>

          {/* Manual single-sermon regeneration */}
          <div className="mb-6">
            <button onClick={() => setShowManual(!showManual)} className="flex items-center gap-2 font-sans text-[12px] font-bold text-white/50 hover:text-ndfm-gold transition-colors mb-3">
              <Wand2 size={13} /> Regenerar Individual
              <ChevronDown size={13} className={`transition-transform ${showManual ? "rotate-180" : ""}`} />
            </button>
            {showManual && (
              <div className="bg-black/20 border border-white/10 rounded-2xl p-4">
                <div className="relative mb-3">
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
                  <input
                    value={manualSearch}
                    onChange={(e) => setManualSearch(e.target.value)}
                    placeholder="Buscar sermón por título o predicador..."
                    className="w-full bg-black/30 border border-white/10 rounded-xl pl-9 pr-4 py-2.5 font-sans text-[13px] text-white placeholder:text-white/25 focus:border-ndfm-gold/40 outline-none"
                  />
                </div>
                <div className="max-h-[250px] overflow-y-auto space-y-1.5">
                  {filteredSermons.slice(0, 30).map((s) => {
                    const hasFormat = hasProperFormat(s.ai_summary);
                    const isProcessing = manualProcessing === s.id;
                    return (
                      <div key={s.id} className="flex items-center gap-2 font-sans text-[11px] group">
                        <span className={`w-2 h-2 rounded-full shrink-0 ${hasFormat ? "bg-emerald-400" : "bg-amber-400"}`} />
                        <span className="text-white/60 truncate flex-1">{s.title}</span>
                        <span className="text-white/20 shrink-0">{s.speaker}</span>
                        <button
                          onClick={() => regenerateSingle(s)}
                          disabled={isProcessing || running}
                          className="shrink-0 flex items-center gap-1 bg-ndfm-gold/10 border border-ndfm-gold/20 hover:bg-ndfm-gold/20 text-ndfm-gold font-bold text-[10px] px-2.5 py-1 rounded-lg transition-all disabled:opacity-40"
                        >
                          {isProcessing ? <Loader2 size={10} className="animate-spin" /> : <RotateCcw size={10} />}
                          {isProcessing ? "..." : "Regenerar"}
                        </button>
                      </div>
                    );
                  })}
                  {filteredSermons.length === 0 && <p className="text-white/25 text-center py-4 text-[11px]">No se encontraron sermones</p>}
                  {filteredSermons.length > 30 && <p className="text-white/20 text-center text-[10px] pt-2">Mostrando 30 de {filteredSermons.length} — refina tu búsqueda</p>}
                </div>
              </div>
            )}
          </div>

          {/* Sermons needing fix preview */}
          {!running && needsFix.length > 0 && log.length === 0 && (
            <div className="mb-6">
              <p className="font-sans text-[11px] text-white/30 mb-2 flex items-center gap-1"><AlertTriangle size={11} /> Sermones que necesitan regeneración:</p>
              <div className="max-h-[200px] overflow-y-auto space-y-1 bg-black/20 rounded-xl p-3">
                {needsFix.map((s, i) => (
                  <div key={s.id} className="font-sans text-[11px] text-white/50 flex items-center gap-2">
                    <span className="text-amber-400/50">{i + 1}.</span>
                    <span className="truncate">{s.title}</span>
                    <span className="text-white/20 ml-auto shrink-0">{s.ai_summary ? `${s.ai_summary.length}ch` : "vacío"}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Log */}
          <div className="bg-black/40 border border-white/10 rounded-2xl p-4 max-h-[400px] overflow-y-auto space-y-1.5">
            {log.length === 0 && !loading && (
              <p className="font-sans text-[12px] text-white/25 text-center py-8">
                {needsFix.length === 0 ? "✓ Todos los sermones tienen el formato correcto." : `Presiona "Regenerar" para procesar ${needsFix.length} sermones con formato incompleto.`}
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
            <div ref={logEndRef} />
          </div>
        </div>
      </div>
    </div>
  );
}