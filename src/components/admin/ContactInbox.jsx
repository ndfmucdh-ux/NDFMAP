import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { CheckCircle2, Mail, MessageSquare } from "lucide-react";

export default function ContactInbox() {
  const [records, setRecords] = useState([]);
  useEffect(() => { base44.entities.ContactMessage.list("-created_date", 100).then(setRecords); }, []);
  const updateStatus = async (record, status) => {
    const updated = await base44.entities.ContactMessage.update(record.id, { status });
    setRecords(items => items.map(item => item.id === updated.id ? updated : item));
  };
  if (!records.length) return <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-8 text-center"><MessageSquare className="mx-auto mb-3 text-ndfm-gold" /><h3 className="font-serif text-xl font-bold text-white">Sin mensajes pendientes</h3><p className="mt-2 font-sans text-sm text-white/60">Los mensajes de contacto y oración aparecerán aquí.</p></div>;
  return <div className="space-y-3">{records.map(record => <article key={record.id} className="rounded-2xl border border-white/10 bg-white/[0.03] p-5"><div className="flex items-start justify-between gap-3"><div><p className="font-sans text-xs font-bold uppercase tracking-wider text-ndfm-gold">{record.type === "prayer" ? "Oración" : "Contacto"}</p><h3 className="mt-1 font-serif text-lg font-bold text-white">{record.name || "Sin nombre"}</h3><p className="mt-1 font-sans text-sm text-white/60">{record.email || record.phone || "Sin datos de contacto"}</p></div><span className="rounded-full bg-white/10 px-3 py-1 font-sans text-xs font-bold text-white/70">{record.status}</span></div><p className="mt-4 font-serif leading-7 text-white/85">{record.message}</p><div className="mt-4 flex flex-wrap gap-2">{["pending", "contacted", "resolved"].map(status => <button key={status} onClick={() => updateStatus(record, status)} aria-pressed={record.status === status} className={`min-h-11 rounded-xl px-3 font-sans text-xs font-bold transition-colors ${record.status === status ? "bg-ndfm-gold text-ndfm-dark" : "bg-white/5 text-white/70 hover:bg-white/10"}`}>{status === "resolved" ? <CheckCircle2 className="mr-1 inline h-3 w-3" /> : <Mail className="mr-1 inline h-3 w-3" />}{status}</button>)}</div></article>)}</div>;
}