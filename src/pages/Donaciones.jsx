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

          {/* Other Methods */}
          <div>
            <h2 className="font-serif font-bold text-white text-[22px] mb-6 flex items-center gap-3">
              <Building className="text-ndfm-gold" size={24} /> Otros Métodos
            </h2>
            <div className="space-y-4">
              
              {/* Zelle Tile */}
              <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-3xl p-6 flex items-center gap-5 hover:border-[rgba(209,171,92,0.35)] transition-all group">
                <div className="w-14 h-14 rounded-2xl bg-ndfm-gold/10 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
                  <Smartphone size={24} className="text-ndfm-gold" />
                </div>
                <div className="flex-1">
                  <h3 className="font-serif font-bold text-white text-[18px] mb-1">Zelle</h3>
                  <p className="font-sans text-[13px] text-white/50 mb-2">Donación directa por correo</p>
                  <div className="inline-flex items-center gap-2 bg-ndfm-dark border border-white/10 rounded-lg px-4 py-2 font-sans font-mono text-[14px] text-ndfm-gold select-all">
                    <Mail size={14} className="text-white/30" /> dar@naciondefe.org
                  </div>
                </div>
              </div>

              {/* Bank Transfer Tile */}
              <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-3xl p-6 flex items-center gap-5 hover:border-[rgba(209,171,92,0.35)] transition-all group">
                <div className="w-14 h-14 rounded-2xl bg-ndfm-gold/10 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
                  <Building size={24} className="text-ndfm-gold" />
                </div>
                <div className="flex-1">
                  <h3 className="font-serif font-bold text-white text-[18px] mb-1">Transferencia Bancaria</h3>
                  <p className="font-sans text-[13px] text-white/50 mb-3">Bank of America</p>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-ndfm-dark border border-white/10 rounded-lg px-3 py-2">
                      <p className="font-sans text-[10px] text-white/40 uppercase mb-0.5">Cuenta</p>
                      <p className="font-sans font-mono text-[13px] text-white select-all">1234567890</p>
                    </div>
                    <div className="bg-ndfm-dark border border-white/10 rounded-lg px-3 py-2">
                      <p className="font-sans text-[10px] text-white/40 uppercase mb-0.5">Ruta</p>
                      <p className="font-sans font-mono text-[13px] text-white select-all">098765432</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Prayer Panel Banner */}
              <a href="/oracion" className="block bg-ndfm-gold/10 border border-[rgba(209,171,92,0.3)] rounded-3xl p-6 flex items-center gap-5 hover:bg-ndfm-gold/20 transition-all cursor-pointer mt-6 group">
                <div className="w-14 h-14 rounded-2xl bg-ndfm-gold flex items-center justify-center flex-shrink-0 shadow-gold group-hover:scale-105 transition-transform">
                  <Heart size={24} className="text-ndfm-dark fill-ndfm-dark" />
                </div>
                <div>
                  <h3 className="font-serif font-bold text-white text-[18px] mb-1">Panel de Oración</h3>
                  <p className="font-sans text-[13px] text-white/70">Deja tu petición y oremos juntos.</p>
                </div>
              </a>
            </div>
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