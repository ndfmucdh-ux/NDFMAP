import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { CheckCircle, Send } from "lucide-react";
import NativeSelect from "@/components/ui/NativeSelect";
import useTx from "@/components/conectar/useTx";

const DEPARTMENTS = [
  "Adoración y Música", "Nación Kids (0–10 años)", "Generación de Fe (11–13 años)", "Next Gen (14–21 años)",
  "Next Level (21–29 años)", "K-Mens", "K-Womens", "Ujieres y Bienvenida", "Transmisión y Media",
  "Casas de Vida (Liderazgo)", "Aún no estoy seguro(a)",
];
const FIELD = "w-full rounded-xl border border-calm-line bg-calm-bg px-4 py-3 font-body text-sm text-calm-ink outline-none focus:border-[#D9B972]";

export default function ContactForm() {
  const tx = useTx();
  const [form, setForm] = useState({ nombre: "", email: "", telefono: "", mensaje: "", department: "" });
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const set = key => e => setForm({ ...form, [key]: e.target.value });

  const submit = async () => {
    const email = form.email.trim().toLowerCase();
    if (!form.nombre.trim() || !/^\S+@\S+\.\S+$/.test(email)) { setError(tx("Ingresa tu nombre y un correo válido.", "Enter your name and a valid email.")); return; }
    if (sessionStorage.getItem(`ndfm-contact:${email}`)) { setSent(true); return; }
    setSubmitting(true); setError("");
    try {
      await base44.entities.ContactMessage.create({ name: form.nombre.trim(), email, phone: form.telefono.trim(), type: "contact", message: [form.department, form.mensaje.trim()].filter(Boolean).join(" — ") || "Solicita información sobre Nación de Fe Michigan.", status: "pending" });
      sessionStorage.setItem(`ndfm-contact:${email}`, "sent");
      setSent(true);
    } catch {
      setError(tx("No pudimos enviar tus datos. Inténtalo de nuevo.", "We could not send your details. Please try again."));
    }
    setSubmitting(false);
  };

  if (sent) return (
    <div role="status" className="rounded-2xl border bg-calm-paper p-8 text-center" style={{ borderColor: "rgba(217,185,114,0.35)" }}>
      <CheckCircle size={36} strokeWidth={1.3} className="mx-auto text-[#D9B972]" />
      <h3 className="mt-3 font-display text-2xl text-calm-ink">{tx("¡Gracias por escribirnos!", "Thank you for reaching out!")}</h3>
      <p className="mt-1 font-body text-sm text-calm-muted">{tx("Nuestro equipo se pondrá en contacto contigo pronto.", "Our team will contact you soon.")}</p>
    </div>
  );

  return (
    <div className="space-y-3 rounded-2xl border bg-calm-paper p-5" style={{ borderColor: "rgba(217,185,114,0.35)" }}>
      <input className={FIELD} value={form.nombre} onChange={set("nombre")} placeholder={tx("Nombre y apellido *", "Full name *")} />
      <div className="grid gap-3 sm:grid-cols-2">
        <input className={FIELD} type="email" value={form.email} onChange={set("email")} placeholder="Email *" />
        <input className={FIELD} value={form.telefono} onChange={set("telefono")} placeholder={tx("Teléfono", "Phone")} />
      </div>
      <NativeSelect value={form.department} onChange={set("department")} className={FIELD}>
        <option value="">{tx("¿En qué área te gustaría servir? (opcional)", "Where would you like to serve? (optional)")}</option>
        {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
      </NativeSelect>
      <textarea className={FIELD} rows={3} value={form.mensaje} onChange={set("mensaje")} placeholder={tx("¿Cómo nos conociste o en qué podemos ayudarte?", "How did you find us, or how can we help?")} />
      {error && <p role="alert" className="font-body text-sm text-red-600">{error}</p>}
      <button onClick={submit} disabled={submitting} className="btn-primary w-full disabled:opacity-50"><Send size={16} />{submitting ? tx("Enviando…", "Sending…") : tx("Enviar mis datos", "Send my details")}</button>
    </div>
  );
}