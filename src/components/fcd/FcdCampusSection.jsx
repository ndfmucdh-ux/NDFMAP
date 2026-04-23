import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { base44 } from "@/api/base44Client";
import { Building2, MapPin, Users } from "lucide-react";

export default function FcdCampusSection() {
  const [campuses, setCampuses] = useState([]);

  useEffect(() => {
    base44.entities.Campus.list("-member_count", 50).then(all => {
      setCampuses(all.filter(c => c.network === "fcd" && c.status === "active"));
    }).catch(() => {});
  }, []);

  if (campuses.length === 0) return null;

  return (
    <section className="py-20 px-4 md:px-6">
      <div className="max-w-[1100px] mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-14">
          <span className="inline-block font-sans text-[10px] font-black tracking-[4px] text-purple-400 uppercase mb-3">RED GLOBAL</span>
          <h2 className="font-serif font-black text-white text-[28px] md:text-[40px] leading-tight">Campus de la Red FCD</h2>
          <div className="w-12 h-1 bg-purple-400 mx-auto mt-4 rounded-full" />
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {campuses.map((c, i) => (
            <motion.div
              key={c.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              className="bg-ndfm-surface border border-purple-500/10 rounded-2xl p-5 hover:border-purple-400/30 transition-all"
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-purple-500/15 flex items-center justify-center overflow-hidden shrink-0">
                  {c.logo_url ? <img src={c.logo_url} className="w-full h-full object-cover" /> : <Building2 size={16} className="text-purple-400" />}
                </div>
                <div className="min-w-0">
                  <h4 className="font-serif font-bold text-white text-[15px] truncate">{c.name}</h4>
                  <div className="flex items-center gap-1 text-white/40">
                    <MapPin size={10} />
                    <span className="font-sans text-[11px]">{c.city}{c.state ? `, ${c.state}` : ""}</span>
                  </div>
                </div>
              </div>
              {c.pastor_name && (
                <p className="font-sans text-[11px] text-purple-300/60">Pastor: {c.pastor_name}</p>
              )}
              {c.member_count > 0 && (
                <div className="flex items-center gap-1 mt-2">
                  <Users size={10} className="text-white/20" />
                  <span className="font-sans text-[10px] text-white/30">{c.member_count} miembros</span>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}