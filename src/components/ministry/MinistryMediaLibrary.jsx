import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { motion } from "framer-motion";
import { Play, FileText, Music, Image, Download } from "lucide-react";

const TYPE_ICONS = { video: Play, documento: FileText, audio: Music, imagen: Image };
const TYPE_COLORS = { video: "text-sky-400 bg-sky-400/15", documento: "text-amber-400 bg-amber-400/15", audio: "text-purple-400 bg-purple-400/15", imagen: "text-emerald-400 bg-emerald-400/15" };

export default function MinistryMediaLibrary({ ministryId, accentText, accentBg, accentBorder }) {
  const [items, setItems] = useState([]);

  useEffect(() => {
    base44.entities.BibliotecaMedia.filter({ categoria: ministryId }, "-created_date", 12)
      .then(setItems)
      .catch(() => {
        // Fallback: try general library
        base44.entities.BibliotecaMedia.list("-created_date", 6).then(setItems).catch(() => {});
      });
  }, [ministryId]);

  if (items.length === 0) return null;

  return (
    <section className="py-12 px-6 lg:px-20">
      <div className="max-w-[1200px] mx-auto">
        <div className="text-center mb-8">
          <span className="font-sans text-[9px] font-black tracking-[5px] text-white/30 uppercase">BIBLIOTECA</span>
          <h2 className="font-serif font-black text-white text-[24px] mt-2">Recursos Multimedia</h2>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((item, i) => {
            const TypeIcon = TYPE_ICONS[item.tipo] || FileText;
            const colorClass = TYPE_COLORS[item.tipo] || "text-white/50 bg-white/10";
            return (
              <motion.a
                key={item.id}
                href={item.url || "#"}
                target="_blank"
                rel="noopener noreferrer"
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.06 }}
                className={`bg-ndfm-surface border ${accentBorder} rounded-2xl p-5 flex items-start gap-4 group hover:bg-white/[0.03] transition-colors`}
              >
                <div className={`w-11 h-11 rounded-xl ${colorClass} flex items-center justify-center shrink-0`}>
                  <TypeIcon size={18} />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-sans font-bold text-white text-[14px] group-hover:text-ndfm-gold transition-colors truncate">{item.title}</h4>
                  <p className="font-sans text-white/35 text-[11px] mt-0.5 line-clamp-2">{item.descripcion || item.tipo}</p>
                </div>
                <Download size={14} className="text-white/20 group-hover:text-ndfm-gold shrink-0 mt-1 transition-colors" />
              </motion.a>
            );
          })}
        </div>
      </div>
    </section>
  );
}