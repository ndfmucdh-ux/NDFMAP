import { BookOpen, Heart, Users } from 'lucide-react';
export function ageMinistryConfig(id, title, ages, isPreteen = false) {
  return {
    id, pageId: id, mobileTitle: title, title, tag: ages, tag_en: ages.replace('años', 'years'), subtitle: 'Crecemos juntos en fe y comunidad.', subtitle_en: 'Growing together in faith and community.', icon: Users,
    heroImage: id === 'generacion-de-fe' ? 'https://images.unsplash.com/photo-1511632765486-a01980e01a18?w=1600&q=80' : 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=1600&q=80',
    pillars: [
      { icon: BookOpen, title: 'Fe para tu etapa', title_en: 'Faith for your season', desc: 'Lecturas y conversaciones para conocer al Padre y vivir tu fe con intención.', desc_en: 'Readings and conversations to know the Father and live your faith intentionally.' },
      { icon: Users, title: 'Amistades con propósito', title_en: 'Purposeful friendships', desc: 'Un espacio para escuchar, compartir preguntas y acompañarnos en el camino.', desc_en: 'A place to listen, share questions, and support one another along the way.' },
      { icon: Heart, title: 'Servir juntos', title_en: 'Serve together', desc: 'Descubre tus dones y ponlos al servicio de nuestra comunidad.', desc_en: 'Discover your gifts and use them to serve our community.' },
    ],
    form: { fields: [
      { key: isPreteen ? 'parentName' : 'name', placeholder: isPreteen ? 'Nombre del padre, madre o tutor' : 'Nombre completo', placeholder_en: isPreteen ? 'Parent or guardian name' : 'Full name' },
      ...(isPreteen ? [{ key: 'childName', placeholder: 'Nombre del adolescente', placeholder_en: 'Teen’s name' }] : []),
      { key: 'age', placeholder: 'Edad', placeholder_en: 'Age', type: 'number' },
      { key: 'email', placeholder: isPreteen ? 'Correo del padre, madre o tutor' : 'Correo electrónico', placeholder_en: isPreteen ? 'Parent or guardian email' : 'Email address', type: 'email' },
      { key: 'phone', placeholder: 'Teléfono', placeholder_en: 'Phone', type: 'tel', required: false },
    ] },
    quest: { id, title: 'Un paso de fe', title_en: 'A step of faith', description: 'Lee Juan 1 y comparte una reflexión con tu grupo.', description_en: 'Read John 1 and share a reflection with your group.', xp: 25 },
    badgeType: id, progressCategory: title,
  };
}