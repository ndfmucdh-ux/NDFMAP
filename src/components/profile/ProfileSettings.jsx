import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { BellRing, Globe, Lock, Smartphone, Fingerprint } from "lucide-react";
import { nativeBiometrics } from "@/lib/native";

/* Compact iOS-style toggle */
function Toggle({ checked, onChange, color = "emerald" }) {
  const onBg = {
    emerald: "bg-emerald-500",
    cyan: "bg-cyan-500",
    violet: "bg-violet-500",
    rose: "bg-rose-500",
  }[color] || "bg-emerald-500";
  return (
    <button
      type="button"
      onClick={onChange}
      style={{ width: 46, height: 28, minWidth: 46, minHeight: 28 }}
      className={`rounded-full relative shrink-0 transition-colors duration-200 ${checked ? onBg : "bg-white/15"}`}
      aria-pressed={checked}
    >
      <span
        style={{
          width: 22,
          height: 22,
          top: 3,
          left: 3,
          transform: checked ? "translateX(18px)" : "translateX(0)",
        }}
        className="absolute rounded-full bg-white shadow transition-transform duration-200"
      />
    </button>
  );
}

/* Single setting row */
function Row({ label, desc, checked, onChange, color }) {
  return (
    <div className="flex items-center justify-between gap-3 py-3 px-3.5 rounded-xl bg-white/[0.03] border border-white/[0.05]">
      <div className="min-w-0">
        <p className="font-sans text-[13px] font-medium text-white/85 truncate">{label}</p>
        {desc && <p className="font-sans text-[11px] text-white/35 mt-0.5 truncate">{desc}</p>}
      </div>
      <Toggle checked={checked} onChange={onChange} color={color} />
    </div>
  );
}

/* Card shell — compact */
function Card({ icon: Icon, iconColor, title, children }) {
  return (
    <div className="bg-[#1C1916] border border-white/[0.07] rounded-2xl p-4 lg:p-5">
      <h3 className="font-sans font-bold text-white text-[14px] mb-3.5 flex items-center gap-2">
        <Icon size={16} className={iconColor} /> {title}
      </h3>
      {children}
    </div>
  );
}

function BiometricToggle({ user }) {
  const [bioAvailable, setBioAvailable] = useState(false);
  const [bioEnabled, setBioEnabled] = useState(false);

  useEffect(() => {
    if (!user) return;
    nativeBiometrics.isAvailable().then(setBioAvailable);
    setBioEnabled(localStorage.getItem(`bio_enabled_${user.email}`) === "true");
  }, [user]);

  const handleToggle = async () => {
    if (!bioEnabled) {
      const verified = await nativeBiometrics.verify("Activa Face ID / Touch ID para NDFM");
      if (!verified) return;
      localStorage.setItem(`bio_enabled_${user.email}`, "true");
      setBioEnabled(true);
    } else {
      localStorage.removeItem(`bio_enabled_${user.email}`);
      setBioEnabled(false);
    }
  };

  if (!bioAvailable) return null;

  return (
    <Card icon={Fingerprint} iconColor="text-cyan-400" title="Seguridad Biométrica">
      <Row
        label="Face ID / Touch ID"
        desc="Ingreso seguro con biometría"
        checked={bioEnabled}
        onChange={handleToggle}
        color="cyan"
      />
    </Card>
  );
}

const NOTIFICATION_PREFS = [
  { id: "notif_eventos", label: "Nuevos Eventos y Retiros" },
  { id: "notif_mensajes", label: "Mensajes y Predicaciones" },
  { id: "notif_devocionales", label: "Devocionales Diarios" },
  { id: "notif_noticias", label: "Noticias y Anuncios" },
];

const PRIVACY_PREFS = [
  { id: "privacy_directory", label: "Visible en directorio", desc: "Otros miembros pueden encontrarte" },
  { id: "privacy_chat", label: "Permitir mensajes directos", desc: "Recibir mensajes de otros miembros" },
];

export default function ProfileSettings({ user }) {
  // Local optimistic state so toggles respond instantly (the parent's user
  // object isn't refreshed after updateMe, which made toggles look broken).
  const [prefs, setPrefs] = useState({});
  const [pushEnabled, setPushEnabled] = useState(false);

  useEffect(() => {
    if (!user) return;
    const initial = {};
    [...NOTIFICATION_PREFS, ...PRIVACY_PREFS].forEach((p) => {
      initial[p.id] = user[p.id] ?? true;
    });
    setPrefs(initial);
    setPushEnabled(!!user.push_enabled);
  }, [user]);

  const toggle = (id) => {
    const next = !prefs[id];
    setPrefs((p) => ({ ...p, [id]: next }));
    base44.auth.updateMe({ [id]: next }).catch(() => {
      // revert on failure
      setPrefs((p) => ({ ...p, [id]: !next }));
    });
  };

  const enablePush = () => {
    if (!("Notification" in window)) return;
    Notification.requestPermission().then((p) => {
      if (p === "granted") {
        setPushEnabled(true);
        base44.auth.updateMe({ push_enabled: true });
      }
    });
  };

  return (
    <div className="space-y-4">
      {/* Notifications */}
      <Card icon={BellRing} iconColor="text-violet-400" title="Notificaciones">
        <div className="space-y-2">
          {NOTIFICATION_PREFS.map((pref) => (
            <Row
              key={pref.id}
              label={pref.label}
              checked={prefs[pref.id] ?? true}
              onChange={() => toggle(pref.id)}
              color="violet"
            />
          ))}
        </div>
        <button
          onClick={enablePush}
          className="mt-3.5 flex items-center gap-2 w-full justify-center bg-white/[0.04] border border-white/[0.07] text-white/80 font-sans text-[12px] font-bold px-5 py-2.5 rounded-xl hover:bg-white/[0.07] transition-colors"
        >
          <Smartphone size={14} className={pushEnabled ? "text-emerald-400" : "text-white/40"} />
          {pushEnabled ? "Push Activadas ✓" : "Activar Notificaciones Push"}
        </button>
      </Card>

      {/* Privacy */}
      <Card icon={Lock} iconColor="text-rose-400" title="Privacidad">
        <div className="space-y-2">
          {PRIVACY_PREFS.map((pref) => (
            <Row
              key={pref.id}
              label={pref.label}
              desc={pref.desc}
              checked={prefs[pref.id] ?? true}
              onChange={() => toggle(pref.id)}
              color="rose"
            />
          ))}
        </div>
      </Card>

      {/* Biometric */}
      <BiometricToggle user={user} />

      {/* Language */}
      <LanguagePicker />
    </div>
  );
}

function LanguagePicker() {
  const LANGS = [
    { code: "es", name: "Español", flag: "🇪🇸" },
    { code: "en", name: "English", flag: "🇺🇸" },
    { code: "pt", name: "Português", flag: "🇧🇷" },
    { code: "fr", name: "Français", flag: "🇫🇷" },
    { code: "ht", name: "Kreyòl", flag: "🇭🇹" },
  ];

  const getCurrent = () => {
    const m = document.cookie.match(/googtrans=\/[a-z]+\/([a-z]+)/);
    return m ? m[1] : "es";
  };
  const [current, setCurrent] = useState(getCurrent());

  const pick = (code) => {
    document.cookie = "googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
    document.cookie = "googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=." + window.location.hostname + ";";
    if (code === "es") { setCurrent("es"); window.location.reload(); return; }
    document.cookie = "googtrans=/es/" + code + "; path=/;";
    document.cookie = "googtrans=/es/" + code + "; path=/; domain=." + window.location.hostname + ";";
    setCurrent(code);
    window.location.reload();
  };

  return (
    <Card icon={Globe} iconColor="text-sky-400" title="Idioma de la App">
      <p className="font-sans text-[12px] text-white/40 mb-3 -mt-1">Selecciona el idioma. La página se recargará al cambiar.</p>
      <div className="grid grid-cols-1 gap-2">
        {LANGS.map((l) => {
          const active = current === l.code;
          return (
            <button
              key={l.code}
              onClick={() => pick(l.code)}
              className={`flex items-center justify-between py-3 px-3.5 rounded-xl border transition-all ${active ? "bg-sky-500/10 border-sky-400/40" : "bg-white/[0.03] border-white/[0.05] hover:bg-white/[0.06]"}`}
            >
              <span className="flex items-center gap-3 font-sans text-[13px] text-white/80">
                <span className="text-[18px]">{l.flag}</span>
                {l.name}
              </span>
              {active && <span className="font-sans text-[10px] font-bold text-sky-400 uppercase tracking-[2px]">Activo</span>}
            </button>
          );
        })}
      </div>
      <div id="google_translate_element" className="hidden" />
    </Card>
  );
}