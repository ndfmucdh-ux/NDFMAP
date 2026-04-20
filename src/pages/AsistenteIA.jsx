import { useState } from "react";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import NdfmAiChat from "../components/NdfmAiChat";
import BackButton from "../components/BackButton";
import { Bot, Sparkles, BookOpen, Calendar, Heart, MessageCircle } from "lucide-react";
import MinistryDailyQuest from "../components/ministry/MinistryDailyQuest";

const SUGGESTIONS = [
  { icon: Calendar, text: "¿Cuáles son los horarios de servicio?" },
  { icon: BookOpen, text: "¿Qué enseñanzas tiene Ap. Rafael Mojica?" },
  { icon: Heart, text: "¿Cómo puedo unirme a una Casa de Vida?" },
  { icon: MessageCircle, text: "¿Cuáles son los ministerios de NDFM?" },
];

export default function AsistenteIA() {
  const [chatOpen, setChatOpen] = useState(false);

  return (
    <div className="min-h-screen bg-ndfm-dark">
      <Nav />
      <div className="pt-20 lg:pt-24 pb-32 px-4 lg:px-20 max-w-[800px] mx-auto">
        <BackButton />

        <div className="text-center mt-8 mb-10">
          <div className="w-16 h-16 rounded-2xl bg-ndfm-gold/15 border border-ndfm-gold/30 flex items-center justify-center mx-auto mb-4">
            <Bot size={28} className="text-ndfm-gold" />
          </div>
          <span className="font-sans text-[10px] font-black tracking-[3px] text-ndfm-gold uppercase">ASISTENTE INTELIGENTE</span>
          <h1 className="font-serif font-black text-white text-[28px] md:text-[36px] mt-2">Pregunta sobre NDFM</h1>
          <p className="font-sans text-[13px] text-white/50 mt-2 max-w-[500px] mx-auto leading-relaxed">
            Nuestro asistente IA responde usando las enseñanzas apostólicas, sermones, devocionales y toda la información de Nación de Fe Michigan.
          </p>
        </div>

        <MinistryDailyQuest
          ministryId="asistente-ia"
          questTitle="Pregunta al IA"
          questDescription="Hazle una pregunta espiritual o sobre la iglesia al asistente"
          xpReward={10}
        />

        {/* Suggestion cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8">
          {SUGGESTIONS.map((s, i) => (
            <button key={i} onClick={() => setChatOpen(true)}
              className="flex items-center gap-3 bg-ndfm-surface border border-white/8 rounded-2xl p-4 text-left hover:border-ndfm-gold/25 transition-all group">
              <div className="w-10 h-10 rounded-xl bg-ndfm-gold/10 flex items-center justify-center shrink-0">
                <s.icon size={18} className="text-ndfm-gold" />
              </div>
              <p className="font-sans text-[13px] text-white/70 group-hover:text-white transition-colors">{s.text}</p>
            </button>
          ))}
        </div>

        {/* CTA button */}
        <div className="text-center">
          <button onClick={() => setChatOpen(true)}
            className="inline-flex items-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans text-[14px] font-bold px-8 py-3.5 rounded-full shadow-gold hover:bg-ndfm-gold-light hover:scale-[1.03] active:scale-[0.97] transition-all">
            <Sparkles size={18} /> Iniciar conversación
          </button>
        </div>

        {/* Knowledge base info */}
        <div className="mt-12 bg-ndfm-surface border border-white/6 rounded-2xl p-6">
          <h3 className="font-sans text-[11px] font-black text-white/40 uppercase tracking-wider mb-4">BASE DE CONOCIMIENTO</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
            {[
              { label: "Sermones", icon: BookOpen },
              { label: "Devocionales", icon: Heart },
              { label: "Eventos", icon: Calendar },
              { label: "Ministerios", icon: MessageCircle },
            ].map((item, i) => (
              <div key={i} className="flex flex-col items-center gap-2">
                <item.icon size={20} className="text-ndfm-gold/60" />
                <span className="font-sans text-[11px] text-white/50">{item.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {chatOpen && <NdfmAiChat onClose={() => setChatOpen(false)} />}
      <Footer />
    </div>
  );
}