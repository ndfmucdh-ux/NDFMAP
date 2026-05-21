import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Settings, Bell, BellRing, Globe, Shield, Eye, Lock, Smartphone, Fingerprint } from "lucide-react";
import { nativeBiometrics } from "@/lib/native";

function BiometricToggle({ user }) {
  const [bioAvailable, setBioAvailable] = useState(false);
  const [bioEnabled, setBioEnabled] = useState(false);

  useEffect(() => {
    if (!user) return;
    nativeBiometrics.isAvailable().then(setBioAvailable);
    setBioEnabled(localStorage.getItem(`bio_enabled_${user.email}`) === 'true');
  }, [user]);

  const handleToggle = async () => {
    if (!bioEnabled) {
      const verified = await nativeBiometrics.verify('Activa Face ID / Touch ID para NDFM');
      if (!verified) return;
      localStorage.setItem(`bio_enabled_${user.email}`, 'true');
      setBioEnabled(true);
    } else {
      localStorage.removeItem(`bio_enabled_${user.email}`);
      setBioEnabled(false);
    }
  };

  if (!bioAvailable) return null;

  return (
    <div className="bg-gradient-to-br from-[#1E1920] to-[#1C1916] border border-cyan-500/15 rounded-[2rem] p-6 lg:p-8 shadow-[0_0_25px_rgba(6,182,212,0.06)]">
      <h3 className="font-serif font-bold text-white text-[18px] mb-4 flex items-center gap-2">
        <Fingerprint size={18} className="text-cyan-400" /> Seguridad Biométrica
      </h3>
      <div className="flex items-center justify-between bg-white/[0.03] border border-white/[0.06] p-4 rounded-2xl">
        <div>
          <p className="font-sans text-[13px] text-white/70">Face ID / Touch ID</p>
          <p className="font-sans text-[10px] text-white/30">Ingreso seguro con biometría</p>
        </div>
        <button onClick={handleToggle}
          className={`w-11 h-6 rounded-full relative transition-all ${bioEnabled ? 'bg-gradient-to-r from-cyan-500 to-teal-500 shadow-[0_0_10px_rgba(6,182,212,0.3)]' : 'bg-white/10'}`}>
          <span className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${bioEnabled ? 'translate-x-5' : 'translate-x-0'}`} />
        </button>
      </div>
    </div>
  );
}

export default function ProfileSettings({ user, onTogglePref }) {
  const NOTIFICATION_PREFS = [
    { id: "notif_eventos", label: "Nuevos Eventos y Retiros", icon: Bell },
    { id: "notif_mensajes", label: "Mensajes y Predicaciones", icon: Bell },
    { id: "notif_devocionales", label: "Devocionales Diarios", icon: Bell },
    { id: "notif_noticias", label: "Noticias y Anuncios", icon: Bell },
  ];

  const PRIVACY_PREFS = [
    { id: "privacy_directory", label: "Visible en directorio", desc: "Otros miembros pueden encontrarte" },
    { id: "privacy_chat", label: "Permitir mensajes directos", desc: "Recibir mensajes de otros miembros" },
  ];

  const ToggleSwitch = ({ checked, onChange }) => (
    <button onClick={onChange}
      className={`w-11 h-6 rounded-full relative transition-all ${checked ? 'bg-gradient-to-r from-emerald-500 to-teal-500 shadow-[0_0_10px_rgba(16,185,129,0.3)]' : 'bg-white/10'}`}>
      <span className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${checked ? 'translate-x-5' : 'translate-x-0'}`} />
    </button>
  );

  return (
    <div className="space-y-6">
      {/* Notification Settings */}
      <div className="bg-gradient-to-br from-[#1E1920] to-[#1C1916] border border-violet-500/15 rounded-[2rem] p-6 lg:p-8 shadow-[0_0_25px_rgba(139,92,246,0.06)]">
        <h3 className="font-serif font-bold text-white text-[18px] mb-6 flex items-center gap-2">
          <BellRing size={18} className="text-violet-400" /> Notificaciones
        </h3>
        <div className="space-y-3">
          {NOTIFICATION_PREFS.map(pref => (
            <div key={pref.id} className="flex items-center justify-between bg-white/[0.03] border border-white/[0.06] p-4 rounded-2xl">
              <span className="font-sans text-[13px] text-white/70">{pref.label}</span>
              <ToggleSwitch checked={user?.[pref.id] ?? true} onChange={() => onTogglePref(pref.id)} />
            </div>
          ))}
        </div>
        <div className="mt-5">
          <button onClick={() => {
            if ('Notification' in window) Notification.requestPermission().then(p => { if (p === 'granted') base44.auth.updateMe({ push_enabled: true }); });
          }} className="flex items-center gap-2 w-full justify-center bg-white/[0.03] border border-white/[0.06] text-white font-sans text-[12px] font-bold px-6 py-3 rounded-2xl hover:bg-white/[0.06] transition-colors">
            <Smartphone size={14} className={user?.push_enabled ? "text-green-400" : "text-white/40"} />
            {user?.push_enabled ? "Push Activadas ✓" : "Activar Notificaciones Push"}
          </button>
        </div>
      </div>

      {/* Privacy Settings */}
      <div className="bg-gradient-to-br from-[#1E1920] to-[#1C1916] border border-rose-500/15 rounded-[2rem] p-6 lg:p-8 shadow-[0_0_25px_rgba(244,63,94,0.06)]">
        <h3 className="font-serif font-bold text-white text-[18px] mb-6 flex items-center gap-2">
          <Lock size={18} className="text-rose-400" /> Privacidad
        </h3>
        <div className="space-y-3">
          {PRIVACY_PREFS.map(pref => (
            <div key={pref.id} className="flex items-center justify-between bg-white/[0.03] border border-white/[0.06] p-4 rounded-2xl">
              <div>
                <p className="font-sans text-[13px] text-white/70">{pref.label}</p>
                <p className="font-sans text-[10px] text-white/30">{pref.desc}</p>
              </div>
              <ToggleSwitch checked={user?.[pref.id] ?? true} onChange={() => onTogglePref(pref.id)} />
            </div>
          ))}
        </div>
      </div>

      {/* Biometric Auth */}
      <BiometricToggle user={user} />


      {/* Language */}
      <LanguagePicker />
    </div>
  );
}

function LanguagePicker() {
  const LANGS = [
    { code: 'es', name: 'Español', flag: '🇪🇸' },
    { code: 'en', name: 'English', flag: '🇺🇸' },
    { code: 'pt', name: 'Português', flag: '🇧🇷' },
    { code: 'fr', name: 'Français', flag: '🇫🇷' },
    { code: 'ht', name: 'Kreyòl', flag: '🇭🇹' },
  ];

  const getCurrent = () => {
    const m = document.cookie.match(/googtrans=\/[a-z]+\/([a-z]+)/);
    return m ? m[1] : 'es';
  };
  const [current, setCurrent] = useState(getCurrent());

  const pick = (code) => {
    document.cookie = 'googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
    document.cookie = 'googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=.' + window.location.hostname + ';';
    if (code === 'es') { setCurrent('es'); window.location.reload(); return; }
    document.cookie = 'googtrans=/es/' + code + '; path=/;';
    document.cookie = 'googtrans=/es/' + code + '; path=/; domain=.' + window.location.hostname + ';';
    setCurrent(code);
    window.location.reload();
  };

  return (
    <div className="bg-gradient-to-br from-[#1E1920] to-[#1C1916] border border-sky-500/15 rounded-[2rem] p-6 lg:p-8 shadow-[0_0_25px_rgba(14,165,233,0.06)]">
      <h3 className="font-serif font-bold text-white text-[18px] mb-4 flex items-center gap-2">
        <Globe size={18} className="text-sky-400" /> Idioma de la App
      </h3>
      <p className="font-sans text-[12px] text-white/40 mb-4">Selecciona el idioma de visualización. La página se recargará al cambiar.</p>
      <div className="grid grid-cols-1 gap-2">
        {LANGS.map(l => {
          const active = current === l.code;
          return (
            <button
              key={l.code}
              onClick={() => pick(l.code)}
              className={`flex items-center justify-between p-4 rounded-2xl border transition-all ${active ? 'bg-sky-500/10 border-sky-400/40' : 'bg-white/[0.03] border-white/[0.06] hover:bg-white/[0.06]'}`}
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
    </div>
  );
}