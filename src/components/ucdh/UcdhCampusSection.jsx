import { motion } from "framer-motion";
import { MapPin, Globe, Church } from "lucide-react";

const CAMPUSES = [
  {
    name: "Nación de Fe — Kissimmee, FL",
    type: "Campus Principal",
    desc: "Sede internacional de la Red Apostólica Nación de Fe bajo el liderazgo de los Apóstoles Rafael y Claribel Mojica.",
    icon: Globe,
  },
  {
    name: "Nación de Fe Michigan Campus",
    type: "Awaken · Campus Michigan",
    desc: "Casa Apostólica de Avivamiento en 1601 Arboretum Dr SE, Grand Rapids, Michigan 49546, bajo el liderazgo de los Apóstoles Danny y Damaris Soria.",
    icon: Church,
  },
  {
    name: "Awaken Apostolic Network",
    type: "Red Apostólica Awaken",
    desc: "Iglesias Awaken, Casas de Vida y centros de formación apostólica conectados para equipar líderes y servir a las naciones.",
    icon: MapPin,
  },
];

export default function UcdhCampusSection() {
  return (
    <section className="py-20 px-4 md:px-6">
      <div className="max-w-[1100px] mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-14">
          <span className="inline-block font-sans text-[10px] font-black tracking-[4px] text-ndfm-gold uppercase mb-3">PRESENCIA GLOBAL</span>
          <h2 className="font-serif font-black text-white text-[28px] md:text-[40px] leading-tight">Nuestros Campus</h2>
          <div className="w-12 h-1 bg-ndfm-gold mx-auto mt-4 rounded-full" />
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {CAMPUSES.map((c, i) => {
            const Icon = c.icon;
            return (
              <motion.div
                key={c.name}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.12, duration: 0.5 }}
                className="relative bg-ndfm-surface border border-white/8 hover:border-ndfm-gold/40 rounded-2xl p-7 transition-all duration-300 group hover:shadow-[0_12px_40px_rgba(209,171,92,0.1)]"
              >
                <div className="w-12 h-12 rounded-xl bg-ndfm-gold/10 flex items-center justify-center mb-5 group-hover:bg-ndfm-gold/20 transition-colors">
                  <Icon size={22} className="text-ndfm-gold" strokeWidth={1.8} />
                </div>
                <span className="block font-sans text-[9px] font-black tracking-[2px] text-ndfm-gold uppercase mb-2">{c.type}</span>
                <h4 className="font-serif font-bold text-white text-[17px] mb-3 leading-tight group-hover:text-ndfm-gold transition-colors">{c.name}</h4>
                <p className="font-sans text-white/45 text-[13px] leading-[1.8]">{c.desc}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}