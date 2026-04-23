import MinistryPageLayout from "../components/ministry/MinistryPageLayout";
import { Crown, Heart, Sparkles, Users, Flower2, BookOpen } from "lucide-react";

const CONFIG = {
  id: "hijas-del-rey",
  mobileTitle: "Hijas del Rey",
  pageId: "hijas-del-rey",
  tag: "MINISTERIO DE MUJERES",
  title: "Hijas del Rey",
  subtitle: "Mujeres que conocen su identidad, caminan en su llamado divino y transforman su entorno.",
  heroImage: "https://images.unsplash.com/photo-1522881113653-999335ffcd66?w=1600&q=80",
  icon: Crown,
  // Elegant rose-pink theme for feminine grace
  accentFrom: "from-rose-400",
  accentTo: "to-pink-600",
  accentText: "text-rose-400",
  accentBg: "bg-rose-400/15",
  accentBorder: "border-rose-400/20",
  accentGlow: "#fb7185",
  pillars: [
    { icon: Sparkles, title: "Identidad y Propósito", desc: "Descubrimos quiénes somos en el Padre, afirmando nuestra identidad y levantándonos con Poder y Gracia." },
    { icon: Users, title: "Comunidad Auténtica", desc: "No estás sola. Aquí encontrarás amigas, mentoras y hermanas que te acompañarán en cada etapa." },
    { icon: Crown, title: "Liderazgo Femenino", desc: "Equipamos mujeres para liderar con sabiduría en sus hogares, trabajos y ministerios." },
    { icon: Heart, title: "Sanidad Interior", desc: "Espacios seguros para procesar, sanar heridas del pasado y caminar hacia la restauración." },
    { icon: Flower2, title: "Retiros de Renovación", desc: "Escapadas especiales para descansar, reconectarse con el Padre y renovar fuerzas." },
    { icon: BookOpen, title: "Estudios Bíblicos", desc: "Grupos pequeños de estudio donde profundizamos juntas en la Palabra." },
  ],
  form: {
    fields: [
      { key: "name", placeholder: "Tu Nombre y Apellido" },
      { key: "email", placeholder: "Correo Electrónico", type: "email" },
      { key: "phone", placeholder: "Teléfono / WhatsApp" },
    ],
    title: "¿Quieres unirte?",
    subtitle: "Nuestros encuentros y retiros de mujeres son transformadores. Déjanos tus datos.",
    buttonLabel: "Unirme a Hijas del Rey",
    successTitle: "¡Bienvenida!",
    successMessage: "Revisa tu correo. Nos pondremos en contacto contigo para nuestro próximo evento.",
    emailSubject: "¡Bienvenida a Hijas del Rey!",
    emailBody: (name) => `Hola ${name},\n\nEres amada, eres valiosa y tienes un propósito divino.\nNos pondremos en contacto contigo pronto.\n\n¡Bendiciones!`,
  },
  quest: { id: "women", title: "Corona de Gracia", description: "Lee Proverbios 31:25 y comparte tu reflexión con una hermana", xp: 30 },
  badgeType: "women",
  quickActionsTitle: "Conecta con tus Hermanas",
  progressTitle: "Mi Progreso: Hijas del Rey",
  progressCategory: "Mujeres",
};

export default function HijasDelRey() {
  return <MinistryPageLayout config={CONFIG} />;
}