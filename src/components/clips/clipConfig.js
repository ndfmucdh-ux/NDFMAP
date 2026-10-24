export const CLIP_CATEGORIES = ['Fe', 'Propósito', 'Sanidad', 'Familia', 'Liderazgo', 'General'];
export const MAX_CLIP_BYTES = 100 * 1024 * 1024;

export const clipItem = {
  hidden: { opacity: 0, y: 22, scale: 0.97 },
  show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } },
};

export const clipShareUrl = (clip) => `${window.location.origin}/clips?clip=${encodeURIComponent(clip.id)}`;