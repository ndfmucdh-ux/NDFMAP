import { User, NotebookPen, Download, FolderDown, Bell, Send, Settings, Church, HeartHandshake, ShoppingBag, Sparkles, MessageSquare, ClipboardList, Users, Baby, LayoutDashboard, Shield, BarChart3, ListChecks, Contact } from 'lucide-react';

/** Groups shown in the "Más" hub. `access`: undefined = everyone, 'leader' = leadership roles, 'admin' = admins only. */
export const MAS_SECTIONS = [
  { id: 'explorar', label: 'Explorar', labelEn: 'Explore', items: [
    { href: '/descubrir', icon: Sparkles, label: 'Descubrir', labelEn: 'Discover', desc: 'Versículos para cada etapa de tu vida.', descEn: 'Verses for every season of life.' },
    { href: '/estudio', icon: NotebookPen, label: 'Centro de estudio', labelEn: 'Study center', desc: 'Estudia un pasaje a fondo.', descEn: 'Study a passage in depth.' },
    { href: '/oracion', icon: HeartHandshake, label: 'Orar', labelEn: 'Pray', desc: 'Peticiones, salas y círculos de oración.', descEn: 'Requests, rooms, and prayer circles.' },
    { href: '/mensajes', icon: Sparkles, label: 'Mensajes', labelEn: 'Messages', desc: 'Predicaciones y series para ver y escuchar.', descEn: 'Sermons and series to watch and listen to.' },
  ] },
  { id: 'cuenta', label: 'Tu cuenta', labelEn: 'Your account', items: [
    { href: '/perfil', icon: User, label: 'Perfil', labelEn: 'Profile', desc: 'Tu foto, datos y familia.', descEn: 'Your photo, details, and family.' },
    { href: '/perfil', icon: Settings, label: 'Configuración', labelEn: 'Settings', desc: 'Tema, idioma y privacidad.', descEn: 'Theme, language, and privacy.' },
    { href: '/notas', icon: NotebookPen, label: 'Notas', labelEn: 'Notes', desc: 'Tus notas espirituales.', descEn: 'Your spiritual notes.' },
    { href: '/notificaciones', icon: Bell, label: 'Notificaciones', labelEn: 'Notifications', desc: 'Avisos y novedades para ti.', descEn: 'Alerts and updates for you.' },
    { href: '/mis-descargas', icon: Download, label: 'Mis descargas', labelEn: 'My downloads', desc: 'Lo que guardaste para leer luego.', descEn: 'What you saved for later.' },
    { href: '/descargas', icon: FolderDown, label: 'Centro de descargas', labelEn: 'Downloads center', desc: 'Recursos para descargar.', descEn: 'Resources to download.' },
    { href: '/suscripciones', icon: Sparkles, label: 'Suscripciones', labelEn: 'Subscriptions', desc: 'Devocionales y avisos que recibes.', descEn: 'Devotionals and alerts you receive.' },
    { href: '/mis-envios', icon: Send, label: 'Mis envíos', labelEn: 'My submissions', desc: 'Formularios y solicitudes enviadas.', descEn: 'Forms and requests you sent.' },
  ] },
  { id: 'iglesia', label: 'Iglesia', labelEn: 'Church', items: [
    { href: '/ministerios-hub', icon: Church, label: 'Ministerios', labelEn: 'Ministries', desc: 'Encuentra dónde servir y crecer.', descEn: 'Find where to serve and grow.' },
    { href: '/donaciones', icon: HeartHandshake, label: 'Siembras', labelEn: 'Sow a Seed', desc: 'Siembra en la obra.', descEn: 'Sow into the ministry.' },
    { href: '/sanctuary', icon: ShoppingBag, label: 'Tienda', labelEn: 'Store', desc: 'The Awaken Collective.', descEn: 'The Awaken Collective.' },
    { href: '/changelog', icon: Sparkles, label: 'Novedades', labelEn: 'What’s new', desc: 'Lo último de la app.', descEn: 'The latest in the app.' },
  ] },
  { id: 'liderazgo', access: 'leader', label: 'Herramientas de liderazgo', labelEn: 'Leadership tools', items: [
    { href: '/chat-pastoral', icon: MessageSquare, label: 'Chat pastoral', labelEn: 'Pastoral chat', desc: 'Conversaciones de cuidado.', descEn: 'Care conversations.' },
    { href: '/service-planner', icon: ClipboardList, label: 'Planificador', labelEn: 'Service planner', desc: 'Orden de las celebraciones.', descEn: 'Service run of show.' },
    { href: '/panel-voluntarios', icon: Users, label: 'Panel de voluntarios', labelEn: 'Volunteer panel', desc: 'Turnos y equipos.', descEn: 'Shifts and teams.' },
    { href: '/equipo-ministerial', icon: Contact, label: 'Equipo ministerial', labelEn: 'Ministry team', desc: 'Personas que sirven.', descEn: 'People who serve.' },
    { href: '/guarderia', icon: Baby, label: 'Guardería', labelEn: 'Nursery', desc: 'Registro de niños.', descEn: 'Kids check-in.' },
  ] },
  { id: 'admin', access: 'admin', label: 'Administración', labelEn: 'Administration', items: [
    { href: '/admin/centro', icon: Shield, label: 'Centro de administración', labelEn: 'Admin center', desc: 'Contenido, usuarios y ajustes.', descEn: 'Content, users, and settings.' },
    { href: '/leaders-dashboard', icon: LayoutDashboard, label: 'Panel de líderes', labelEn: 'Leaders dashboard', desc: 'Resumen de la iglesia.', descEn: 'Church overview.' },
    { href: '/lumina', icon: Sparkles, label: 'Lumina', labelEn: 'Lumina', desc: 'Centro de mando.', descEn: 'Command center.' },
    { href: '/tareas', icon: ListChecks, label: 'Tareas', labelEn: 'Tasks', desc: 'Pendientes del equipo.', descEn: 'Team to-dos.' },
    { href: '/people-crm', icon: Contact, label: 'Personas', labelEn: 'People', desc: 'Seguimiento de miembros.', descEn: 'Member follow-up.' },
    { href: '/admin/reportes', icon: BarChart3, label: 'Reportes', labelEn: 'Reports', desc: 'Asistencia y crecimiento.', descEn: 'Attendance and growth.' },
  ] },
];