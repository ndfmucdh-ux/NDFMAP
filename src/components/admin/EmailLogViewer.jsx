import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Mail, Search, Filter, Clock, User, CheckCircle, XCircle, Sparkles } from "lucide-react";

const DEPT_COLORS = {
  "Adoración": "bg-purple-500/15 text-purple-400",
  "SuperKids": "bg-pink-500/15 text-pink-400",
  "YouthVerse": "bg-blue-500/15 text-blue-400",
  "Matrimonios": "bg-rose-500/15 text-rose-400",
  "Voluntarios": "bg-emerald-500/15 text-emerald-400",
  "Casas de Vida": "bg-teal-500/15 text-teal-400",
  "Pastoral": "bg-amber-500/15 text-amber-400",
  "Eventos": "bg-indigo-500/15 text-indigo-400",
  "General": "bg-white/8 text-white/50",
};

export default function EmailLogViewer() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [deptFilter, setDeptFilter] = useState("all");

  useEffect(() => {
    base44.entities.EmailLog.list("-sent_at", 200).then(data => {
      setLogs(data);
      setLoading(false);
    });
  }, []);

  const filtered = logs.filter(l => {
    if (deptFilter !== "all" && l.department !== deptFilter) return false;
    if (search) {
      const q = search.toLowerCase();
      return l.subject?.toLowerCase().includes(q) || l.sender_email?.toLowerCase().includes(q) || l.recipient_emails?.toLowerCase().includes(q);
    }
    return true;
  });

  const departments = [...new Set(logs.map(l => l.department).filter(Boolean))];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-2">
        <h3 className="font-sans text-[11px] font-bold text-ndfm-gold uppercase tracking-[2px] flex items-center gap-2">
          <Mail size={14} /> Registro de Emails ({filtered.length})
        </h3>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar por asunto, remitente..."
            className="w-full pl-9 pr-4 py-2.5 bg-ndfm-surface border border-white/10 rounded-xl text-white font-sans text-[12px] focus:border-ndfm-gold outline-none" />
        </div>
        <div className="flex gap-2 flex-wrap">
          <button onClick={() => setDeptFilter("all")} className={`font-sans text-[10px] font-bold px-3 py-1.5 rounded-full border transition-all ${deptFilter === "all" ? "bg-ndfm-gold text-ndfm-dark border-ndfm-gold" : "text-white/40 border-white/10"}`}>
            Todos
          </button>
          {departments.map(d => (
            <button key={d} onClick={() => setDeptFilter(d)} className={`font-sans text-[10px] font-bold px-3 py-1.5 rounded-full border transition-all ${deptFilter === d ? "bg-ndfm-gold text-ndfm-dark border-ndfm-gold" : "text-white/40 border-white/10"}`}>
              {d}
            </button>
          ))}
        </div>
      </div>

      {/* Log list */}
      {loading ? (
        <div className="flex justify-center py-10"><div className="w-6 h-6 border-2 border-ndfm-gold/30 border-t-ndfm-gold rounded-full animate-spin" /></div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 bg-ndfm-surface border border-white/5 rounded-2xl">
          <Mail size={32} className="text-white/10 mx-auto mb-3" />
          <p className="font-sans text-[13px] text-white/30">No hay registros de email</p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map(log => (
            <div key={log.id} className="bg-ndfm-surface border border-white/8 rounded-xl p-4 hover:border-white/15 transition-all">
              <div className="flex items-start gap-3">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${log.status === 'sent' ? 'bg-emerald-500/15' : 'bg-red-500/15'}`}>
                  {log.status === 'sent' ? <CheckCircle size={14} className="text-emerald-400" /> : <XCircle size={14} className="text-red-400" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <h4 className="font-sans font-bold text-white text-[13px] truncate">{log.subject}</h4>
                    {log.ai_generated && <Sparkles size={12} className="text-purple-400 shrink-0" />}
                  </div>
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className={`font-sans text-[9px] font-bold px-2 py-0.5 rounded-full ${DEPT_COLORS[log.department] || DEPT_COLORS["General"]}`}>
                      {log.department || 'General'}
                    </span>
                    <span className="font-sans text-[10px] text-white/40 flex items-center gap-1">
                      <User size={10} /> {log.sender_name || log.sender_email}
                    </span>
                    <span className="font-sans text-[10px] text-white/30 flex items-center gap-1">
                      <Clock size={10} /> {log.sent_at ? new Date(log.sent_at).toLocaleString() : 'N/A'}
                    </span>
                  </div>
                  <p className="font-sans text-[11px] text-white/30 mt-1 truncate">Para: {log.recipient_emails}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}