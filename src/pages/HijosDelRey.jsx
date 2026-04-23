import MinistryPageLayout from "../components/ministry/MinistryPageLayout";
import { Shield, Target, Users, Flame, Swords, Mountain } from "lucide-react";

const CONFIG = {
  id: "hijos-del-rey",
  mobileTitle: "Hijos del Rey",
  pageId: "hijos-del-rey",
  tag: "MINISTERIO DE HOMBRES",
  title: "Hijos del Rey",
  subtitle: "Hombres de integridad, formados para ser sacerdotes, líderes y constructores del Reino.",
  heroImage: "https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?w=1600&q=80",
  icon: Shield,
  // Bold steel-blue/slate theme for masculine strength
  accentFrom: "from-slate-400",
  accentTo: "to-blue-700",
  accentText: "text-slate-300",
  accentBg: "bg-slate-400/15",
  accentBorder: "border-slate-400/20",
  accentGlow: "#94a3b8",
  pillars: [
    { icon: Target, title: "Liderazgo y Sacerdocio", desc: "Asumimos nuestro rol como líderes espirituales, proveyendo, protegiendo y guiando a nuestras familias." },
    { icon: Flame, title: "Fuerza y Carácter", desc: "Forjamos un carácter inquebrantable basado en la Palabra, rindiendo cuentas unos a otros." },
    { icon: Users, title: "Hermandad Sólida", desc: "Creamos vínculos fuertes entre hombres a través de retiros, desayunos de oración y grupos." },
    { icon: Swords, title: "Guerreros de Oración", desc: "Intercedemos con autoridad por nuestras familias, iglesia y nación." },
    { icon: Mountain, title: "Retiros de Hombres", desc: "Experiencias en la naturaleza que forjan carácter, disciplina y conexión profunda." },
    { icon: Shield, title: "Accountability", desc: "Grupos de rendición de cuentas donde caminamos con transparencia y valentía." },
  ],
  form: {
    fields: [
      { key: "name", placeholder: "Tu Nombre y Apellido" },
      { key: "email", placeholder: "Correo Electrónico", type: "email" },
      { key: "phone", placeholder: "Teléfono / WhatsApp" },
    ],
    title: "Conéctate al Grupo",
    subtitle: "El hierro se afila con el hierro. Ingresa tus datos para recibir invitaciones a desayunos, retiros y grupos.",
    buttonLabel: "Unirme a Hijos del Rey",
    successTitle: "¡Nos Vemos Pronto!",
    successMessage: "Revisa tu correo. Te avisaremos sobre nuestra próxima reunión de hombres.",
    emailSubject: "¡Bienvenido a Hijos del Rey!",
    emailBody: (name) => `Hola ${name},\n\nEs tiempo de levantarse y liderar con el carácter de Cristo.\nPronto te enviaremos la información de nuestras reuniones.\n\n¡Un fuerte abrazo!`,
  },
  quest: { id: "men", title: "Misión del Guerrero", description: "Ora por tu familia hoy y lee Josué 1:9", xp: 40 },
  badgeType: "men",
  quickActionsTitle: "Conecta con tus Hermanos",
  progressTitle: "Mi Progreso: Hijos del Rey",
  progressCategory: "Hombres",
};

export default function HijosDelRey() {
  return <MinistryPageLayout config={CONFIG} />;
}