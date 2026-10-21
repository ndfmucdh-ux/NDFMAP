export const NOTE_CATEGORIES = ['Sermón', 'Devocional', 'Estudio Bíblico', 'Reflexión Personal', 'Profecía', 'Oración'];
export const DEFAULT_CATEGORY = 'Reflexión Personal';
export const stripHtml = (html = '') => html.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();