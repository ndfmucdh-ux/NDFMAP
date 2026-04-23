import MinistryPageLayout from "../components/ministry/MinistryPageLayout";
import { Heart, Users, BookOpen, Calendar, Gem, HandHeart } from "lucide-react";

const CONFIG = {
  id: "matrimonios",
  mobileTitle: "Matrimonios",
  pageId: "matrimonios-influencia",
  tag: "MINISTERIO FAMILIAR",
  title: "Matrimonios de Influencia",
  subtitle: "Parejas que construyen su hogar sobre la roca, amándose con el diseño del Padre.",
  heroImage: "https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?w=1600&q=80",
  icon: Heart,
  // Warm red-to-rose theme for love/passion
  accentFrom: "from-red-400",
  accentTo: "to-rose-600",
  accentText: "text-red-400",
  accentBg: "bg-red-400/15",
  accentBorder: "border-red-400/20",
  accentGlow: "#f87171",
  pillars: [
    { icon: BookOpen, title: "Fundamentos Bíblicos", desc: "Principios prácticos y espirituales de la Palabra del Padre para aplicar día a día en la relación." },
    { icon: Users, title: "Consejería y Cuidado", desc: "Acompañamiento prematrimonial y matrimonial con pastores experimentados." },
    { icon: Heart, title: "Retiros y Cenas", desc: "Eventos especiales, retiros y veladas románticas para reavivar la llama." },
    { icon: Gem, title: "Intimidad Saludable", desc: "Talleres sobre comunicación, intimidad emocional y conexión profunda." },
    { icon: HandHeart, title: "Mentoría de Parejas", desc: "Matrimonios maduros acompañando a parejas jóvenes con sabiduría y experiencia." },
    { icon: Calendar, title: "Noches de Parejas", desc: "Cenas mensuales con temas prácticos, testimonios y momentos de conexión." },
  ],
  form: {
    fields: [
      { key: "coupleNames", placeholder: "Nombres de ambos (Ej: Juan y María)" },
      { key: "email", placeholder: "Correo principal", type: "email" },
      { key: "phone", placeholder: "Teléfono" },
      { key: "yearsMarried", placeholder: "Años de matrimonio (Opcional)", type: "number", required: false },
    ],
    title: "Fortalezcan su matrimonio",
    subtitle: "Nos reunimos mensualmente para crecer juntos. Déjennos sus datos.",
    buttonLabel: "Unirnos al Grupo",
    successTitle: "¡Súper!",
    successMessage: "Les hemos enviado un correo de bienvenida. Nuestros líderes los contactarán pronto.",
    emailSubject: "¡Bienvenidos a Matrimonios de Influencia!",
    emailBody: (name) => `Hola ${name},\n\nNos alegra muchísimo que quieran fortalecer su matrimonio.\nNuestro equipo se comunicará con ustedes pronto.\n\n¡Nos vemos pronto!`,
  },
  quest: { id: "matrimonios", title: "Reto de Pareja", description: "Oren juntos 5 minutos y lean Efesios 5:25", xp: 35 },
  badgeType: "couples",
  quickActionsTitle: "Fortalezcan su Matrimonio",
  quickActions: [
    { label: "Devocional", icon: BookOpen, href: "/devocionales", color: "from-purple-500/15 to-purple-500/5 border-purple-500/20 text-purple-400" },
    { label: "Oración", icon: Heart, href: "/oracion", color: "from-rose-500/15 to-rose-500/5 border-rose-500/20 text-rose-400" },
    { label: "Mentoría", icon: Users, href: "/mentoria", color: "from-sky-500/15 to-sky-500/5 border-sky-500/20 text-sky-400" },
    { label: "Calendario", icon: Calendar, href: "/calendario", color: "from-emerald-500/15 to-emerald-500/5 border-emerald-500/20 text-emerald-400" },
  ],
  progressTitle: "Panel: Matrimonios de Influencia",
  progressCategory: "Matrimonios",
};

export default function MatrimoniosInfluencia() {
  return <MinistryPageLayout config={CONFIG} />;
}