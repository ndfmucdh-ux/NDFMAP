import { motion } from "framer-motion";

export default function TourProgressDots({ total, current, onSelect }) {
  return (
    <div className="flex items-center gap-1.5 lg:hidden">
      {Array.from({ length: total }).map((_, i) => (
        <button key={i} onClick={() => onSelect(i)} className="p-0.5">
          <motion.div
            animate={{
              width: i === current ? 20 : 6,
              backgroundColor: i === current ? '#D1AB5C' : 'rgba(255,255,255,0.15)',
            }}
            transition={{ duration: 0.3 }}
            className="h-1.5 rounded-full"
          />
        </button>
      ))}
    </div>
  );
}