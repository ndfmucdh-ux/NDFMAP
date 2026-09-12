import lazyWithRetry from '@/lib/lazyWithRetry';
export const growthTabs = [
  { id: 'devocionales', label: 'Devocionales', description: 'Una reflexión para conectar la Palabra con tu vida diaria.', component: lazyWithRetry(() => import('@/pages/Devocionales')) },
  { id: 'biblia', label: 'Biblia', description: 'Lee, escucha, compara y guarda tus notas. BTX3 · Fuente: Bolls.life.', component: lazyWithRetry(() => import('@/pages/BibliaPage')) },
  { id: 'planes', label: 'Planes de lectura', description: 'Elige un plan y continúa desde donde te quedaste.', component: lazyWithRetry(() => import('@/pages/PlanesLectura')) },
  { id: 'clases', label: 'Discipulado', description: 'Lecciones por nivel, preguntas y conversaciones para seguir creciendo.', component: lazyWithRetry(() => import('@/pages/ClasesDiscipulado')) },
  { id: 'rutas', label: 'Rutas', description: 'Un recorrido guiado, paso a paso, con tu progreso guardado.', component: lazyWithRetry(() => import('@/pages/RutasAprendizaje')) },
  { id: 'retos', label: 'Retos', description: 'Pequeñas prácticas para vivir tu fe con constancia.', component: lazyWithRetry(() => import('@/pages/RetosEspirituales')) },
];
export const prayerTabs = [
  { id: 'peticiones', label: 'Peticiones y respuestas', description: 'Comparte una petición, acompaña a otros y da gracias por las respuestas.', component: lazyWithRetry(() => import('@/pages/SistemaOracion')) },
  { id: 'salas', label: 'Orar juntos', description: 'Entra a una sala de intercesión o comparte una petición con el equipo pastoral.', component: lazyWithRetry(() => import('@/pages/CanalOracion')) },
  { id: 'circulos', label: 'Mis círculos', description: 'Grupos de oración y estudio, conversaciones y miembros en un mismo espacio.', component: lazyWithRetry(() => import('@/pages/CirculosOracion')) },
];
export const eventTabs = [
  { id: 'agenda', label: 'Agenda', description: 'Busca por categoría, consulta el calendario y conoce cada encuentro.', component: lazyWithRetry(() => import('@/pages/CalendarioEventos')) },
  { id: 'reservar', label: 'Reservar un lugar', description: 'Registra tu asistencia y la de tu familia.', component: lazyWithRetry(() => import('@/pages/RegistroEventos')) },
  { id: 'inscripciones', label: 'Mis inscripciones', description: 'Consulta tus registros y el estado de cada solicitud.', component: lazyWithRetry(() => import('@/components/events/MyEventRegistrations')) },
];
export const messageTabs = [
  { id: 'mensajes', label: 'Todos los mensajes', description: 'Escucha, lee los resúmenes y guarda lo que quieres volver a visitar.', component: lazyWithRetry(() => import('@/pages/BlogPredicaciones')) },
  { id: 'series', label: 'Por serie', description: 'Sigue una enseñanza de principio a fin.', component: lazyWithRetry(() => import('@/pages/SeriesPredicaciones')) },
];
export const firstStepTabs = [
  { id: 'bienvenida', label: 'Soy nuevo', description: 'Conoce nuestra casa y dinos cómo podemos acompañarte.', component: lazyWithRetry(() => import('@/pages/Onboarding')) },
  { id: 'clase', label: 'Clase de bienvenida', description: 'Conoce nuestra visión e inscríbete a Primeros Pasos.', component: lazyWithRetry(() => import('@/pages/PrimerosPasosHub')) },
  { id: 'fe', label: 'Comenzar en la fe', description: 'Lecturas y pasos sencillos para tu nueva vida con el Padre.', component: lazyWithRetry(() => import('@/pages/NuevosCreyentes')) },
];
export const mentorshipTabs = [
  { id: 'mentores', label: 'Encontrar acompañamiento', description: 'Conoce a los mentores y solicita un encuentro.', component: lazyWithRetry(() => import('@/pages/MinisterioMentores')) },
  { id: 'proceso', label: 'Mi proceso', description: 'Solicitudes, conversaciones, sesiones y metas de tu mentoría.', component: lazyWithRetry(() => import('@/pages/Mentoria')) },
];