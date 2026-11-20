import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/lib/AuthContext';
import { base44 } from '@/api/base44Client';
import TOUR_STEPS from '@/components/tour/tourSteps';
import TourHeader from '@/components/tour/TourHeader';
import TourSlide from '@/components/tour/TourSlide';
import TourControls from '@/components/tour/TourControls';
import TourImageEditor from '@/components/tour/TourImageEditor';

const total = TOUR_STEPS.length;

export default function VirtualTour() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const isFirstTime = !!user && !user.tour_completed;
  const [current, setCurrent] = useState(() => Math.min(parseInt(localStorage.getItem('ndfm_tour_step')) || 0, total - 1));
  const [direction, setDirection] = useState(1);
  const [customImages, setCustomImages] = useState({});
  const [editing, setEditing] = useState(false);

  useEffect(() => { localStorage.setItem('ndfm_tour_step', String(current)); }, [current]);
  useEffect(() => {
    base44.entities.PageSetting.filter({ page_id: 'virtual_tour_images' }, '-created_date', 1).then(res => {
      if (res[0]?.data) setCustomImages(JSON.parse(res[0].data) || {});
    });
  }, []);

  const goTo = useCallback((idx) => {
    if (idx < 0 || idx >= total) return;
    setDirection(idx > current ? 1 : -1);
    setCurrent(idx);
  }, [current]);

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'ArrowRight') goTo(current + 1); if (e.key === 'ArrowLeft') goTo(current - 1); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [current, goTo]);

  const saveImage = async (url) => {
    const next = { ...customImages, [TOUR_STEPS[current].id]: url };
    setCustomImages(next);
    const existing = await base44.entities.PageSetting.filter({ page_id: 'virtual_tour_images' }, '-created_date', 1);
    const payload = { page_id: 'virtual_tour_images', data: JSON.stringify(next) };
    if (existing[0]) await base44.entities.PageSetting.update(existing[0].id, payload);
    else await base44.entities.PageSetting.create(payload);
    setEditing(false);
  };

  const finish = async () => {
    if (user) {
      await base44.auth.updateMe({ tour_completed: true });
      localStorage.setItem(`tour_done_${user.email}`, 'true');
    }
    localStorage.removeItem('ndfm_tour_step');
    navigate('/', { replace: true });
    window.scrollTo(0, 0);
  };

  const step = TOUR_STEPS[current];
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 flex flex-col bg-black text-[#FAF5EB]" style={{ top: 'calc(73px + env(safe-area-inset-top))' }}>
      <TourHeader current={current} total={total} onClose={finish} onEditImage={isAdmin ? () => setEditing(true) : null} />
      <main className="flex-1 overflow-y-auto overflow-x-hidden bg-black pt-2">
        <AnimatePresence mode="wait" custom={direction} initial={false}>
          <motion.div
            key={step.id}
            custom={direction}
            initial={{ opacity: 0, x: direction * 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction * -40 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.15}
            onDragEnd={(_, info) => { if (info.offset.x < -60) goTo(current + 1); if (info.offset.x > 60) goTo(current - 1); }}
          >
            <TourSlide step={step} image={customImages[step.id] || step.image} onAction={() => navigate(step.action.href)} />
          </motion.div>
        </AnimatePresence>
      </main>
      <TourControls current={current} total={total} onPrev={() => goTo(current - 1)} onNext={() => goTo(current + 1)} onSelect={goTo} onFinish={finish} finishLabel={isFirstTime ? 'Comenzar' : 'Explorar la app'} />
      {editing && isAdmin && <TourImageEditor step={step} onSave={saveImage} onClose={() => setEditing(false)} />}
    </div>
  );
}