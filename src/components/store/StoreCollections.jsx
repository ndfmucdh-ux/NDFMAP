import { motion } from "framer-motion";
import { Gift, BookOpen, Heart, Music, Gem, Palette } from "lucide-react";

const COLLECTIONS = [
  { id: "new-believer", name: "New Believer Kit", desc: "Everything for your first steps of faith", icon: Gift, gradient: "from-amber-500/15 to-yellow-500/5", border: "border-amber-500/20", text: "text-amber-400" },
  { id: "devotional", name: "Daily Devotion", desc: "Journals, guides & prayer resources", icon: BookOpen, gradient: "from-sky-500/15 to-blue-500/5", border: "border-sky-500/20", text: "text-sky-400" },
  { id: "worship", name: "Worship Essentials", desc: "For worship leaders & teams", icon: Music, gradient: "from-purple-500/15 to-indigo-500/5", border: "border-purple-500/20", text: "text-purple-400" },
  { id: "jewelry", name: "Sacred Jewelry", desc: "Handcrafted faith symbols", icon: Gem, gradient: "from-rose-500/15 to-pink-500/5", border: "border-rose-500/20", text: "text-rose-400" },
  { id: "art", name: "Sacred Art", desc: "Limited edition prints & originals", icon: Palette, gradient: "from-emerald-500/15 to-teal-500/5", border: "border-emerald-500/20", text: "text-emerald-400" },
  { id: "mission", name: "Mission Trip Gear", desc: "Outreach-ready apparel & tools", icon: Heart, gradient: "from-orange-500/15 to-red-500/5", border: "border-orange-500/20", text: "text-orange-400" },
];

export default function StoreCollections({ onSelectCollection }) {
  return (
    <section className="py-24 px-4 md:px-6 bg-ndfm-dark">
      <div className="max-w-[1100px] mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-16">
          <span className="inline-block font-sans text-[9px] font-black tracking-[6px] text-ndfm-gold/60 uppercase mb-3">CURATED WITH PURPOSE</span>
          <h2 className="font-serif font-black text-white text-[32px] md:text-[44px] leading-tight mb-4">
            Faith <span className="text-ndfm-gold">Journeys</span>
          </h2>
          <div className="w-16 h-[2px] bg-gradient-to-r from-transparent via-ndfm-gold/50 to-transparent mx-auto mb-6" />
          <p className="font-serif text-white/40 text-[15px] max-w-[500px] mx-auto">
            Curated collections designed for every season of your spiritual walk.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {COLLECTIONS.map((c, i) => (
            <motion.button
              key={c.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              onClick={() => onSelectCollection?.(c.id)}
              className={`bg-gradient-to-br ${c.gradient} border ${c.border} rounded-2xl p-6 text-left hover:scale-[1.02] transition-all duration-300 group`}
            >
              <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center mb-4 group-hover:bg-white/10 transition-colors">
                <c.icon size={20} className={c.text} />
              </div>
              <h3 className="font-serif font-bold text-white text-[17px] mb-1">{c.name}</h3>
              <p className="font-sans text-white/40 text-[12px]">{c.desc}</p>
            </motion.button>
          ))}
        </div>
      </div>
    </section>
  );
}