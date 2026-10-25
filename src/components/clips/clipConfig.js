import { base44 } from '@/api/base44Client';

export const CLIP_CATEGORIES = ['Fe', 'Propósito', 'Sanidad', 'Familia', 'Liderazgo', 'General'];
export const SAVED_TAB = 'Guardados';
export const MAX_CLIP_BYTES = 100 * 1024 * 1024;

export const clipItem = {
  hidden: { opacity: 0, y: 22, scale: 0.97 },
  show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } },
};

export const clipShareUrl = (clip) => `${window.location.origin}/clips?clip=${encodeURIComponent(clip.id)}`;

export const formatCount = (n = 0) => (n >= 1000 ? `${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}k` : String(n || 0));

export const trackClip = (clip, type) =>
  base44.functions.invoke('trackClipEvent', { clip_id: clip.id, type }).catch(() => {});