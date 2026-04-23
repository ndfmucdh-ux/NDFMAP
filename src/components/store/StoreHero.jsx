import { useState } from "react";
import { motion } from "framer-motion";
import { Volume2, VolumeX, ChevronDown } from "lucide-react";

export default function StoreHero({ onExplore }) {
  const [audioOn, setAudioOn] = useState(false);

  return (
    <section className="relative min-h-[100dvh] flex items-center justify-center overflow-hidden bg-gradient-to-br from-[#0A0806] via-[#1A150F] to-[#0D0B09]">
      {/* Subtle sacred radial glow */}
      <div className="absolute inset-0">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[radial-gradient(circle,rgba(209,171,92,0.06),transparent_60%)]" />
        <div className="absolute top-0 left-0 w-full h-full bg-[url('https://images.unsplash.com/photo-1507692049790-de58290a4334?w=1800&q=60')] bg-cover bg-center opacity-[0.06]" />
      </div>

      {/* Floating cross accent */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.08 }}
        transition={{ delay: 1, duration: 2 }}
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
      >
        <div className="w-px h-40 bg-gradient-to-b from-transparent via-ndfm-gold to-transparent" />
        <div className="w-24 h-px bg-gradient-to-r from-transparent via-ndfm-gold to-transparent -mt-28 -ml-12" />
      </motion.div>

      <div className="relative z-10 text-center px-6 max-w-[800px]">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.8 }}>
          <span className="inline-block font-sans text-[9px] font-black tracking-[6px] text-ndfm-gold/70 uppercase mb-6">
            FAITH · PURPOSE · BEAUTY
          </span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.8 }}
          className="font-serif font-black text-white leading-[0.95] mb-6"
          style={{ fontSize: "clamp(40px, 8vw, 80px)" }}
        >
          Sanctuary<br />
          <span className="text-ndfm-gold">Collective</span>
        </motion.h1>

        <motion.div
          initial={{ opacity: 0, scaleX: 0 }}
          animate={{ opacity: 1, scaleX: 1 }}
          transition={{ delay: 0.8, duration: 0.6 }}
          className="w-24 h-[2px] bg-gradient-to-r from-transparent via-ndfm-gold/60 to-transparent mx-auto mb-8"
        />

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1, duration: 0.8 }}
          className="font-serif text-white/45 text-[16px] md:text-[20px] leading-relaxed max-w-[550px] mx-auto mb-10"
        >
          Where faith meets beauty. Every purchase supports ministry,
          deepens devotion, and connects community.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.3, duration: 0.6 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <button
            onClick={onExplore}
            className="group relative bg-ndfm-gold hover:bg-ndfm-gold-light text-ndfm-dark font-sans font-black text-[13px] tracking-[2px] uppercase px-10 py-4 rounded-full shadow-gold hover:shadow-gold-lg transition-all duration-300"
          >
            Enter the Sanctuary
            <span className="absolute inset-0 rounded-full bg-ndfm-gold opacity-0 group-hover:opacity-20 blur-xl transition-opacity" />
          </button>
          <button
            onClick={() => window.scrollTo({ top: window.innerHeight * 2, behavior: "smooth" })}
            className="font-sans text-[12px] font-bold text-white/40 hover:text-ndfm-gold transition-colors tracking-[2px] uppercase flex items-center gap-2"
          >
            Explore Collections <ChevronDown size={14} />
          </button>
        </motion.div>
      </div>

      {/* Ambient audio toggle */}
      <button
        onClick={() => setAudioOn(!audioOn)}
        className="absolute bottom-8 right-8 z-20 flex items-center gap-2 bg-white/5 border border-white/10 hover:border-ndfm-gold/30 px-4 py-2.5 rounded-full text-white/30 hover:text-ndfm-gold font-sans text-[10px] font-bold transition-all"
      >
        {audioOn ? <Volume2 size={14} /> : <VolumeX size={14} />}
        {audioOn ? "Sacred Sound On" : "Sacred Sound"}
      </button>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2"
      >
        <div className="w-5 h-8 border border-white/15 rounded-full flex justify-center pt-1.5">
          <motion.div animate={{ y: [0, 8, 0] }} transition={{ repeat: Infinity, duration: 2 }} className="w-1 h-1.5 bg-ndfm-gold/50 rounded-full" />
        </div>
      </motion.div>
    </section>
  );
}