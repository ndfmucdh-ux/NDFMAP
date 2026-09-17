import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { isAdminRole } from "@/lib/roles";
import { Loader2, RefreshCw, CheckCircle, AlertCircle, GraduationCap } from "lucide-react";
import { toast } from "sonner";

/**
 * Admin-only panel to trigger Moodle sync from UCDH University.
 * Shows last sync time, course/category counts, and a sync button.
 */
export default function MoodleSyncPanel() {
  const { user } = useAuth();
  const [syncing, setSyncing] = useState(false);
  const [stats, setStats] = useState({ courses: 0, categories: 0, lastSync: null });
  const [result, setResult] = useState(null);

  const loadStats = async () => {
    try {
      const [courses, cats] = await Promise.all([
        base44.entities.MoodleCourse.list("-last_synced", 500),
        base44.entities.MoodleCategory.list("-last_synced", 500)
      ]);
      setStats({
        courses: courses.length,
        categories: cats.length,
        lastSync: courses[0]?.last_synced || cats[0]?.last_synced || null
      });
    } catch (e) {
      // entity may not exist yet on first load
    }
  };

  useEffect(() => { loadStats(); }, []);

  const handleSync = async () => {
    setSyncing(true);
    setResult(null);
    try {
      const { data } = await base44.functions.invoke("syncMoodleUCDH", {});
      setResult(data);
      if (data.success) {
        toast.success(`Sincronizado: ${data.stats.courses} cursos, ${data.stats.categories} categorías`);
        await loadStats();
      } else {
        toast.error(data.error || "Error sincronizando");
      }
    } catch (e) {
      toast.error("Error: " + (e.message || "desconocido"));
      setResult({ error: e.message });
    }
    setSyncing(false);
  };

  if (!isAdminRole(user)) return null;

  return (
    <section className="py-10 px-4 lg:px-20 bg-[#0d1130] border-t border-white/5">
      <div className="max-w-[1200px] mx-auto">
        <div className="bg-gradient-to-br from-[#764DF0]/15 to-[#023E87]/15 border border-[#764DF0]/30 rounded-2xl p-6 lg:p-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-[#764DF0]/20 border border-[#764DF0]/40 flex items-center justify-center shrink-0">
                <GraduationCap className="text-[#764DF0]" size={22} />
              </div>
              <div>
                <h3 className="font-sans font-extrabold text-white text-[18px] lg:text-[20px] mb-1">
                  Sincronización con Moodle Awaken
                </h3>
                <p className="font-sans text-white/60 text-[13px] leading-relaxed max-w-[520px]">
                  Importa cursos, categorías, instructores y datos de inscripción desde ucdhuniversity.org.
                </p>
                <div className="flex flex-wrap gap-4 mt-3 text-[12px] font-sans">
                  <span className="text-white/50">
                    <strong className="text-[#764DF0]">{stats.courses}</strong> cursos
                  </span>
                  <span className="text-white/50">
                    <strong className="text-[#764DF0]">{stats.categories}</strong> categorías
                  </span>
                  {stats.lastSync && (
                    <span className="text-white/40">
                      Última: {new Date(stats.lastSync).toLocaleString()}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <button
              onClick={handleSync}
              disabled={syncing}
              className="inline-flex items-center gap-2 bg-[#764DF0] hover:bg-[#9c7df5] disabled:opacity-50 disabled:cursor-not-allowed text-white font-sans font-bold text-[13px] px-6 py-3 rounded-full transition-all shrink-0"
            >
              {syncing ? <Loader2 size={16} className="animate-spin" /> : <RefreshCw size={16} />}
              {syncing ? "Sincronizando…" : "Sincronizar Ahora"}
            </button>
          </div>

          {result && result.success && (
            <div className="mt-5 p-4 bg-green-500/10 border border-green-500/30 rounded-xl flex items-start gap-3">
              <CheckCircle className="text-green-400 shrink-0 mt-0.5" size={18} />
              <div className="font-sans text-[12px] text-white/80">
                <strong className="text-green-300">Sincronización exitosa.</strong> {result.stats.courses} cursos, {result.stats.categories} categorías, {result.stats.instructors_total} instructores, {result.stats.enrolled_total} inscripciones.
                {result.stats.errors?.length > 0 && (
                  <div className="mt-1 text-amber-300">{result.stats.errors.length} advertencias.</div>
                )}
              </div>
            </div>
          )}
          {result && result.error && (
            <div className="mt-5 p-4 bg-red-500/10 border border-red-500/30 rounded-xl flex items-start gap-3">
              <AlertCircle className="text-red-400 shrink-0 mt-0.5" size={18} />
              <div className="font-sans text-[12px] text-red-200">
                <strong>Error:</strong> {result.error}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}