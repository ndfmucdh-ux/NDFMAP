import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { BookOpen, Heart, Star, Sparkles, Navigation } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

export default function NuevosCreyentes() {
  return (
    <div className="bg-ndfm-dark min-h-screen font-serif text-white">
      <Nav />
      <div className="relative bg-ndfm-deeper py-28 pt-36 px-6 text-center overflow-hidden">
        <div className="absolute inset-0">
          <img src="https://images.unsplash.com/photo-1511895426328-dc8714191011?w=1600&q=80" alt="" className="w-full h-full object-cover opacity-30 mix-blend-luminosity" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#1A1714]/80 to-ndfm-dark" />
        </div>
        <div className="relative z-10 max-w-[680px] mx-auto">
          <BackButton />
          <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }} className="mt-8">
            <span className="inline-flex items-center gap-2 bg-ndfm-gold/20 border border-ndfm-gold/30 text-ndfm-gold font-sans text-[10px] font-bold tracking-[3px] uppercase px-5 py-2 rounded-full mb-5 shadow-lg backdrop-blur">
              <Sparkles size={14} /> BIENVENIDO A LA FAMILIA
            </span>
            <h1 className="font-serif font-black text-white mb-4" style={{ fontSize: "clamp(36px,6vw,60px)", lineHeight: 1 }}>Tus Primeros Pasos</h1>
            <div className="w-12 h-1 bg-ndfm-gold mx-auto mb-6 rounded-full" />
            <p className="font-serif text-white/70 text-[18px] md:text-[20px] leading-relaxed">Has tomado la mejor decisión de tu vida. Ahora queremos acompañarte a descubrir tu nueva identidad en el Padre.</p>
          </motion.div>
        </div>
      </div>

      <div className="py-16 px-6 lg:px-20 max-w-[1000px] mx-auto relative z-20">
        
        {/* Step 1 */}
        <motion.div initial={{ y: 20, opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true }} className="bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-3xl p-8 md:p-10 mb-8 flex flex-col md:flex-row items-center gap-8 shadow-xl hover:border-[rgba(209,171,92,0.5)] transition-colors group">
          <div className="w-24 h-24 rounded-full bg-ndfm-gold/10 border border-ndfm-gold/30 flex items-center justify-center shrink-0 group-hover:bg-ndfm-gold/20 transition-colors">
            <span className="font-serif font-black text-ndfm-gold text-[40px] group-hover:scale-110 transition-transform">01</span>
          </div>
          <div className="flex-1 text-center md:text-left">
            <h2 className="font-serif font-bold text-white text-[24px] mb-3">Conoce la Palabra</h2>
            <p className="font-sans text-[15px] text-white/60 leading-relaxed mb-6">
              La Biblia es el manual de vida que el Padre nos dejó. Te recomendamos comenzar leyendo el libro de <strong>San Juan</strong>, donde conocerás de cerca el corazón de Jesús.
            </p>
            <div className="bg-[#1A1714] border border-white/5 rounded-2xl p-5 mb-6 text-left group-hover:border-[rgba(209,171,92,0.3)] transition-colors">
              <p className="font-serif italic text-white/80 text-[15px] leading-relaxed">
                "De modo que si alguno está en Cristo, nueva criatura es; las cosas viejas pasaron; he aquí todas son hechas nuevas."
              </p>
              <span className="block mt-3 font-sans font-bold text-ndfm-gold text-[11px] uppercase tracking-wider">2 Corintios 5:17</span>
            </div>
            <Link to="/biblia?book=43&chapter=1" className="inline-flex items-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] px-8 py-3.5 rounded-full shadow-gold hover:bg-ndfm-gold-light transition-all">
              <BookOpen size={16} /> Comenzar a leer San Juan
            </Link>
          </div>
        </motion.div>

        {/* Step 2 */}
        <motion.div initial={{ y: 20, opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true }} className="bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-3xl p-8 md:p-10 mb-8 flex flex-col md:flex-row items-center gap-8 shadow-xl hover:border-[rgba(209,171,92,0.5)] transition-colors group">
          <div className="w-24 h-24 rounded-full bg-ndfm-gold/10 border border-ndfm-gold/30 flex items-center justify-center shrink-0 group-hover:bg-ndfm-gold/20 transition-colors">
            <span className="font-serif font-black text-ndfm-gold text-[40px] group-hover:scale-110 transition-transform">02</span>
          </div>
          <div className="flex-1 text-center md:text-left">
            <h2 className="font-serif font-bold text-white text-[24px] mb-3">Aprende a Orar</h2>
            <p className="font-sans text-[15px] text-white/60 leading-relaxed mb-6">
              Orar es simplemente hablar con el Padre. No necesitas palabras elocuentes, solo un corazón sincero. Agradece, pide y escucha.
            </p>
            <div className="bg-[#1A1714] border border-white/5 rounded-2xl p-5 mb-6 text-left flex gap-4 items-start group-hover:border-[rgba(209,171,92,0.3)] transition-colors">
              <Heart className="text-ndfm-gold shrink-0 mt-1" size={20} />
              <div>
                <h4 className="font-sans font-bold text-white text-[14px] mb-1">Un modelo sencillo:</h4>
                <p className="font-sans text-[13px] text-white/50"><strong>Agradece</strong> por un nuevo día.<br/><strong>Pide perdón</strong> por tus errores.<br/><strong>Entrega</strong> tus preocupaciones al Padre.</p>
              </div>
            </div>
            <Link to="/devocionales" className="inline-flex items-center gap-2 bg-white/10 text-white border border-white/20 font-sans font-bold text-[13px] px-8 py-3.5 rounded-full hover:bg-white/20 transition-all">
              <Star size={16} /> Leer devocionales diarios
            </Link>
          </div>
        </motion.div>

        {/* Step 3 */}
        <motion.div initial={{ y: 20, opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true }} className="bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-3xl p-8 md:p-10 flex flex-col md:flex-row items-center gap-8 shadow-xl hover:border-[rgba(209,171,92,0.5)] transition-colors group">
          <div className="w-24 h-24 rounded-full bg-ndfm-gold/10 border border-ndfm-gold/30 flex items-center justify-center shrink-0 group-hover:bg-ndfm-gold/20 transition-colors">
            <span className="font-serif font-black text-ndfm-gold text-[40px] group-hover:scale-110 transition-transform">03</span>
          </div>
          <div className="flex-1 text-center md:text-left">
            <h2 className="font-serif font-bold text-white text-[24px] mb-3">Congrégate</h2>
            <p className="font-sans text-[15px] text-white/60 leading-relaxed mb-6">
              No fuiste diseñado para caminar solo. La iglesia es tu nueva familia espiritual. Te esperamos para celebrar juntos.
            </p>
            <div className="bg-[#1A1714] border border-white/5 rounded-2xl p-5 mb-6 text-left group-hover:border-[rgba(209,171,92,0.3)] transition-colors">
              <p className="font-serif italic text-white/80 text-[15px] leading-relaxed">
                "No dejando de congregarnos, como algunos tienen por costumbre, sino exhortándonos..."
              </p>
              <span className="block mt-3 font-sans font-bold text-ndfm-gold text-[11px] uppercase tracking-wider">Hebreos 10:25</span>
            </div>
            <Link to="/visita" className="inline-flex items-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] px-8 py-3.5 rounded-full shadow-gold hover:bg-ndfm-gold-light transition-all">
              <Navigation size={16} /> Planea tu visita hoy
            </Link>
          </div>
        </motion.div>

      </div>
      <Footer />
    </div>
  );
}