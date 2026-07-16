import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Mail, Check, Bell, BookOpen, Mic, Heart, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const CATEGORIES = [
  { id: "sermones", label: "Sermones", icon: Mic },
  { id: "escuelas", label: "Escuelas Apostólicas", icon: BookOpen },
  { id: "devocionales", label: "Devocionales", icon: Heart },
];

export default function NewsletterSignup({ compact = false }) {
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
          const subs = await base44.entities.NewsletterSubscription.filter({ email: me.email }, "-created_date", 1);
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
      if (existingSub) {
        await base44.entities.NewsletterSubscription.update(existingSub.id, { categories, active: true, user_name: name.trim() });
      } else {
        const subscription = await base44.entities.NewsletterSubscription.create({ email: normalizedEmail, user_name: name.trim(), categories, active: true });
        setExistingSub(subscription);
      }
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
      await base44.entities.NewsletterSubscription.update(existingSub.id, { active: false });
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
    <section className="py-10 px-4 md:px-6">
      <div className="max-w-[700px] mx-auto">
        <div className="bg-gradient-to-br from-ndfm-surface to-ndfm-dark border border-ndfm-gold/15 rounded-3xl p-6 sm:p-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-40 h-40 bg-ndfm-gold/5 rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-11 h-11 rounded-2xl bg-ndfm-gold/15 border border-ndfm-gold/25 flex items-center justify-center">
                <Mail size={20} className="text-ndfm-gold" />
              </div>
              <div>
                <h3 className="font-serif font-bold text-white text-[20px]">Boletín de la Casa</h3>
                <p className="font-sans text-[11px] text-white/40">Notificaciones de nuevos sermones y materiales</p>
              </div>
            </div>

            <p className="font-sans text-white/60 text-[13px] leading-relaxed mb-6">
              Recibe un correo cada vez que se publique un nuevo sermón, material de estudio de las escuelas apostólicas o devocional. Selecciona las categorías de tu interés.
            </p>

            <div className="flex flex-wrap gap-2 mb-5">
              {CATEGORIES.map(cat => {
                const active = categories.includes(cat.id);
                return (
                  <button key={cat.id} type="button" onClick={() => toggleCat(cat.id)} aria-pressed={active}
                    className={`flex items-center gap-2 px-4 py-2 rounded-full font-sans text-[11px] font-bold border transition-[background-color,border-color,color] motion-reduce:transition-none ${
                      active
                        ? "bg-ndfm-gold/15 border-ndfm-gold/30 text-ndfm-gold"
                        : "bg-white/[0.03] border-white/[0.06] text-white/40 hover:border-white/15"
                    }`}
                  >
                    <cat.icon size={12} />
                    {cat.label}
                    {active && <Check size={10} />}
                  </button>
                );
              })}
            </div>

            <AnimatePresence mode="wait">
              {subscribed ? (
                <motion.div key="subscribed" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                  className="bg-emerald-500/10 border border-emerald-500/20 rounded-2xl p-5 text-center"
                >
                  <Check size={24} className="text-emerald-400 mx-auto mb-2" />
                  <p className="font-serif font-bold text-emerald-300 text-[15px] mb-1">¡Suscrito!</p>
                  <p className="font-sans text-[11px] text-white/40 mb-3">Recibirás notificaciones en {email}</p>
                  <div className="flex justify-center gap-3">
                    <button onClick={handleSubscribe} className="font-sans text-[10px] text-ndfm-gold font-bold hover:underline">Actualizar preferencias</button>
                    <button onClick={handleUnsubscribe} className="font-sans text-[10px] text-red-400/60 font-bold hover:text-red-400">Cancelar suscripción</button>
                  </div>
                </motion.div>
              ) : (
                <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div><label className="sr-only" htmlFor="newsletter-name">Tu nombre</label><input id="newsletter-name" value={name} onChange={e => setName(e.target.value)} placeholder="Tu nombre" autoComplete="name" className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] outline-none focus:border-ndfm-gold" /></div>
                    <div><label className="sr-only" htmlFor="newsletter-email">Correo electrónico</label><input id="newsletter-email" value={email} onChange={e => setEmail(e.target.value)} placeholder="tu@email.com" type="email" autoComplete="email" aria-invalid={Boolean(error)} aria-describedby={error ? "newsletter-error" : undefined} className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] outline-none focus:border-ndfm-gold" /></div>
                  </div>
                  {error && <p id="newsletter-error" role="alert" className="font-sans text-[11px] text-red-300">{error}</p>}
                  <button type="button" onClick={handleSubscribe} disabled={loading || !email || categories.length === 0}
                    className="w-full py-3 rounded-xl bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] shadow-gold hover:bg-ndfm-gold-light disabled:opacity-40 transition-all flex items-center justify-center gap-2"
                  >
                    <Bell size={14} />
                    {loading ? "Suscribiendo..." : "Suscribirme al Boletín"}
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}