import { AnimatePresence, motion } from 'framer-motion';
import ClipCard from './ClipCard';

/** Featured clip on top, then a staggered portrait grid. */
export default function ClipsGrid({ clips, onOpen, isSaved, onToggleSave }) {
  const [first, ...rest] = clips;
  const cardProps = (clip) => ({ clip, onOpen, saved: isSaved(clip.id), onToggleSave });
  return (
    <motion.div initial="hidden" animate="show" transition={{ staggerChildren: 0.07 }} className="space-y-4 sm:space-y-6">
      {first && <ClipCard {...cardProps(first)} large />}
      <motion.div layout className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
        <AnimatePresence mode="popLayout">
          {rest.map(clip => <ClipCard key={clip.id} {...cardProps(clip)} />)}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}