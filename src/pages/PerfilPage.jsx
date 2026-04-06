import { useState } from "react";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { User, Mail, Phone, MapPin, Bell, Shield, LogOut, Edit3, Save, X, CheckCircle, BookOpen, Heart, Calendar, Star } from "lucide-react";

const MINISTERIOS = ["SuperKids", "YouthVerse", "Hijas del Rey", "Hijos del Rey", "Matrimonios de Influencia", "Voluntarios", "Casa de Vida"];

export default function PerfilPage() {
  const [editMode, setEditMode] = useState(false);
  const [saved, setSaved] = useState(false);
  const [profile, setProfile] = useState({
    nombre: "Nombre Apellido",
    email: "correo@ejemplo.com",
    telefono: "(616) 000-0000",
    ciudad: "Grand Rapids, MI",
    ministerio: "Casa de Vida",
    bio: "Miembro de NDFM. Caminando en fe y propósito cada día.",
    bautizado: true,
    anioIngreso: "2024",
    notifEventos: true,
    notifDevocionales: true,
    notifOracion: false,
    notifServicios: true,
  });

  const [form, setForm] = useState({ ...profile });

  const handleSave = () => {
    setProfile({ ...form });
    setSaved(true);
    setEditMode(false);
    setTimeout(() => setSaved(false), 3000);
  };

  const handleCancel = () => {
    setForm({ ...profile });
    setEditMode(false);
  };

  const stats = [
    { label: "Devocionales", value: "24", icon: BookOpen, color: "text-amber-400" },
    { label: "Notas", value: "12", icon: Star, color: "text-ndfm-gold" },
    { label: "Peticiones", value: "7", icon: Heart, color: "text-rose-400" },
    { label: "Eventos", value: "15", icon: Calendar, color: "text-blue-400" },
  ];

  const quickLinks = [
    { label: "Mis Notas", href: "/notas", icon: Star },
    { label: "Devocionales", href: "/devocionales", icon: BookOpen },
    { label: "Peticiones de Oración", href: "/peticiones", icon: Heart },
    { label: "Calendario", href: "/calendario", icon: Calendar },
    { label: "Casas de Vida", href: "/casas-de-vida", icon: User },
  ];

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />

      {/* Header */}
      <section className="relative py-20 pt-28 px-6 lg:px-20 bg-ndfm-deeper border-b border-white/5">
        <div className="max-w-[1100px] mx-auto">
          <BackButton />
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mt-6">
            <div className="flex items-center gap-5">
              <div className="w-20 h-20 rounded-full bg-[rgba(209,171,92,0.15)] border-2 border-ndfm-gold flex items-center justify-center shadow-gold">
                <span className="font-serif font-black text-ndfm-gold text-[28px]">{profile.nombre[0]}</span>
              </div>
              <div>
                <h1 className="font-serif font-bold text-white text-[26px] leading-tight">{profile.nombre}</h1>
                <p className="font-sans text-[13px] text-ndfm-gold">{profile.ministerio}</p>
                <p className="font-sans text-[12px] text-white/40 mt-0.5">NDFM-UCDH · Desde {profile.anioIngreso}</p>
              </div>
            </div>
            {!editMode ? (
              <button onClick={() => setEditMode(true)} className="flex items-center gap-2 font-sans font-bold text-[13px] text-ndfm-gold border border-[rgba(209,171,92,0.4)] px-5 py-2.5 rounded-full hover:bg-[rgba(209,171,92,0.1)] transition-all">
                <Edit3 size={14} /> Editar Perfil
              </button>
            ) : (
              <div className="flex gap-2">
                <button onClick={handleCancel} className="flex items-center gap-1.5 font-sans font-bold text-[13px] text-white/50 border border-white/15 px-4 py-2.5 rounded-full hover:border-white/30 transition-all">
                  <X size={14} /> Cancelar
                </button>
                <button onClick={handleSave} className="flex items-center gap-1.5 font-sans font-bold text-[13px] text-ndfm-dark bg-ndfm-gold px-5 py-2.5 rounded-full shadow-gold hover:bg-ndfm-gold-light transition-all">
                  <Save size={14} /> Guardar
                </button>
              </div>
            )}
          </div>

          {saved && (
            <div className="mt-4 flex items-center gap-2 bg-green-900/30 border border-green-700/30 text-green-300 font-sans text-[13px] px-4 py-2.5 rounded-xl w-fit">
              <CheckCircle size={14} /> Perfil actualizado exitosamente
            </div>
          )}
        </div>
      </section>

      <div className="max-w-[1100px] mx-auto px-6 lg:px-20 py-10">
        <div className="grid lg:grid-cols-[1fr_320px] gap-8">
          {/* Main content */}
          <div className="space-y-6">
            {/* Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {stats.map((s) => {
                const Icon = s.icon;
                return (
                  <div key={s.label} className="bg-ndfm-surface border border-[rgba(209,171,92,0.12)] rounded-2xl p-4 text-center hover:border-[rgba(209,171,92,0.3)] transition-all">
                    <Icon size={20} className={`${s.color} mx-auto mb-2`} />
                    <p className="font-sans font-black text-white text-[22px]">{s.value}</p>
                    <p className="font-sans text-[10px] text-white/40 uppercase tracking-wide">{s.label}</p>
                  </div>
                );
              })}
            </div>

            {/* Personal Info */}
            <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-3xl p-7">
              <h3 className="font-sans text-[10px] font-bold tracking-[2px] text-ndfm-gold uppercase mb-6">INFORMACIÓN PERSONAL</h3>
              <div className="grid sm:grid-cols-2 gap-5">
                {[
                  { label: "Nombre Completo", key: "nombre", icon: User },
                  { label: "Correo Electrónico", key: "email", icon: Mail },
                  { label: "Teléfono", key: "telefono", icon: Phone },
                  { label: "Ciudad", key: "ciudad", icon: MapPin },
                ].map(({ label, key, icon: Icon }) => (
                  <div key={key}>
                    <label className="block font-sans text-[10px] font-bold text-white/40 uppercase tracking-wider mb-2">{label}</label>
                    {editMode ? (
                      <input value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} className="w-full px-4 py-2.5 font-sans text-[14px] text-white bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-ndfm-gold transition-all" />
                    ) : (
                      <div className="flex items-center gap-2">
                        <Icon size={14} className="text-ndfm-gold/60 flex-shrink-0" />
                        <p className="font-sans text-[14px] text-white/75">{profile[key]}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div className="mt-5">
                <label className="block font-sans text-[10px] font-bold text-white/40 uppercase tracking-wider mb-2">Ministerio</label>
                {editMode ? (
                  <select value={form.ministerio} onChange={(e) => setForm({ ...form, ministerio: e.target.value })} className="w-full px-4 py-2.5 font-sans text-[14px] text-white bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-ndfm-gold transition-all">
                    {MINISTERIOS.map((m) => <option key={m} value={m} className="bg-ndfm-dark">{m}</option>)}
                  </select>
                ) : (
                  <p className="font-sans text-[14px] text-white/75">{profile.ministerio}</p>
                )}
              </div>

              <div className="mt-5">
                <label className="block font-sans text-[10px] font-bold text-white/40 uppercase tracking-wider mb-2">Bio / Testimonio Breve</label>
                {editMode ? (
                  <textarea value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} rows={3} className="w-full px-4 py-3 font-serif text-[14px] text-white bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-ndfm-gold transition-all resize-none" />
                ) : (
                  <p className="font-serif text-white/60 text-[14px] leading-relaxed">{profile.bio}</p>
                )}
              </div>
            </div>

            {/* Notifications */}
            <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-3xl p-7">
              <h3 className="font-sans text-[10px] font-bold tracking-[2px] text-ndfm-gold uppercase mb-6 flex items-center gap-2">
                <Bell size={13} /> NOTIFICACIONES
              </h3>
              <div className="space-y-4">
                {[
                  { label: "Nuevos Eventos", key: "notifEventos", desc: "Avisos sobre eventos y retiros próximos" },
                  { label: "Devocionales Diarios", key: "notifDevocionales", desc: "Recordatorio del devocional del día" },
                  { label: "Peticiones de Oración", key: "notifOracion", desc: "Nuevas peticiones en el muro de oración" },
                  { label: "Servicios en Vivo", key: "notifServicios", desc: "Aviso cuando comienza una transmisión" },
                ].map(({ label, key, desc }) => (
                  <div key={key} className="flex items-center justify-between">
                    <div>
                      <p className="font-sans font-bold text-white text-[14px]">{label}</p>
                      <p className="font-sans text-[12px] text-white/40">{desc}</p>
                    </div>
                    <button
                      onClick={() => editMode && setForm({ ...form, [key]: !form[key] })}
                      className={`w-11 h-6 rounded-full transition-all duration-200 relative flex-shrink-0 ${(editMode ? form[key] : profile[key]) ? "bg-ndfm-gold" : "bg-white/15"} ${!editMode && "opacity-70 cursor-default"}`}
                    >
                      <div className={`w-4 h-4 rounded-full bg-white shadow absolute top-1 transition-all duration-200 ${(editMode ? form[key] : profile[key]) ? "left-6" : "left-1"}`} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Security */}
            <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-3xl p-7">
              <h3 className="font-sans text-[10px] font-bold tracking-[2px] text-ndfm-gold uppercase mb-5 flex items-center gap-2">
                <Shield size={13} /> CUENTA Y SEGURIDAD
              </h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl">
                  <div>
                    <p className="font-sans font-bold text-white text-[14px]">Cambiar Contraseña</p>
                    <p className="font-sans text-[12px] text-white/40">Última actualización: hace 3 meses</p>
                  </div>
                  <button className="font-sans text-[12px] font-semibold text-ndfm-gold hover:text-ndfm-gold-light transition-colors">Cambiar →</button>
                </div>
                <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl">
                  <div>
                    <p className="font-sans font-bold text-white text-[14px]">Bautismo Registrado</p>
                    <p className="font-sans text-[12px] text-white/40">{profile.bautizado ? "✓ Confirmado en NDFM" : "No registrado"}</p>
                  </div>
                  <span className={`font-sans text-[10px] font-bold px-3 py-1 rounded-full ${profile.bautizado ? "bg-green-900/30 text-green-300" : "bg-white/10 text-white/40"}`}>
                    {profile.bautizado ? "Activo" : "Pendiente"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-5">
            {/* Quick Links */}
            <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-3xl p-6">
              <h3 className="font-sans text-[10px] font-bold tracking-[2px] text-ndfm-gold uppercase mb-5">ACCESO RÁPIDO</h3>
              <div className="space-y-2">
                {quickLinks.map(({ label, href, icon: Icon }) => (
                  <a key={label} href={href} className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 transition-all group">
                    <Icon size={15} className="text-ndfm-gold/60 group-hover:text-ndfm-gold transition-colors" />
                    <span className="font-sans text-[13px] text-white/65 group-hover:text-white transition-colors">{label}</span>
                    <span className="ml-auto text-white/20 group-hover:text-ndfm-gold transition-colors text-sm">→</span>
                  </a>
                ))}
              </div>
            </div>

            {/* Ministry badge */}
            <div className="bg-gradient-to-br from-[rgba(209,171,92,0.15)] to-[rgba(209,171,92,0.03)] border border-[rgba(209,171,92,0.3)] rounded-3xl p-6 text-center">
              <div className="w-14 h-14 rounded-full bg-ndfm-gold/20 flex items-center justify-center mx-auto mb-3">
                <User size={26} className="text-ndfm-gold" />
              </div>
              <p className="font-serif font-bold text-white text-[16px] mb-1">{profile.ministerio}</p>
              <p className="font-sans text-[11px] text-white/40 mb-4">Miembro activo desde {profile.anioIngreso}</p>
              <a href="/ministerios-hub" className="inline-block font-sans font-bold text-[12px] text-ndfm-gold border border-[rgba(209,171,92,0.4)] px-4 py-2 rounded-full hover:bg-ndfm-gold hover:text-ndfm-dark transition-all">Ver Ministerios →</a>
            </div>

            {/* Sign out */}
            <button className="w-full flex items-center justify-center gap-2 py-3 rounded-full border border-red-800/40 text-red-400 hover:bg-red-900/20 font-sans text-[13px] font-semibold transition-all">
              <LogOut size={14} /> Cerrar Sesión
            </button>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}