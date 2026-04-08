import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { Link } from "react-router-dom";
import { Heart, Send, Users } from "lucide-react";

export default function SistemaOracion() {
  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />
      <div className="relative bg-ndfm-deeper py-28 pt-36 px-6 text-center overflow-hidden">
        <div className="absolute inset-0">
          <img src="https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=1600&q=80" alt="" className="w-full h-full object-cover opacity-15" />
          <div className="absolute inset-0 bg-[rgba(15,13,11,0.75)]" />
        </div>
        <div className="relative z-10 max-w-[680px] mx-auto">
          <BackButton />
          <div className="mt-8">
            <span className="inline-block bg-ndfm-gold text-ndfm-dark font-sans text-[10px] font-bold tracking-[3px] uppercase px-4 py-2 rounded-full mb-5">INTERCESIÓN</span>
            <h1 className="font-serif font-black text-white mb-4" style={{ fontSize: "clamp(36px,6vw,60px)" }}>Sistema de Oración</h1>
            <div className="w-8 h-0.5 bg-ndfm-gold mx-auto mb-5" />
            <p className="font-serif text-white/65 text-[17px] leading-relaxed">Una red de intercesión que sostiene en oración a cada miembro de la familia NDFM.</p>
          </div>
        </div>
      </div>

      <div className="py-16 px-6 lg:px-20 max-w-[1000px] mx-auto">
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          {[
            { icon: Heart, title: "Envía tu Petición", desc: "Comparte tu necesidad y nuestro equipo orará por ti.", href: "/peticiones" },
            { icon: Users, title: "Únete al Equipo", desc: "Sé parte del equipo de intercesión de NDFM.", href: "/voluntarios" },
            { icon: Send, title: "Muro de Oración", desc: "Ve las peticiones de la comunidad y ora por ellas.", href: "/peticiones" },
          ].map(item => {
            const Icon = item.icon;
            return (
              <Link key={item.title} to={item.href} className="bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-2xl p-6 text-center group hover:border-[rgba(209,171,92,0.45)] transition-all duration-300">
                <div className="w-12 h-12 rounded-full bg-ndfm-gold/10 flex items-center justify-center mx-auto mb-4 group-hover:bg-ndfm-gold/20 transition-colors">
                  <Icon size={22} className="text-ndfm-gold" />
                </div>
                <h3 className="font-serif font-bold text-white text-[17px] mb-2">{item.title}</h3>
                <p className="font-serif text-white/55 text-[13px] leading-relaxed">{item.desc}</p>
              </Link>
            );
          })}
        </div>

        <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.2)] rounded-2xl p-8 text-center">
          <blockquote className="font-serif italic text-white/70 text-[18px] leading-relaxed mb-4">
            "La oración eficaz del justo puede mucho."
          </blockquote>
          <p className="font-sans text-ndfm-gold text-[12px] font-bold">Santiago 5:16</p>
        </div>
      </div>
      <Footer />
    </div>
  );
}