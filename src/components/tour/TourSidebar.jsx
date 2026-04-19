import { motion } from "framer-motion";

export default function TourSidebar({ steps, currentStep, onSelect }) {
  return (
    <div className="hidden lg:flex flex-col gap-1 py-4 px-3 w-[220px] shrink-0 border-r border-white/6 bg-ndfm-deeper/50 overflow-y-auto">
      <p className="font-sans text-[9px] font-bold text-ndfm-gold/60 uppercase tracking-[2px] px-3 mb-2">Explorar</p>
      {steps.map((step, i) => {
        const Icon = step.icon;
        const active = i === currentStep;
        return (
          <button
            key={step.id}
            onClick={() => onSelect(i)}
            className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left transition-all duration-200 ${
              active
                ? 'bg-gradient-to-r from-ndfm-gold/15 to-transparent border border-ndfm-gold/20'
                : 'hover:bg-white/5 border border-transparent'
            }`}
          >
            <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
              active ? `bg-gradient-to-br ${step.gradient} shadow-lg` : 'bg-white/5'
            }`}>
              <Icon size={13} className={active ? 'text-white' : 'text-white/40'} />
            </div>
            <span className={`font-sans text-[11px] font-semibold truncate ${
              active ? 'text-white' : 'text-white/40'
            }`}>
              {step.title}
            </span>
            {active && (
              <motion.div
                layoutId="tour-active"
                className="w-1.5 h-1.5 rounded-full bg-ndfm-gold ml-auto shrink-0"
              />
            )}
          </button>
        );
      })}
    </div>
  );
}