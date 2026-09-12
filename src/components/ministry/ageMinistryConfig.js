import { BookOpen, Heart, Users } from 'lucide-react';
export function ageMinistryConfig(id, title, ages, isPreteen = false) {
  return {
    id, pageId: id, mobileTitle: title, title, tag: ages, subtitle: 'Crecemos juntos en fe y comunidad.', icon: Users,
    pillars: [
      { icon: BookOpen, title: 'Fe para tu etapa', desc: 'Lecturas y conversaciones para conocer al Padre y vivir tu fe con intención.' },
      { icon: Users, title: 'Amistades con propósito', desc: 'Un espacio para escuchar, compartir preguntas y acompañarnos en el camino.' },
      { icon: Heart, title: 'Servir juntos', desc: 'Descubre tus dones y ponlos al servicio de nuestra comunidad.' },
    ],
    form: { fields: [
      { key: isPreteen ? 'parentName' : 'name', placeholder: isPreteen ? 'Nombre del padre, madre o tutor' : 'Nombre completo' },
      ...(isPreteen ? [{ key: 'childName', placeholder: 'Nombre del adolescente' }] : []),
      { key: 'age', placeholder: 'Edad', type: 'number' },
      { key: 'email', placeholder: isPreteen ? 'Correo del padre, madre o tutor' : 'Correo electrónico', type: 'email' },
      { key: 'phone', placeholder: 'Teléfono', type: 'tel', required: false },
    ] },
    quest: { id, title: 'Un paso de fe', description: 'Lee Juan 1 y comparte una reflexión con tu grupo.', xp: 25 },
    badgeType: id, progressCategory: title,
  };
}