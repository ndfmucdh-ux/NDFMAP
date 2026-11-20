import { useState } from "react";
import { Calendar, MapPin, CheckCircle } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import useNextWelcomeClass from "@/hooks/useNextWelcomeClass";
import useTx from "@/components/conectar/useTx";

const GOLD_BORDER = { borderColor: "rgba(217,185,114,0.35)" };
const FIELD = "w-full rounded-xl border border-calm-line bg-calm-bg px-4 py-3 font-body text-sm text-calm-ink outline-none focus:border-[#D9B972]";

export default function WelcomeClassTab() {
  const tx = useTx();
  const { data: nextClass } = useNextWelcomeClass();
  const [form, setForm] = useState({ name: "", email: "", phone: "" });
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const set = key => e => setForm({ ...form, [key]: e.target.value });

  const submit = async () => {
    setBusy(true);
    try {
      await base44.entities.InscripcionClase.create({ user_name: form.name, user_email: form.email, phone: form.phone, date: nextClass?.date || "" });
      toast.success(nextClass ? tx("¡Inscripción confirmada! Te esperamos.", "Registration confirmed! See you there.") : tx("¡Listo! Te avisaremos cuando se anuncie la próxima clase.", "Done! We will let you know when the next class is announced."));
      setDone(true);
    } catch {
      toast.error(tx("No se pudo completar la inscripción.", "Registration could not be completed."));
    }
    setBusy(false);
  };

  const when = nextClass ? [nextClass.date, nextClass.time].filter(Boolean).join(" · ") : tx("Nueva clase muy pronto", "New class coming soon");
  return (
    <div className="mx-auto max-w-3xl space-y-8 px-4 pb-6 pt-6 lg:px-10">
      <section>
        <h2 className="font-display text-2xl text-[#D9B972]">{tx("¿De qué trata la clase?", "What is the class about?")}</h2>
        <p className="mt-2 font-body text-sm leading-relaxed text-calm-muted">{tx("Primeros Pasos es una sesión íntima para conocer la visión, los valores y el corazón detrás de nuestra casa. Sin presión: solo ven, pregunta y siéntete en familia.", "First Steps is an intimate session to learn the vision, values and heart behind our church. No pressure: just come, ask and feel at home.")}</p>
      </section>

      <section className="space-y-3">
        {[{ Icon: Calendar, title: when, sub: nextClass ? nextClass.title : tx("Anunciaremos la próxima fecha aquí.", "We will announce the next date here."), href: "/calendario" },
          { Icon: MapPin, title: nextClass?.location || "Nación de Fe Michigan", sub: "1601 Arboretum Dr SE 304, Grand Rapids, MI 49546", href: "https://www.google.com/maps/search/?api=1&query=1601+Arboretum+Dr+SE+304+Grand+Rapids+MI+49546" }].map(({ Icon, title, sub, href }) => (
          <a key={sub} href={href} {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="calm-tile-pulse gold-glow group relative flex items-center gap-4 rounded-2xl border bg-calm-paper p-4 transition-transform duration-200 hover:-translate-y-0.5 active:scale-[0.98] motion-reduce:transition-none" style={GOLD_BORDER}>
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#D9B972]/50"><Icon size={20} strokeWidth={1.4} className="text-[#D9B972]" /></span>
            <div className="min-w-0"><p className="font-display text-xl leading-tight text-calm-ink">{title}</p><p className="font-body text-xs text-calm-muted">{sub}</p></div>
          </a>
        ))}
      </section>

      <section>
        <h2 className="mb-3 font-display text-2xl text-[#D9B972]">{tx("Inscríbete", "Register")}</h2>
        {done ? (
          <div role="status" className="rounded-2xl border bg-calm-paper p-8 text-center" style={GOLD_BORDER}>
            <CheckCircle size={36} strokeWidth={1.3} className="mx-auto text-[#D9B972]" />
            <p className="mt-3 font-display text-2xl text-calm-ink">{tx("¡Estás inscrito!", "You are registered!")}</p>
          </div>
        ) : (
          <div className="space-y-3 rounded-2xl border bg-calm-paper p-5" style={GOLD_BORDER}>
            <input className={FIELD} value={form.name} onChange={set("name")} placeholder={tx("Nombre completo *", "Full name *")} />
            <input className={FIELD} type="email" value={form.email} onChange={set("email")} placeholder="Email *" />
            <input className={FIELD} value={form.phone} onChange={set("phone")} placeholder={tx("Teléfono", "Phone")} />
            <button onClick={submit} disabled={busy || !form.name.trim() || !form.email.trim()} className="btn-primary w-full disabled:opacity-50">{busy ? tx("Enviando…", "Sending…") : tx("Confirmar inscripción", "Confirm registration")}</button>
          </div>
        )}
      </section>
    </div>
  );
}