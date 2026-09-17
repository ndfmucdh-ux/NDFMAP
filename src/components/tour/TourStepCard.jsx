import { motion } from "framer-motion";
import { ChevronRight, Sparkles } from "lucide-react";
import AnimatedIcon from "../AnimatedIcon";

export default function TourStepCard({ step, stepImage, onAction, onNavigate }) {
  const Icon = step.icon;

  return (
    <div className="flex flex-col gap-0 bg-ndfm-dark">
      {/* Hero Image with overlay */}
      <div className="relative h-[210px] md:h-[38vh] overflow-hidden">
        <motion.img
          src={stepImage}
          alt=""
          className="w-full h-full object-cover"
          initial={{ scale: 1.1 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1.2, ease: "easeOut" }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ndfm-dark via-ndfm-dark/50 to-transparent" />
        
        <div className="absolute bottom-0 left-0 right-0 p-4 md:p-8">
          <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }}>
            {/* Icon + subtitle in one row */}
            <div className="flex items-center gap-2.5 mb-2">
              <AnimatedIcon
                icon={Icon}
                size={16}
                containerSize="w-9 h-9"
                rounded="rounded-xl"
                gradient={step.color || "gold"}
              />
              <p className="font-sans text-[10px] font-bold text-ndfm-gold uppercase tracking-[3px]">{step.subtitle}</p>
            </div>
            <h1 className="font-serif font-black text-white text-[23px] md:text-[40px] leading-[1.1]">{step.title}</h1>
          </motion.div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-[800px] mx-auto w-full px-4 py-4 space-y-4 md:px-5 md:py-5 md:space-y-5">
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="font-serif text-white/75 text-[14px] md:text-[18px] leading-relaxed"
        >
          {step.description}
        </motion.p>

        {/* Tips */}
        {step.tips && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45 }}
            className="bg-white/[0.04] border border-ndfm-gold/10 rounded-2xl p-4"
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
                  <div className="w-6 h-6 rounded-lg bg-ndfm-gold/15 border border-ndfm-gold/20 flex items-center justify-center shrink-0 mt-0.5">
                    <span className="font-sans font-black text-ndfm-gold text-[10px]">{i + 1}</span>
                  </div>
                  <p className="font-sans text-[13px] text-white/70 leading-relaxed">{tip}</p>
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
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-ndfm-gold px-7 text-ndfm-dark font-sans font-bold text-[14px] shadow-gold active:scale-[0.97] transition-transform sm:w-auto"
            >
              {step.action.label} <ChevronRight size={16} />
            </button>
          </motion.div>
        )}
      </div>
    </div>
  );
}