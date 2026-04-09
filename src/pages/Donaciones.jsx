import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { Heart, Building, Smartphone, Mail } from "lucide-react";

export default function Donaciones() {
  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />
      <div className="relative bg-ndfm-deeper py-28 pt-36 px-6 text-center">
        <div className="max-w-[680px] mx-auto">
          <BackButton />
          <div className="mt-8">
            <span className="inline-block bg-ndfm-gold text-ndfm-dark font-sans text-[10px] font-bold tracking-[3px] uppercase px-4 py-2 rounded-full mb-5">GENEROSIDAD</span>
            <h1 className="font-serif font-black text-white mb-4" style={{ fontSize: "clamp(32px,5vw,52px)" }}>Sistema de Donaciones</h1>
            <div className="w-8 h-0.5 bg-ndfm-gold mx-auto mb-5" />
            <p className="font-serif text-white/65 text-[17px] leading-relaxed">Tu generosidad hace posible que el mensaje de esperanza alcance a más personas y naciones.</p>
          </div>
        </div>
      </div>

      <div className="py-16 px-6 lg:px-20 max-w-[1100px] mx-auto">
        <div className="grid lg:grid-cols-2 gap-10">
          
          {/* Online Giving Tiles */}
          <div>
            <h2 className="font-serif font-bold text-white text-[22px] mb-6 flex items-center gap-3">
              <Heart className="text-ndfm-gold" size={24} /> Dar en Línea
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <a href="https://app.autobooks.co/pay/nacion-de-fe-una-casa-de-hijos" target="_blank" rel="noopener noreferrer" className="col-span-1 sm:col-span-2 relative h-32 bg-white rounded-3xl overflow-hidden hover:scale-[1.02] hover:shadow-[0_12px_40px_rgba(209,171,92,0.25)] transition-all duration-300 flex items-center justify-center group border border-white/10">
                <img src="https://media.base44.com/images/public/69d3233a0a95b78e1102b256/b97d02512_uuid873CAAE0-C908-4CAA-8513-11EA4C50DBF9code001library1type1mode1loctruecaptrue.jpeg" alt="Mercantile Bank" className="w-[70%] h-[70%] object-contain" />
                <div className="absolute inset-0 bg-black/5 group-hover:bg-transparent transition-colors duration-300" />
              </a>
              
              <a href="https://give.tithe.ly/?formId=cad441dc-fe65-4b80-a519-3404ff3a70ec" target="_blank" rel="noopener noreferrer" className="relative h-28 bg-[#1A2530] rounded-3xl overflow-hidden hover:scale-[1.03] hover:shadow-[0_12px_40px_rgba(209,171,92,0.2)] transition-all duration-300 flex items-center justify-center group border border-[rgba(209,171,92,0.2)]">
                <img src="https://media.base44.com/images/public/69d3233a0a95b78e1102b256/c4a13389b_uuid9DB66BB1-2E32-4F56-8CAA-C780AFD4164Acode001library1type1mode1loctruecaptrue.jpg" alt="Tithe.ly" className="w-[65%] h-[65%] object-contain" />
                <div className="absolute inset-0 bg-black/10 group-hover:bg-transparent transition-colors duration-300" />
              </a>

              <a href="https://cash.app/$NDFMUCDH" target="_blank" rel="noopener noreferrer" className="relative h-28 bg-white rounded-3xl overflow-hidden hover:scale-[1.03] hover:shadow-[0_12px_40px_rgba(209,171,92,0.2)] transition-all duration-300 flex items-center justify-center group border border-[rgba(209,171,92,0.2)]">
                <img src="https://media.base44.com/images/public/69d3233a0a95b78e1102b256/4ba43275c_Image6.jpg" alt="Cash App" className="w-[65%] h-[65%] object-contain mix-blend-multiply" />
                <div className="absolute inset-0 bg-black/5 group-hover:bg-transparent transition-colors duration-300" />
              </a>
            </div>
          </div>

          {/* Prayer Panel Section */}
          <div className="flex flex-col justify-center">
              <a href="/oracion" className="block bg-ndfm-gold/10 border border-[rgba(209,171,92,0.3)] rounded-3xl p-8 flex items-center gap-6 hover:bg-ndfm-gold/20 transition-all cursor-pointer group">
                <div className="w-16 h-16 rounded-2xl bg-ndfm-gold flex items-center justify-center flex-shrink-0 shadow-gold group-hover:scale-105 transition-transform">
                  <Heart size={28} className="text-ndfm-dark fill-ndfm-dark" />
                </div>
                <div>
                  <h3 className="font-serif font-bold text-white text-[20px] mb-2">Panel de Oración</h3>
                  <p className="font-sans text-[14px] text-white/70 leading-relaxed">Únete a nuestra red de intercesión. Deja tu petición y oremos juntos como familia.</p>
                </div>
              </a>
          </div>

        </div>

        <div className="mt-20 text-center max-w-[600px] mx-auto border-t border-white/10 pt-16">
          <Heart size={32} className="text-ndfm-gold/40 mx-auto mb-5" />
          <h3 className="font-serif font-bold text-white text-[22px] mb-3">Gracias por tu generosidad</h3>
          <p className="font-serif text-white/60 text-[15px] leading-relaxed italic">
            "Cada uno dé como propuso en su corazón: no con tristeza, ni por necesidad, porque Dios ama al dador alegre." <br/><span className="text-ndfm-gold font-sans font-semibold text-[13px] not-italic mt-2 inline-block">— 2 Corintios 9:7</span>
          </p>
        </div>
      </div>
      <Footer />
    </div>
  );
}