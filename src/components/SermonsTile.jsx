import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Play, ChevronRight, Clock, Sparkles } from "lucide-react";
import { motion } from "framer-motion";
import UcdhWatermark from "./UcdhWatermark";

export default function SermonsTile() {
  const navigate = useNavigate();
  const [sermons, setSermons] = useState([]);

  useEffect(() => {
    base44.entities.Sermon.list("-date", 4).then(data => {
      if (data.length > 0) setSermons(data.slice(0, 4));
      else setSermons([
        { id: "s1", title: "Diseño y Propósito del Padre", speaker: "Pastor Principal", series: "Identidad en el Reino", date: "30 Mar", duration: "52 min", thumbnail: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=400&q=80" },
        { id: "s2", title: "El Hijo que Gobierna", speaker: "Pastor Principal", series: "Gobierno del Reino", date: "23 Mar", duration: "48 min", thumbnail: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&q=80" },
        { id: "s3", title: "Paternidad Espiritual", speaker: "Pastor Principal", series: "Paternidad", date: "16 Mar", duration: "55 min", thumbnail: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=400&q=80" },
        { id: "s4", title: "La Fe que Vence", speaker: "Pastor Principal", series: "Fe", date: "9 Mar", duration: "45 min", thumbnail: "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=400&q=80" },
      ]);
    }).catch(() => {});
  }, []);

  const go = () => { navigate("/blog-predicaciones"); window.scrollTo({ top: 0 }); };

  const SERMON_THUMBS = [
    "https://images.unsplash.com/photo-1507692049790-de58290a4334?w=400&q=80",
    "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=400&q=80",
    "https://images.unsplash.com/photo-1519834785169-98be25ec3f84?w=400&q=80",
    "https://images.unsplash.com/photo-1560439514-4e9645039924?w=400&q=80",
  ];
  const getThumb = (s, i) => s.thumbnail || SERMON_THUMBS[i % SERMON_THUMBS.length];

  return (
    <section className="py-3 lg:py-8 px-4 lg:px-20 max-w-[1200px] mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="bg-gradient-to-br from-ndfm-deeper to-ndfm-surface border border-ndfm-gold/15 rounded-2xl lg:rounded-[2rem] p-4 md:p-8 shadow-[0_8px_32px_rgba(209,171,92,0.08)] overflow-hidden relative group/tile"
      >
        {/* Animated glow orbs */}
        <div className="absolute -bottom-16 -left-16 w-48 h-48 bg-ndfm-gold/8 rounded-full blur-3xl pointer-events-none group-hover/tile:bg-ndfm-gold/15 transition-colors duration-700" />
        <div className="absolute -top-8 -right-8 w-32 h-32 bg-amber-500/5 rounded-full blur-2xl pointer-events-none" />
        <UcdhWatermark className="absolute bottom-3 right-3 w-12 h-12 z-0" />
        {/* Top gold accent */}
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-ndfm-gold/40 to-transparent" />
        
        <div className="flex items-center justify-between mb-5 relative z-10">
          <div className="flex items-center gap-3">
            <motion.div
              animate={{ boxShadow: ["0 0 0px rgba(209,171,92,0)", "0 0 16px rgba(209,171,92,0.3)", "0 0 0px rgba(209,171,92,0)"] }}
              transition={{ repeat: Infinity, duration: 3 }}
              className="w-9 h-9 rounded-xl bg-gradient-to-br from-ndfm-gold/20 to-amber-500/10 flex items-center justify-center border border-ndfm-gold/20"
            >
              <Play size={16} className="text-ndfm-gold ml-0.5" />
            </motion.div>
            <div>
              <span className="font-sans text-[10px] font-bold text-ndfm-gold uppercase tracking-[2px] flex items-center gap-1"><Sparkles size={9} /> MENSAJES</span>
              <h3 className="font-serif font-bold text-white text-[18px] leading-tight">Predicaciones Recientes</h3>
            </div>
          </div>
          <motion.button
            onClick={go}
            whileTap={{ scale: 0.95 }}
            className="font-sans text-[11px] font-bold text-ndfm-gold hover:text-ndfm-gold-light flex items-center gap-1 bg-ndfm-gold/10 px-3 py-1.5 rounded-full border border-ndfm-gold/20 hover:border-ndfm-gold/40 transition-all"
          >
            Ver todos <ChevronRight size={14} />
          </motion.button>
        </div>

        <div className="grid grid-cols-2 gap-3 relative z-10">
          {sermons.map((s, i) => (
            <motion.div
              key={s.id}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              whileHover={{ y: -3, transition: { duration: 0.2 } }}
              onClick={go}
              className="bg-black/30 border border-white/8 hover:border-ndfm-gold/30 rounded-xl overflow-hidden cursor-pointer transition-all group hover:shadow-[0_8px_24px_rgba(209,171,92,0.12)]"
            >
              <div className="relative h-[70px] md:h-[100px]">
                <img src={getThumb(s, i)} alt="" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <motion.div
                    whileHover={{ scale: 1.1 }}
                    className="w-8 h-8 rounded-full bg-gradient-to-br from-ndfm-gold to-amber-500 flex items-center justify-center shadow-gold"
                  >
                    <Play size={12} className="text-ndfm-dark ml-0.5" />
                  </motion.div>
                </div>
                {s.duration && (
                  <span className="absolute bottom-1.5 right-1.5 bg-black/70 text-white/70 font-sans text-[8px] font-bold px-1.5 py-0.5 rounded flex items-center gap-0.5">
                    <Clock size={7} />{s.duration}
                  </span>
                )}
                <div className="absolute bottom-0 left-0 right-0 p-2.5">
                  <span className="block font-sans text-[8px] font-bold text-ndfm-gold uppercase tracking-wider mb-0.5">{s.series}</span>
                  <h4 className="font-serif font-bold text-white text-[12px] leading-tight line-clamp-2 group-hover:text-ndfm-gold-light transition-colors duration-300">{s.title}</h4>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </section>
  );
}