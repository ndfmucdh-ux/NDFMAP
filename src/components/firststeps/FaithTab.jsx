import { BookOpen, Heart, Navigation, UserPlus } from "lucide-react";
import useTx from "@/components/conectar/useTx";
import StepCard from "@/components/firststeps/StepCard";

export default function FaithTab() {
  const tx = useTx();
  const steps = [
    { icon: BookOpen, title: tx("Conoce la Palabra", "Know the Word"), desc: tx("La Biblia es el manual de vida que el Padre nos dejó. Te recomendamos comenzar con el libro de San Juan.", "The Bible is the life manual the Father gave us. We suggest starting with the book of John."), action: tx("Comenzar lectura", "Start reading"), to: "/crecer?area=biblia" },
    { icon: Heart, title: tx("Aprende a orar", "Learn to pray"), desc: tx("Orar es hablar con el Padre. Agradece, pide perdón y entrega tus preocupaciones con un corazón sincero.", "Prayer is talking with the Father. Give thanks, ask forgiveness and hand over your worries with a sincere heart."), action: tx("Ver devocionales", "See devotionals"), to: "/crecer?area=devocionales" },
    { icon: Navigation, title: tx("Congrégate", "Gather with us"), desc: tx("No fuiste diseñado para caminar solo. La iglesia es tu nueva familia espiritual.", "You were not made to walk alone. The church is your new spiritual family."), action: tx("Ver horarios", "See schedule"), to: "/calendario" },
    { icon: UserPlus, title: tx("Conéctate con un mentor", "Connect with a mentor"), desc: tx("Nuestros mentores están listos para guiarte en tus primeros pasos y resolver tus dudas.", "Our mentors are ready to guide your first steps and answer your questions."), action: tx("Buscar mentor", "Find a mentor"), to: "/mentoria" },
    { icon: BookOpen, title: tx("Fundamentos de la fe", "Foundations of faith"), desc: tx("Da tus primeros pasos de discipulado y edifica tu vida sobre las Sagradas Escrituras.", "Take your first discipleship steps and build your life on the Scriptures."), action: tx("Ir a fundamentos", "Go to foundations"), to: "/crecer?area=clases" },
  ];
  return (
    <div className="mx-auto max-w-3xl space-y-3 px-4 pb-6 pt-6 lg:px-10">
      <h2 className="mb-1 font-display text-2xl text-[#D9B972]">{tx("El camino de la fe", "The path of faith")}</h2>
      {steps.map((s, i) => <StepCard key={s.to} num={`0${i + 1}`} {...s} />)}
    </div>
  );
}