import { motion } from "framer-motion";
import { ChevronRight, Sparkles } from "lucide-react";

export default function TourStepCard({ step, stepImage, onAction, onNavigate }) {
  const Icon = step.icon;

  return (
    <div className="flex flex-col gap-0">
      {/* Hero Image with overlay */}
      <div className="relative h-[35vh] md:h-[40vh] overflow-hidden">
        <motion.img
          src={stepImage}
          alt=""
          className="w-full h-full object-cover"
          initial={{ scale: 1.1 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1.2, ease: "easeOut" }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ndfm-dark via-ndfm-dark/40 to-transparent" />
        
        {/* Floating icon badge */}
        <motion.div
          initial={{ scale: 0, rotate: -20 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ delay: 0.3, type: "spring", stiffness: 200 }}
          className="absolute bottom-16 left-5 md:left-8"
        >
          <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${step.gradient} flex items-center justify-center shadow-[0_8px_32px_rgba(0,0,0,0.4)] border border-white/20`}>
            <Icon size={24} className="text-white" />
          </div>
        </motion.div>
        
        <div className="absolute bottom-0 left-0 right-0 p-5 md:p-8">
          <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }}>
            <p className="font-sans text-[10px] font-bold text-ndfm-gold uppercase tracking-[3px] mb-1">{step.subtitle}</p>
            <h1 className="font-serif font-black text-white text-[28px] md:text-[44px] leading-[1.05]">{step.title}</h1>
          </motion.div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-[800px] mx-auto w-full px-5 py-5 space-y-5">
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="font-serif text-white/75 text-[15px] md:text-[18px] leading-relaxed"
        >
          {step.description}
        </motion.p>

        {/* Tips */}
        {step.tips && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45 }}
            className="bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/8 rounded-2xl p-5"
          >
            <h3 className="font-sans font-bold text-ndfm-gold text-[10px] uppercase tracking-[2px] mb-3 flex items-center gap-2">
              <Sparkles size={12} /> CONSEJOS CLAVE
            </h3>
            <div className="space-y-2.5">
              {step.tips.map((tip, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 + i * 0.1 }}
                  className="flex items-start gap-3"
                >
                  <div className={`w-7 h-7 rounded-lg bg-gradient-to-br ${step.gradient} flex items-center justify-center shrink-0 mt-0.5 shadow-lg`}>
                    <span className="font-sans font-black text-white text-[10px]">{i + 1}</span>
                  </div>
                  <p className="font-sans text-[13px] text-white/60 leading-relaxed">{tip}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* CTA */}
        {step.action && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>
            <button
              onClick={onAction}
              className={`inline-flex items-center gap-2 bg-gradient-to-r ${step.gradient} text-white font-sans font-bold text-[14px] px-7 py-3.5 rounded-full shadow-lg hover:shadow-xl active:scale-[0.97] transition-all`}
            >
              {step.action.label} <ChevronRight size={16} />
            </button>
          </motion.div>
        )}
      </div>
    </div>
  );
}