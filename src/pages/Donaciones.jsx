import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { Heart, CreditCard, Building, Smartphone } from "lucide-react";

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

      <div className="py-16 px-6 lg:px-20 max-w-[1000px] mx-auto">
        <div className="grid md:grid-cols-2 gap-8">
          {/* Online Giving */}
          <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.2)] rounded-3xl p-8 lg:p-10 flex flex-col items-center text-center hover:border-[rgba(209,171,92,0.45)] hover:shadow-[0_12px_40px_rgba(0,0,0,0.4)] transition-all">
            <div className="w-16 h-16 rounded-full bg-ndfm-gold/10 flex items-center justify-center mb-6">
              <CreditCard size={28} className="text-ndfm-gold" />
            </div>
            <h2 className="font-serif font-bold text-white text-[22px] mb-3">Dar en Línea</h2>
            <p className="font-serif text-white/55 text-[15px] mb-8 leading-relaxed">Puedes realizar tu donación de forma segura a través de tarjeta de crédito, débito o PayPal.</p>
            <a href="https://www.paypal.com" target="_blank" rel="noopener noreferrer" className="w-full bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] px-8 py-4 rounded-full shadow-gold hover:bg-ndfm-gold-light transition-all flex items-center justify-center gap-2">
              <Heart size={16} /> Donar Ahora
            </a>
          </div>

          {/* Other Methods */}
          <div className="space-y-6">
            <div className="bg-[#1C1916] border border-white/10 rounded-2xl p-6 flex items-start gap-5">
              <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center flex-shrink-0">
                <Smartphone size={20} className="text-white/70" />
              </div>
              <div>
                <h3 className="font-serif font-bold text-white text-[18px] mb-1">Zelle / CashApp</h3>
                <p className="font-sans text-[13px] text-white/50 mb-2">Envía tu donación directamente usando nuestro correo oficial:</p>
                <div className="bg-ndfm-dark border border-white/5 rounded-lg px-4 py-2 font-sans font-mono text-[14px] text-ndfm-gold select-all">
                  dar@naciondefe.org
                </div>
              </div>
            </div>

            <div className="bg-[#1C1916] border border-white/10 rounded-2xl p-6 flex items-start gap-5">
              <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center flex-shrink-0">
                <Building size={20} className="text-white/70" />
              </div>
              <div>
                <h3 className="font-serif font-bold text-white text-[18px] mb-1">Transferencia Bancaria</h3>
                <p className="font-sans text-[13px] text-white/50 mb-3">Puedes realizar una transferencia directa a nuestras cuentas:</p>
                <ul className="space-y-2 font-sans text-[12px] text-white/70">
                  <li><span className="text-white/40">Banco:</span> Bank of America</li>
                  <li><span className="text-white/40">Cuenta:</span> 1234567890</li>
                  <li><span className="text-white/40">Ruta:</span> 098765432</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-16 text-center max-w-[600px] mx-auto">
          <Heart size={32} className="text-ndfm-gold/30 mx-auto mb-4" />
          <h3 className="font-serif font-bold text-white text-[20px] mb-3">Gracias por tu generosidad</h3>
          <p className="font-serif text-white/50 text-[14px] leading-relaxed">
            "Cada uno dé como propuso en su corazón: no con tristeza, ni por necesidad, porque Dios ama al dador alegre." — 2 Corintios 9:7
          </p>
        </div>
      </div>
      <Footer />
    </div>
  );
}