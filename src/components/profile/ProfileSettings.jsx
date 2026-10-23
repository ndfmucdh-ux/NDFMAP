import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { toast } from "sonner";
import { SlidersHorizontal, Smartphone, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import { nativeBiometrics } from "@/lib/native";
import LanguageToggle from "@/components/LanguageToggle";
import useTx from "@/components/conectar/useTx";
import ProfileCard from "@/components/profile/calm/ProfileCard";
import SettingRow from "@/components/profile/calm/SettingRow";
import { applyTheme } from "@/components/home/ThemeToggle";

const NOTIFICATION_PREFS = [
  { id: "notif_eventos", es: "Nuevos eventos y retiros", en: "New events and retreats" },
  { id: "notif_mensajes", es: "Mensajes y predicaciones", en: "Messages and sermons" },
  { id: "notif_devocionales", es: "Devocionales diarios", en: "Daily devotionals" },
  { id: "notif_noticias", es: "Noticias y anuncios", en: "News and announcements" },
];
const PRIVACY_PREFS = [
  { id: "privacy_directory", es: "Visible en el directorio", en: "Visible in the directory", dEs: "Otros miembros pueden encontrarte", dEn: "Other members can find you" },
  { id: "privacy_chat", es: "Permitir mensajes directos", en: "Allow direct messages", dEs: "Recibir mensajes de otros miembros", dEn: "Receive messages from other members" },
];

function Group({ title, children }) {
  return (
    <div>
      <p className="mb-2 px-1 font-body text-[11px] font-semibold uppercase tracking-widest text-calm-muted">{title}</p>
      <div className="divide-y divide-calm-line overflow-hidden rounded-2xl border border-calm-line bg-calm-paper">{children}</div>
    </div>
  );
}

export default function ProfileSettings({ user }) {
  const [night, setNight] = useState(() => localStorage.getItem('ndfm-theme') === 'night');
  const toggleNight = () => {
    const next = night ? 'day' : 'night';
    localStorage.setItem('ndfm-theme', next);
    applyTheme(next);
    window.dispatchEvent(new Event('ndfm-theme'));
    setNight(!night);
  };
  const tx = useTx();
  const [prefs, setPrefs] = useState({});
  const [pushEnabled, setPushEnabled] = useState(false);
  const [bioAvailable, setBioAvailable] = useState(false);
  const [bioEnabled, setBioEnabled] = useState(false);

  useEffect(() => {
    if (!user) return;
    const initial = {};
    [...NOTIFICATION_PREFS, ...PRIVACY_PREFS].forEach(p => { initial[p.id] = user[p.id] ?? true; });
    setPrefs(initial);
    setPushEnabled(!!user.push_enabled);
    nativeBiometrics.isAvailable().then(setBioAvailable);
    setBioEnabled(localStorage.getItem(`bio_enabled_${user.email}`) === "true");
  }, [user]);

  const toggle = (id) => {
    const next = !prefs[id];
    setPrefs(p => ({ ...p, [id]: next }));
    base44.auth.updateMe({ [id]: next }).catch(() => setPrefs(p => ({ ...p, [id]: !next })));
  };

  const enablePush = () => {
    if (!("Notification" in window)) { toast.error("Este dispositivo no admite notificaciones push."); return; }
    Notification.requestPermission().then(p => {
      if (p === "granted") { setPushEnabled(true); base44.auth.updateMe({ push_enabled: true }); toast.success("Notificaciones push activadas."); }
      else toast.error("Permiso denegado. Actívalo en la configuración de tu navegador.");
    });
  };

  const toggleBio = async () => {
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

  return (
    <ProfileCard icon={SlidersHorizontal} title={tx("Ajustes", "Settings")}>
      <div className="space-y-5">
        <Group title={tx("Apariencia", "Appearance")}>
          <SettingRow label={tx("Modo oscuro", "Dark mode")} checked={night} onChange={toggleNight} />
        </Group>
        <Group title={tx("Notificaciones", "Notifications")}>
          {NOTIFICATION_PREFS.map(p => <SettingRow key={p.id} label={tx(p.es, p.en)} checked={prefs[p.id] ?? true} onChange={() => toggle(p.id)} />)}
          <button onClick={enablePush} disabled={pushEnabled} className="flex min-h-14 w-full items-center gap-3 px-4 text-left font-body text-[15px] text-calm-sage disabled:text-calm-muted">
            <Smartphone size={16} /> {pushEnabled ? tx("Notificaciones push activadas", "Push notifications on") : tx("Activar notificaciones push", "Turn on push notifications")}
          </button>
        </Group>
        <Group title={tx("Privacidad", "Privacy")}>
          {PRIVACY_PREFS.map(p => <SettingRow key={p.id} label={tx(p.es, p.en)} desc={tx(p.dEs, p.dEn)} checked={prefs[p.id] ?? true} onChange={() => toggle(p.id)} />)}
          {bioAvailable && <SettingRow label="Face ID / Touch ID" desc={tx("Ingreso seguro con biometría", "Secure sign-in with biometrics")} checked={bioEnabled} onChange={toggleBio} />}
          <Link to="/privacidad" className="flex min-h-14 w-full items-center gap-3 px-4 font-body text-[15px] text-calm-sage"><ShieldCheck size={16} /> {tx("Política de privacidad", "Privacy policy")}</Link>
        </Group>
        <Group title={tx("Idioma", "Language")}>
          <div className="p-2"><LanguageToggle variant="cards" /></div>
        </Group>
      </div>
    </ProfileCard>
  );
}