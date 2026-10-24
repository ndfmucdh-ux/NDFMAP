import { AnimatePresence, motion } from 'framer-motion';
import ClipCard from './ClipCard';

/** Featured clip on top, then a staggered portrait grid. */
export default function ClipsGrid({ clips, onOpen }) {
  const [first, ...rest] = clips;
  return (
    <motion.div initial="hidden" animate="show" transition={{ staggerChildren: 0.07 }} className="space-y-4 sm:space-y-6">
      {first && <ClipCard clip={first} onOpen={onOpen} large />}
      <motion.div layout className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
        <AnimatePresence mode="popLayout">
          {rest.map(clip => <ClipCard key={clip.id} clip={clip} onOpen={onOpen} />)}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}