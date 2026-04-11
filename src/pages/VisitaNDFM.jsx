import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { Clock, MapPin, Calendar, ArrowRight, Heart, BookOpen, Star } from "lucide-react";
import { motion } from "framer-motion";

export default function VisitaNDFM() {
  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />
      <div className="relative bg-ndfm-deeper py-28 pt-36 px-6 text-center overflow-hidden">
        <div className="absolute inset-0">
          <img src="https://images.unsplash.com/photo-1438232992991-995b7058bbb3?w=1600&q=80" alt="" className="w-full h-full object-cover opacity-20 mix-blend-luminosity" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#1A1714]/80 to-ndfm-dark" />
        </div>
        <div className="relative z-10 max-w-[680px] mx-auto">
          <BackButton />
          <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }} className="mt-8">
            <span className="inline-flex items-center gap-2 bg-ndfm-gold/20 border border-ndfm-gold/30 text-ndfm-gold font-sans text-[10px] font-bold tracking-[3px] uppercase px-5 py-2 rounded-full mb-5 shadow-lg backdrop-blur">
              <MapPin size={14} /> NOS VEMOS PRONTO
            </span>
            <h1 className="font-serif font-black text-white mb-4" style={{ fontSize: "clamp(36px,6vw,60px)", lineHeight: 1 }}>Visita NDFM</h1>
            <div className="w-12 h-1 bg-ndfm-gold mx-auto mb-6 rounded-full" />
            <p className="font-serif text-white/70 text-[18px] md:text-[20px] leading-relaxed">Te estamos esperando con los brazos abiertos. Conoce nuestros horarios y servicios.</p>
          </motion.div>
        </div>
      </div>

      <div className="py-16 px-6 lg:px-20 max-w-[1200px] mx-auto relative z-20">
        
        <div className="grid lg:grid-cols-2 gap-12 items-start mb-16">
          
          <div className="space-y-6">
            <h2 className="font-serif font-bold text-white text-[28px] mb-6">Nuestros Servicios</h2>
            
            <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-3xl p-8 hover:border-[rgba(209,171,92,0.4)] transition-colors shadow-lg">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 rounded-full bg-ndfm-gold/10 flex items-center justify-center border border-ndfm-gold/30">
                  <Calendar className="text-ndfm-gold" size={20} />
                </div>
                <div>
                  <h3 className="font-serif font-bold text-white text-[20px]">Domingos</h3>
                  <p className="font-sans text-[12px] text-white/50 uppercase tracking-wider">Celebrando Juntos al Rey de Reyes</p>
                </div>
              </div>
              <p className="font-sans text-[14px] text-white/70 flex items-center gap-2"><Clock size={14} className="text-ndfm-gold"/> 10:00 AM</p>
            </div>

            <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-3xl p-8 hover:border-[rgba(209,171,92,0.4)] transition-colors shadow-lg">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center border border-white/10">
                  <BookOpen className="text-white/60" size={20} />
                </div>
                <div>
                  <h3 className="font-serif font-bold text-white text-[20px]">Jueves</h3>
                  <p className="font-sans text-[12px] text-white/50 uppercase tracking-wider">Discipulado Dimensional</p>
                </div>
              </div>
              <p className="font-sans text-[14px] text-white/70 flex items-center gap-2"><Clock size={14} className="text-ndfm-gold"/> 7:00 PM</p>
            </div>

            <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-3xl p-8 hover:border-[rgba(209,171,92,0.4)] transition-colors shadow-lg">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center border border-white/10">
                  <Heart className="text-white/60" size={20} />
                </div>
                <div>
                  <h3 className="font-serif font-bold text-white text-[20px]">Primer Lunes del Mes</h3>
                  <p className="font-sans text-[12px] text-white/50 uppercase tracking-wider">Encuentro de Damas y Caballeros</p>
                </div>
              </div>
              <p className="font-sans text-[14px] text-white/70 flex items-center gap-2"><Clock size={14} className="text-ndfm-gold"/> 7:00 PM</p>
            </div>

            <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-3xl p-8 hover:border-[rgba(209,171,92,0.4)] transition-colors shadow-lg">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center border border-white/10">
                  <Star className="text-white/60" size={20} />
                </div>
                <div>
                  <h3 className="font-serif font-bold text-white text-[20px]">2do y 3er Martes del Mes</h3>
                  <p className="font-sans text-[12px] text-white/50 uppercase tracking-wider">Universidad UCDH</p>
                </div>
              </div>
              <p className="font-sans text-[14px] text-white/70 flex items-center gap-2"><Clock size={14} className="text-ndfm-gold"/> 7:00 PM</p>
            </div>

          </div>

          <div className="sticky top-24">
            <h2 className="font-serif font-bold text-white text-[28px] mb-6">Ubicación</h2>
            <div className="w-full h-[400px] rounded-[2rem] overflow-hidden border border-[rgba(209,171,92,0.3)] shadow-2xl mb-6">
              <iframe
                width="100%"
                height="100%"
                frameBorder="0"
                style={{ border: 0 }}
                src="https://maps.google.com/maps?q=Nacion+de+Fe+Michigan&output=embed"
                allowFullScreen
              />
            </div>
            <a href="https://maps.google.com/maps?q=Nacion+de+Fe+Michigan" target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-3 w-full bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] px-8 py-4 rounded-full hover:bg-ndfm-gold-light transition-all shadow-gold">
              Obtener Indicaciones <ArrowRight size={16} />
            </a>
          </div>

        </div>

      </div>
      <Footer />
    </div>
  );
}