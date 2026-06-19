import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { CheckCircle, XCircle, Save, Calendar } from "lucide-react";
import { toast } from "sonner";

export default function CasaAttendance({ casa }) {
  const [members, setMembers] = useState([]);
  const [classes, setClasses] = useState([]);
  const [records, setRecords] = useState([]);
  const [selectedClass, setSelectedClass] = useState(null);
  const [attendance, setAttendance] = useState({});
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      base44.entities.CasaMiembro.filter({ casa_id: casa.id }, "name", 200),
      base44.entities.CasaClase.filter({ casa_id: casa.id }, "-date", 100),
      base44.entities.CasaAsistencia.filter({ casa_id: casa.id }, "-date", 500),
    ]).then(([m, c, r]) => {
      setMembers(m.filter(x => x.status === "activo"));
      setClasses(c);
      setRecords(r);
      setLoading(false);
    });
  }, [casa.id]);

  const selectClass = (cls) => {
    setSelectedClass(cls);
    const existing = records.filter(r => r.clase_id === cls.id);
    const att = {};
    members.forEach(m => {
      const rec = existing.find(r => r.member_id === m.id);
      att[m.id] = rec ? rec.present : false;
    });
    setAttendance(att);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      // Delete old records for this class, then create new ones
      const old = records.filter(r => r.clase_id === selectedClass.id);
      await Promise.all(old.map(r => base44.entities.CasaAsistencia.delete(r.id)));

      const newRecords = members.map(m => ({
        casa_id: casa.id,
        casa_leader_email: casa.leader_email || "",
        clase_id: selectedClass.id,
        clase_title: selectedClass.title,
        date: selectedClass.date,
        member_id: m.id,
        member_name: m.name,
        present: !!attendance[m.id],
      }));
      await base44.entities.CasaAsistencia.bulkCreate(newRecords);

      const refreshed = await base44.entities.CasaAsistencia.filter({ casa_id: casa.id }, "-date", 500);
      setRecords(refreshed);
      toast.success("Asistencia guardada.");
    } catch (e) {
      console.error(e);
      toast.error("No se pudo guardar la asistencia. Intenta de nuevo.");
    }
    setSaving(false);
  };

  // Attendance stats per member
  const memberStats = members.map(m => {
    const attended = records.filter(r => r.member_id === m.id && r.present).length;
    const total = classes.filter(c => c.status === "completada").length || 1;
    return { ...m, attended, total, pct: Math.round((attended / total) * 100) };
  });

  if (loading) return <div className="flex justify-center p-8"><div className="w-6 h-6 border-2 border-ndfm-gold border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div>
      <h3 className="font-serif font-bold text-white text-[18px] mb-4">Asistencia por Clase</h3>

      {/* Class Selector */}
      <div className="flex gap-2 overflow-x-auto pb-3 mb-4">
        {classes.map(c => (
          <button key={c.id} onClick={() => selectClass(c)}
            className={`shrink-0 px-3 py-2 rounded-xl font-sans text-[11px] font-bold border transition-all ${selectedClass?.id === c.id ? "bg-ndfm-gold text-ndfm-dark border-ndfm-gold" : "bg-white/5 text-white/40 border-white/5 hover:border-ndfm-gold/30"}`}>
            <Calendar size={10} className="inline mr-1" />{c.date} — {c.title}
          </button>
        ))}
      </div>

      {/* Take Attendance */}
      {selectedClass ? (
        <div className="bg-ndfm-surface border border-white/10 rounded-2xl p-4 mb-6">
          <h4 className="font-sans font-bold text-white text-[14px] mb-3">{selectedClass.title} — {selectedClass.date}</h4>
          <div className="space-y-2">
            {members.map(m => (
              <button key={m.id} onClick={() => setAttendance({...attendance, [m.id]: !attendance[m.id]})}
                className={`w-full flex items-center gap-3 p-3 rounded-xl border transition-all ${attendance[m.id] ? "bg-green-500/10 border-green-500/30" : "bg-black/20 border-white/5"}`}>
                {attendance[m.id] ? <CheckCircle size={18} className="text-green-400 shrink-0" /> : <XCircle size={18} className="text-white/20 shrink-0" />}
                <span className="font-sans font-bold text-white text-[13px]">{m.name}</span>
                <span className="font-sans text-[10px] text-white/30 ml-auto">{m.role}</span>
              </button>
            ))}
          </div>
          <button onClick={handleSave} disabled={saving} className="w-full mt-4 py-3 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] rounded-xl flex items-center justify-center gap-2 disabled:opacity-40">
            <Save size={14} /> {saving ? "Guardando..." : "Guardar Asistencia"}
          </button>
        </div>
      ) : (
        <p className="text-white/30 font-sans text-[13px] mb-6">Selecciona una clase arriba para tomar asistencia.</p>
      )}

      {/* Member Stats */}
      <h4 className="font-sans font-bold text-white/50 text-[12px] uppercase tracking-wider mb-3">Historial por Miembro</h4>
      <div className="space-y-2">
        {memberStats.map(m => (
          <div key={m.id} className="bg-black/20 border border-white/5 rounded-xl p-3 flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-ndfm-gold/15 flex items-center justify-center shrink-0">
              <span className="font-sans text-[11px] font-bold text-ndfm-gold">{m.name?.charAt(0)}</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-sans font-bold text-white text-[12px] truncate">{m.name}</p>
              <div className="w-full h-1.5 bg-white/5 rounded-full mt-1">
                <div className="h-full bg-ndfm-gold rounded-full transition-all" style={{ width: `${m.pct}%` }} />
              </div>
            </div>
            <span className="font-sans font-bold text-[11px] text-ndfm-gold shrink-0">{m.attended}/{m.total} ({m.pct}%)</span>
          </div>
        ))}
      </div>
    </div>
  );
}