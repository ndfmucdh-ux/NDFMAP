import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Mail, Check, Bell, BookOpen, Mic, Heart, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import useTx from "@/components/conectar/useTx";
import { calmInput, calmPrimary } from "@/components/conectar/connectStyles";
import ProfileCard from "@/components/profile/calm/ProfileCard";

const CATEGORIES = [
  { id: "sermones", label: "Sermones", labelEn: "Sermons", icon: Mic },
  { id: "escuelas", label: "Escuelas Apostólicas", labelEn: "Apostolic Schools", icon: BookOpen },
  { id: "devocionales", label: "Devocionales", labelEn: "Devotionals", icon: Heart },
];

export default function NewsletterSignup({ compact = false }) {
  const tx = useTx();
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [categories, setCategories] = useState(["sermones", "escuelas", "devocionales"]);
  const [subscribed, setSubscribed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [existingSub, setExistingSub] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    base44.auth.isAuthenticated().then(async (authed) => {
      if (authed) {
        const me = await base44.auth.me();
        if (me?.email) {
          setEmail(me.email);
          setName(me.full_name || "");
          const subs = await base44.entities.NewsletterSubscriber.filter({ email: me.email }, "-created_date", 1);
          if (subs.length > 0) {
            setExistingSub(subs[0]);
            setSubscribed(true);
            setCategories(subs[0].categories || ["sermones", "escuelas", "devocionales"]);
          }
        }
      }
    }).catch(() => {});
  }, []);

  const toggleCat = (id) => {
    setCategories(prev => prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]);
  };

  const handleSubscribe = async () => {
    const normalizedEmail = email.trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(normalizedEmail)) {
      setError("Ingresa un correo electrónico válido.");
      return;
    }
    if (categories.length === 0) {
      setError("Selecciona al menos una categoría.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const response = await base44.functions.invoke("manageNewsletterSubscriber", {
        email: normalizedEmail, name: name.trim(), categories, action: "subscribe"
      });
      setExistingSub(response.data.subscriber);
      setEmail(normalizedEmail);
      setSubscribed(true);
    } catch {
      setError("No pudimos guardar tu suscripción. Inténtalo de nuevo.");
    } finally {
      setLoading(false);
    }
  };

  const handleUnsubscribe = async () => {
    if (!existingSub) return;
    setLoading(true);
    setError("");
    try {
      await base44.functions.invoke("manageNewsletterSubscriber", { email, action: "unsubscribe" });
      setSubscribed(false);
    } catch {
      setError("No pudimos actualizar tu suscripción. Inténtalo de nuevo.");
    } finally {
      setLoading(false);
    }
  };

  if (compact) {
    return (
      <div className="bg-gradient-to-r from-ndfm-gold/10 to-amber-500/5 border border-ndfm-gold/20 rounded-2xl p-5">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-9 h-9 rounded-xl bg-ndfm-gold/15 flex items-center justify-center shrink-0">
            <Bell size={16} className="text-ndfm-gold" />
          </div>
          <div>
            <h4 className="font-serif font-bold text-white text-[14px]">Boletín NDFM</h4>
            <p className="font-sans text-[10px] text-white/40">Recibe nuevos sermones y materiales</p>
          </div>
        </div>
        <AnimatePresence mode="wait">
          {subscribed ? (
            <motion.div key="done" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-2">
              <Check size={14} className="text-emerald-400" />
              <span className="font-sans text-[11px] text-emerald-400 font-bold">Suscrito</span>
              <button onClick={handleUnsubscribe} className="ml-auto font-sans text-[10px] text-white/30 hover:text-red-400">Cancelar</button>
            </motion.div>
          ) : (
            <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-2">
              <label className="sr-only" htmlFor="newsletter-email-compact">Correo electrónico</label>
              <input id="newsletter-email-compact" value={email} onChange={e => setEmail(e.target.value)} placeholder="tu@email.com" type="email" aria-invalid={Boolean(error)} aria-describedby={error ? "newsletter-error" : undefined} className="flex-1 px-3 py-2 bg-black/30 border border-white/10 rounded-lg text-white font-sans text-[12px] outline-none focus:border-ndfm-gold" />
              <button type="button" onClick={handleSubscribe} disabled={loading || !email} className="bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[11px] px-4 py-2 rounded-lg hover:bg-ndfm-gold-light disabled:opacity-40 transition-all shrink-0">
                {loading ? "..." : "Suscribir"}
              </button>
            </motion.div>
          )}
        </AnimatePresence>
        {error && <p id="newsletter-error" role="alert" className="mt-3 font-sans text-[11px] text-red-300">{error}</p>}
      </div>
    );
  }

  return (
    <ProfileCard icon={Mail} title={tx("Boletín de la Casa", "House newsletter")}>
      <p className="mb-4 font-body text-sm leading-relaxed text-calm-muted">
        {tx("Recibe un correo cuando se publique un nuevo sermón, material de las escuelas apostólicas o devocional.", "Get an email when a new sermon, apostolic school material or devotional is published.")}
      </p>
      <div className="mb-4 flex flex-wrap gap-2">
        {CATEGORIES.map(cat => {
          const active = categories.includes(cat.id);
          return (
            <button key={cat.id} type="button" onClick={() => toggleCat(cat.id)} aria-pressed={active}
              className={`inline-flex min-h-10 items-center gap-2 rounded-full px-4 font-body text-sm font-semibold transition-colors ${active ? "bg-calm-sage text-calm-paper" : "bg-calm-sand text-calm-ink"}`}>
              <cat.icon size={13} /> {tx(cat.label, cat.labelEn)} {active && <Check size={12} />}
            </button>
          );
        })}
      </div>

      {subscribed ? (
        <div className="rounded-2xl bg-calm-bg p-5 text-center">
          <Check size={22} className="mx-auto mb-2 text-calm-sage" />
          <p className="font-display text-xl text-calm-ink">{tx("¡Suscrito!", "Subscribed!")}</p>
          <p className="mb-3 font-body text-xs text-calm-muted">{tx("Recibirás notificaciones en", "You will get updates at")} {email}</p>
          <div className="flex flex-wrap justify-center gap-2">
            <button onClick={handleSubscribe} disabled={loading} className="min-h-10 rounded-full px-4 font-body text-sm font-semibold text-calm-sage">{tx("Guardar preferencias", "Save preferences")}</button>
            <button onClick={handleUnsubscribe} disabled={loading} className="min-h-10 rounded-full px-4 font-body text-sm font-semibold text-calm-muted hover:text-destructive">{tx("Cancelar suscripción", "Unsubscribe")}</button>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <input aria-label={tx("Tu nombre", "Your name")} value={name} onChange={e => setName(e.target.value)} placeholder={tx("Tu nombre", "Your name")} autoComplete="name" className={calmInput} />
            <input aria-label={tx("Correo electrónico", "Email")} value={email} onChange={e => setEmail(e.target.value)} placeholder="tu@email.com" type="email" autoComplete="email" aria-invalid={Boolean(error)} className={calmInput} />
          </div>
          <button type="button" onClick={handleSubscribe} disabled={loading || !email || categories.length === 0} className={`${calmPrimary} w-full`}>
            <Bell size={14} /> {loading ? tx("Suscribiendo…", "Subscribing…") : tx("Suscribirme", "Subscribe")}
          </button>
        </div>
      )}
      {error && <p role="alert" className="mt-3 font-body text-xs text-destructive">{error}</p>}
    </ProfileCard>
  );
}