import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { Download, FileText, Music, BookOpen } from "lucide-react";

const RESOURCES = [
  { icon: BookOpen, title: "Guía de Estudio — Identidad en el Reino", type: "PDF", size: "2.4 MB", category: "Estudio" },
  { icon: FileText, title: "Manual de Casa de Vida", type: "PDF", size: "1.8 MB", category: "Discipulado" },
  { icon: Music, title: "Setlist de Adoración — Abril 2026", type: "PDF", size: "0.5 MB", category: "Adoración" },
  { icon: BookOpen, title: "Devocional Semanal — Semana 14", type: "PDF", size: "1.1 MB", category: "Devocional" },
  { icon: FileText, title: "Material SuperKids — Mes de Abril", type: "PDF", size: "3.2 MB", category: "Infantil" },
  { icon: FileText, title: "Formulario de Voluntariado", type: "PDF", size: "0.3 MB", category: "Servicio" },
];

export default function CentroDescargas() {
  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />
      <div className="relative bg-ndfm-deeper py-28 pt-36 px-6 text-center">
        <div className="max-w-[680px] mx-auto">
          <BackButton />
          <div className="mt-8">
            <span className="inline-block bg-ndfm-gold text-ndfm-dark font-sans text-[10px] font-bold tracking-[3px] uppercase px-4 py-2 rounded-full mb-5">RECURSOS</span>
            <h1 className="font-serif font-black text-white mb-4" style={{ fontSize: "clamp(36px,6vw,60px)" }}>Centro de Descargas</h1>
            <div className="w-8 h-0.5 bg-ndfm-gold mx-auto mb-5" />
            <p className="font-serif text-white/65 text-[17px] leading-relaxed">Materiales, guías y recursos para tu crecimiento espiritual y el de tu familia.</p>
          </div>
        </div>
      </div>
      <div className="py-16 px-6 lg:px-20 max-w-[900px] mx-auto">
        <div className="space-y-4">
          {RESOURCES.map(r => {
            const Icon = r.icon;
            return (
              <div key={r.title} className="bg-ndfm-surface border border-[rgba(209,171,92,0.12)] rounded-2xl p-5 flex items-center gap-4 group hover:border-[rgba(209,171,92,0.4)] transition-all duration-300">
                <div className="w-10 h-10 rounded-xl bg-ndfm-gold/10 flex items-center justify-center flex-shrink-0">
                  <Icon size={18} className="text-ndfm-gold" />
                </div>
                <div className="flex-1">
                  <h3 className="font-serif font-bold text-white text-[15px] mb-0.5">{r.title}</h3>
                  <p className="font-sans text-[11px] text-white/40">{r.type} · {r.size} · <span className="text-ndfm-gold/60">{r.category}</span></p>
                </div>
                <button className="flex items-center gap-2 font-sans text-[12px] font-semibold text-ndfm-gold border border-[rgba(209,171,92,0.3)] px-4 py-2 rounded-full hover:bg-ndfm-gold hover:text-ndfm-dark transition-all">
                  <Download size={13} /> Descargar
                </button>
              </div>
            );
          })}
        </div>
      </div>
      <Footer />
    </div>
  );
}