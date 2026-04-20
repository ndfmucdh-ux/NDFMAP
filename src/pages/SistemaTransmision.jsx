import { useState } from "react";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import MobileHeader from "../components/MobileHeader";
import EditableHeader from "../components/EditableHeader";
import { Play, Radio, Youtube, Clock, Calendar, Bell, Users, Wifi, ExternalLink } from "lucide-react";
import { motion } from "framer-motion";
import MinistryDailyQuest from "../components/ministry/MinistryDailyQuest";

function LiveVideoPlayer() {
  const ytChannelUrl = "https://www.youtube.com/@naciondefe/live";
  const ytChannelVideos = "https://www.youtube.com/@naciondefe";

  return (
    <div className="aspect-video w-full bg-gradient-to-br from-ndfm-deeper to-ndfm-surface rounded-xl overflow-hidden relative border border-white/10">
      <img
        src="https://images.unsplash.com/photo-1478147427282-58a87a120781?w=1200&q=80"
        alt=""
        className="absolute inset-0 w-full h-full object-cover opacity-20"
      />
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <motion.div
          animate={{ scale: [1, 1.1, 1], boxShadow: ["0 0 0px rgba(209,171,92,0)", "0 0 30px rgba(209,171,92,0.4)", "0 0 0px rgba(209,171,92,0)"] }}
          transition={{ repeat: Infinity, duration: 2.5 }}
          className="w-20 h-20 rounded-full bg-gradient-to-br from-red-600 to-red-500 flex items-center justify-center mb-5 shadow-lg"
        >
          <Play size={32} className="text-white ml-1" />
        </motion.div>
        <p className="font-serif text-white text-[20px] font-bold mb-1">Transmisión En Vivo</p>
        <p className="font-sans text-white/50 text-[13px] mb-6 text-center px-6">Domingos 11:00 AM — Toca para abrir en YouTube</p>
        <div className="flex flex-col sm:flex-row gap-3">
          <a href={ytChannelUrl} target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-red-600 hover:bg-red-500 text-white font-sans font-bold text-[13px] px-7 py-3.5 rounded-full transition-all shadow-lg">
            <Radio size={16} /> Ver En Vivo <ExternalLink size={12} />
          </a>
          <a href={ytChannelVideos} target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white font-sans font-bold text-[13px] px-7 py-3.5 rounded-full transition-all border border-white/20">
            <Youtube size={16} /> Canal de YouTube
          </a>
        </div>
      </div>
    </div>
  );
}

const SCHEDULE = [
  { day: "Domingos", time: "11:00 AM", label: "Servicio Principal", icon: Radio, color: "from-ndfm-gold to-amber-600" },
  { day: "Miércoles", time: "7:00 PM", label: "Estudio Bíblico", icon: Play, color: "from-purple-500 to-indigo-600" },
  { day: "Viernes", time: "8:00 PM", label: "Noche de Oración", icon: Bell, color: "from-cyan-500 to-blue-600" },
];

export default function SistemaTransmision() {
  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />
      <MobileHeader title="En Vivo" />

      <div className="relative bg-ndfm-deeper py-28 pt-36 px-6 text-center overflow-hidden">
        <div className="relative z-10 max-w-[680px] mx-auto hidden lg:block mb-4"><BackButton /></div>
        <EditableHeader pageId="sistema-transmision" icon={Radio} defaultTag="EN VIVO / TRANSMISIÓN" defaultTitle="En Vivo" defaultSubtitle="Conéctate a nuestros servicios en vivo desde cualquier lugar del mundo." defaultImage="https://images.unsplash.com/photo-1438232992991-995b7058bbb3?w=1600&q=80" />
      </div>

      <div className="max-w-[1100px] mx-auto px-6 lg:px-20 pt-8">
        <MinistryDailyQuest
          ministryId="envivo"
          questTitle="Conecta en Vivo"
          questDescription="Mira el servicio en vivo o un mensaje reciente en YouTube"
          xpReward={20}
        />
      </div>
      <div className="max-w-[1100px] mx-auto px-6 lg:px-20 py-12">

        {/* Live Indicator */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-red-500/10 to-ndfm-surface border border-red-500/20 rounded-[2rem] p-6 mb-10 flex items-center gap-4">
          <div className="relative">
            <div className="w-14 h-14 rounded-full bg-red-500/20 flex items-center justify-center">
              <Wifi size={24} className="text-red-400" />
            </div>
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full flex items-center justify-center">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-red-300" />
            </span>
          </div>
          <div>
            <h3 className="font-serif font-bold text-white text-[18px]">Estado de Transmisión</h3>
            <p className="font-sans text-[13px] text-white/50">Verifica en nuestro canal de YouTube si hay un servicio en vivo ahora.</p>
          </div>
        </motion.div>

        {/* Video Player */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="relative rounded-[2rem] overflow-hidden shadow-[0_20px_60px_rgba(0,0,0,0.5)] mb-12 border border-white/10">
          <LiveVideoPlayer />
        </motion.div>

        {/* Schedule */}
        <div className="mb-12">
          <h2 className="font-sans text-[11px] font-bold text-ndfm-gold uppercase tracking-[3px] mb-6">✦ HORARIOS DE TRANSMISIÓN</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {SCHEDULE.map((s, i) => {
              const Icon = s.icon;
              return (
                <motion.div key={s.day} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 + i * 0.1 }}
                  className="bg-ndfm-surface border border-white/8 rounded-2xl p-6 hover:border-ndfm-gold/30 transition-all group relative overflow-hidden">
                  <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${s.color}`} />
                  <div className="flex items-center gap-4 mb-4">
                    <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${s.color} flex items-center justify-center shadow-lg`}>
                      <Icon size={22} className="text-white" />
                    </div>
                    <div>
                      <h3 className="font-serif font-bold text-white text-[18px]">{s.day}</h3>
                      <p className="font-sans text-[12px] text-white/50">{s.label}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 bg-white/5 rounded-xl p-3 border border-white/5">
                    <Clock size={16} className="text-ndfm-gold" />
                    <span className="font-sans font-bold text-white text-[16px]">{s.time}</span>
                    <span className="font-sans text-[11px] text-white/40 ml-auto">EST</span>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* CTA */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
          className="bg-gradient-to-br from-red-600/20 to-ndfm-surface border border-red-500/20 rounded-[2rem] p-10 text-center relative overflow-hidden">
          <div className="absolute -top-20 -right-20 w-60 h-60 bg-red-500/10 rounded-full blur-3xl" />
          <div className="relative z-10">
            <Youtube size={48} className="text-red-400 mx-auto mb-4" />
            <h3 className="font-serif font-black text-white text-[28px] mb-3">¿Te Perdiste un Servicio?</h3>
            <p className="font-sans text-[15px] text-white/60 mb-6 max-w-[500px] mx-auto">Todos nuestros mensajes están disponibles en nuestro canal de YouTube. Suscríbete para no perderte ninguno.</p>
            <a href="https://www.youtube.com/@naciondefe" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-3 bg-red-600 hover:bg-red-500 text-white font-sans font-bold text-[14px] px-10 py-4 rounded-full transition-all shadow-lg">
              <Youtube size={20} /> Suscribirse en YouTube
            </a>
          </div>
        </motion.div>
      </div>
      <Footer />
    </div>
  );
}