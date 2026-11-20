import lazyWithRetry from '@/lib/lazyWithRetry';
export const growthTabs = [
  { id: 'devocionales', label: 'Devocionales', labelEn: 'Devotionals', description: 'Una reflexión para conectar la Palabra con tu vida diaria.', descriptionEn: 'A reflection connecting the Word with your daily life.', component: lazyWithRetry(() => import('@/pages/Devocionales')) },
  { id: 'biblia', label: 'Sagradas Escrituras', labelEn: 'Holy Scriptures', description: 'Lee, escucha, compara y guarda tus notas. BTX3 · Fuente: Bolls.life.', descriptionEn: 'Read, listen, compare, and save your notes. BTX3 · Source: Bolls.life.', component: lazyWithRetry(() => import('@/pages/BibliaPage')) },
  { id: 'descubrir', label: 'Descubrir', labelEn: 'Discover', description: 'Versículos seleccionados para cada etapa de tu vida.', descriptionEn: 'Curated verses for every season of life.', component: lazyWithRetry(() => import('@/pages/Descubrir')) },
  { id: 'estudio', label: 'Centro de estudio', labelEn: 'Study center', description: 'Estudia un pasaje con comentario, referencias y preguntas.', descriptionEn: 'Study a passage with commentary, references, and questions.', component: lazyWithRetry(() => import('@/pages/CentroEstudio')) },
  { id: 'planes', label: 'Planes de lectura', labelEn: 'Reading plans', description: 'Elige un plan y continúa desde donde te quedaste.', descriptionEn: 'Choose a plan and continue where you left off.', component: lazyWithRetry(() => import('@/pages/PlanesLectura')) },
  { id: 'clases', label: 'Discipulado', labelEn: 'Discipleship', description: 'Lecciones por nivel, preguntas y conversaciones para seguir creciendo.', descriptionEn: 'Level-based lessons, questions, and conversations to keep growing.', component: lazyWithRetry(() => import('@/pages/ClasesDiscipulado')) },
  { id: 'rutas', label: 'Rutas', labelEn: 'Paths', description: 'Un recorrido guiado, paso a paso, con tu progreso guardado.', descriptionEn: 'A guided, step-by-step journey with saved progress.', component: lazyWithRetry(() => import('@/pages/RutasAprendizaje')) },
  { id: 'retos', label: 'Retos', labelEn: 'Challenges', description: 'Pequeñas prácticas para vivir tu fe con constancia.', descriptionEn: 'Small practices for living your faith consistently.', component: lazyWithRetry(() => import('@/pages/RetosEspirituales')) },
];
export const prayerTabs = [
  { id: 'peticiones', label: 'Peticiones y respuestas', labelEn: 'Requests and answers', description: 'Comparte una petición, acompaña a otros y da gracias por las respuestas.', descriptionEn: 'Share a request, support others, and give thanks for answered prayers.', component: lazyWithRetry(() => import('@/pages/SistemaOracion')) },
  { id: 'salas', label: 'Orar juntos', labelEn: 'Pray together', description: 'Entra a una sala de intercesión o comparte una petición con el equipo pastoral.', descriptionEn: 'Join an intercession room or share a request with the pastoral team.', component: lazyWithRetry(() => import('@/pages/CanalOracion')) },
  { id: 'circulos', label: 'Mis círculos', labelEn: 'My circles', description: 'Grupos de oración y estudio, conversaciones y miembros en un mismo espacio.', descriptionEn: 'Prayer and study groups, conversations, and members in one place.', component: lazyWithRetry(() => import('@/pages/CirculosOracion')) },
];
export const eventTabs = [
  { id: 'agenda', label: 'Agenda', labelEn: 'Calendar', description: 'Busca por categoría, consulta el calendario y conoce cada encuentro.', descriptionEn: 'Browse by category, check the calendar, and explore each gathering.', component: lazyWithRetry(() => import('@/pages/CalendarioEventos')) },
  { id: 'reservar', label: 'Reservar un lugar', labelEn: 'Reserve a place', description: 'Registra tu asistencia y la de tu familia.', descriptionEn: 'Register yourself and your family to attend.', component: lazyWithRetry(() => import('@/pages/RegistroEventos')) },
  { id: 'inscripciones', label: 'Mis inscripciones', labelEn: 'My registrations', description: 'Consulta tus registros y el estado de cada solicitud.', descriptionEn: 'Review your registrations and the status of each request.', component: lazyWithRetry(() => import('@/components/events/MyEventRegistrations')) },
];
export const messageTabs = [
  { id: 'mensajes', label: 'Todos los mensajes', labelEn: 'All messages', description: 'Escucha, lee los resúmenes y guarda lo que quieres volver a visitar.', descriptionEn: 'Listen, read summaries, and save what you want to revisit.', component: lazyWithRetry(() => import('@/pages/BlogPredicaciones')) },
  { id: 'series', label: 'Por serie', labelEn: 'By series', description: 'Sigue una enseñanza de principio a fin.', descriptionEn: 'Follow a teaching series from beginning to end.', component: lazyWithRetry(() => import('@/pages/SeriesPredicaciones')) },
];
export const firstStepTabs = [
  { id: 'bienvenida', label: 'Planea tu visita', labelEn: 'Plan your visit', description: 'Horarios, ubicación y cómo podemos acompañarte.', descriptionEn: 'Schedule, location and how we can support you.', component: lazyWithRetry(() => import('@/components/firststeps/VisitTab')) },
  { id: 'clase', label: 'Clase de bienvenida', labelEn: 'Welcome class', description: 'Conoce nuestra visión e inscríbete a Primeros Pasos.', descriptionEn: 'Learn our vision and register for First Steps.', component: lazyWithRetry(() => import('@/components/firststeps/WelcomeClassTab')) },
  { id: 'fe', label: 'Comenzar en la fe', labelEn: 'Begin in faith', description: 'Lecturas y pasos sencillos para tu nueva vida con el Padre.', descriptionEn: 'Simple readings and steps for your new life with the Father.', component: lazyWithRetry(() => import('@/components/firststeps/FaithTab')) },
];
export const mentorshipTabs = [
  { id: 'mentores', label: 'Mentores', labelEn: 'Mentors', description: 'Elige un mentor, propón un encuentro y guárdalo en tu calendario.', descriptionEn: 'Choose a mentor, propose a meeting, and save it to your calendar.', component: lazyWithRetry(() => import('@/pages/MinisterioMentores')) },
  { id: 'proceso', label: 'Mi proceso', labelEn: 'My journey', description: 'Solicitudes, conversaciones, sesiones y metas de tu mentoría.', descriptionEn: 'Requests, conversations, sessions, and goals in your mentorship journey.', component: lazyWithRetry(() => import('@/pages/Mentoria')) },
];