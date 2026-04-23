import MinistryPageLayout from "../components/ministry/MinistryPageLayout";
import { Flame, Shield, Users, Zap, Music, Megaphone } from "lucide-react";

const CONFIG = {
  id: "youthverse",
  mobileTitle: "YouthVerse",
  pageId: "youthverse",
  tag: "MINISTERIO JUVENIL",
  title: "YouthVerse",
  subtitle: "Una generación de jóvenes apasionados por el Padre, listos para impactar su mundo y vivir en identidad.",
  heroImage: "https://images.unsplash.com/photo-1523580494112-071d16940a1c?w=1600&q=80",
  icon: Flame,
  // Electric blue-cyan theme for energy
  accentFrom: "from-cyan-400",
  accentTo: "to-blue-600",
  accentText: "text-cyan-400",
  accentBg: "bg-cyan-400/15",
  accentBorder: "border-cyan-400/20",
  accentGlow: "#22d3ee",
  pillars: [
    { icon: Shield, title: "Identidad de Hijo/a", desc: "Descubrimos quiénes somos realmente en Cristo, dejando atrás las etiquetas del mundo." },
    { icon: Flame, title: "Liderazgo Joven", desc: "No somos la iglesia del mañana, somos la iglesia de hoy. Equipamos líderes para influir." },
    { icon: Users, title: "Comunidad Real", desc: "Amistades genuinas, sin filtros. Un espacio donde perteneces y eres aceptado." },
    { icon: Zap, title: "Noches de Fuego", desc: "Eventos especiales con adoración en vivo, dinámicas, y momentos de encuentro sobrenatural." },
    { icon: Music, title: "Adoración Radical", desc: "Worship nights con banda en vivo donde experimentamos la presencia del Padre sin límites." },
    { icon: Megaphone, title: "Outreach Generacional", desc: "Salimos a impactar nuestra comunidad con amor práctico y el mensaje de esperanza." },
  ],
  form: {
    fields: [
      { key: "name", placeholder: "Tu Nombre y Apellido" },
      { key: "email", placeholder: "Correo", type: "email" },
      { key: "phone", placeholder: "Teléfono / WhatsApp" },
      { key: "age", placeholder: "¿Cuántos años tienes?", type: "number" },
    ],
    title: "¿Eres joven y quieres conectar?",
    subtitle: "YouthVerse se reúne cada semana. Déjanos tus datos y prepárate para lo que viene.",
    buttonLabel: "Conectarme Ahora",
    successTitle: "¡Estás Dentro!",
    successMessage: "Te hemos enviado un correo de bienvenida. Nuestros líderes te contactarán pronto.",
    emailSubject: "¡Bienvenido a YouthVerse!",
    emailBody: (name) => `Hola ${name},\n\n¡Prepárate para lo que el Padre va a hacer!\nNuestros líderes juveniles te contactarán pronto.\n\n¡Te esperamos!`,
  },
  quest: { id: "youth", title: "Desafío Generación Fuego", description: "Escucha el sermón de hoy y comparte un versículo con tu squad", xp: 40 },
  badgeType: "youth",
  quickActionsTitle: "Conecta con tu Squad",
  progressTitle: "Mi Progreso: YouthVerse",
  progressCategory: "Jóvenes",
};

export default function YouthVerse() {
  return <MinistryPageLayout config={CONFIG} />;
}