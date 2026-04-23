import MinistryPageLayout from "../components/ministry/MinistryPageLayout";
import { Star, BookOpen, Heart, Users, Palette, Music, Gamepad2 } from "lucide-react";

const CONFIG = {
  id: "superkids",
  mobileTitle: "SuperKids",
  pageId: "superkids",
  tag: "MINISTERIO INFANTIL",
  title: "SuperKids",
  subtitle: "Formando la fe de los más pequeños con amor, creatividad y la Palabra del Padre.",
  heroImage: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=1600&q=80",
  icon: Star,
  // Bright, playful yellow-orange theme
  accentFrom: "from-amber-400",
  accentTo: "to-orange-500",
  accentText: "text-amber-400",
  accentBg: "bg-amber-400/15",
  accentBorder: "border-amber-400/20",
  accentGlow: "#f59e0b",
  pillars: [
    { icon: BookOpen, title: "Enseñanza Bíblica", desc: "Lecciones interactivas adaptadas a cada etapa de desarrollo con videos, títeres y actividades." },
    { icon: Music, title: "Adoración Creativa", desc: "Música, baile y arte como formas divertidas de acercarse al Padre." },
    { icon: Heart, title: "Comunidad Segura", desc: "Un ambiente protegido, lleno de amor y cuidado pastoral verificado." },
    { icon: Users, title: "Padres Equipados", desc: "Recursos digitales para que el discipulado continúe en el hogar." },
    { icon: Palette, title: "Arte y Manualidades", desc: "Talleres creativos donde los niños expresan su fe a través del arte." },
    { icon: Gamepad2, title: "Juegos con Propósito", desc: "Actividades lúdicas que refuerzan valores bíblicos de forma natural." },
  ],
  form: {
    fields: [
      { key: "parentName", placeholder: "Tu Nombre (Padre/Madre)" },
      { key: "childName", placeholder: "Nombre del Niño/a" },
      { key: "age", placeholder: "Edad del niño/a", type: "number" },
      { key: "phone", placeholder: "Teléfono" },
      { key: "email", placeholder: "Correo Electrónico", type: "email" },
    ],
    title: "¿Tu hijo quiere unirse?",
    subtitle: "Los domingos durante el servicio, contamos con SuperKids para niños de 2 a 12 años.",
    buttonLabel: "Registrar Mi Hijo/a",
    successTitle: "¡Registro Exitoso!",
    successMessage: "Hemos enviado un correo con los detalles de bienvenida. ¡Nos vemos el domingo!",
    emailSubject: "¡Bienvenido a SuperKids!",
    emailBody: (name) => `Hola ${name},\n\nNos emociona que tu familia se una a SuperKids.\nNuestro equipo te contactará pronto.\n\n¡Bendiciones!`,
  },
  quest: { id: "kids", title: "¡Misión del Día!", description: "Memoriza Josué 1:9 — Sé fuerte y valiente", xp: 50 },
  badgeType: "kids",
  quickActionsTitle: "Conecta con SuperKids",
  progressTitle: "Panel de Padres: SuperKids",
  progressCategory: "Infantil",
};

export default function SuperKids() {
  return <MinistryPageLayout config={CONFIG} />;
}