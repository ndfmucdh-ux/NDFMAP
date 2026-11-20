import { LayoutDashboard, Users, Heart, FileText, BarChart3, Send, Link2 } from 'lucide-react';

// Admin tools grouped by purpose. Each tool key is the ?tab= value, so older links keep working.
export const ADMIN_GROUPS = [
  { key: 'inicio', label: 'Inicio', labelEn: 'Overview', icon: LayoutDashboard, tools: [
    { key: 'dashboard', label: 'Resumen', labelEn: 'Summary' },
  ] },
  { key: 'personas', label: 'Personas', labelEn: 'People', icon: Users, tools: [
    { key: 'usuarios', label: 'Usuarios', labelEn: 'Users' },
    { key: 'solicitudes_rol', label: 'Solicitudes de rol', labelEn: 'Role requests' },
    { key: 'moderacion', label: 'Moderación', labelEn: 'Moderation' },
    { key: 'contactos', label: 'Mensajes de contacto', labelEn: 'Contact messages' },
  ] },
  { key: 'cuidado', label: 'Cuidado pastoral', labelEn: 'Pastoral care', icon: Heart, tools: [
    { key: 'pastoral', label: 'Seguimiento', labelEn: 'Follow-up' },
    { key: 'cuidado_pastoral', label: 'Reporte de cuidado', labelEn: 'Care report' },
    { key: 'mentoria', label: 'Salud de líderes y mentoría', labelEn: 'Leader health & mentoring' },
  ] },
  { key: 'contenido', label: 'Contenido y eventos', labelEn: 'Content & events', icon: FileText, tools: [
    { key: 'planificador', label: 'Planificador de eventos', labelEn: 'Event planner' },
    { key: 'encuestas', label: 'Encuestas', labelEn: 'Surveys' },
    { key: 'formularios', label: 'Formularios', labelEn: 'Forms' },
    { key: 'sermones_ai', label: 'Mensajes con IA', labelEn: 'AI messages' },
    { key: 'ai_contenido', label: 'Contenido con IA', labelEn: 'AI content' },
    { key: 'bulk_regenerate', label: 'Regenerar en bloque', labelEn: 'Bulk regenerate' },
  ] },
  { key: 'informes', label: 'Informes', labelEn: 'Reports', icon: BarChart3, tools: [
    { key: 'reportes', label: 'Reportes y exportar', labelEn: 'Reports & export' },
    { key: 'analisis', label: 'Análisis', labelEn: 'Analytics' },
    { key: 'ai_reportes', label: 'Reportes con IA', labelEn: 'AI reports' },
  ] },
  { key: 'comunicacion', label: 'Comunicación', labelEn: 'Communication', icon: Send, tools: [
    { key: 'telegram', label: 'Telegram', labelEn: 'Telegram' },
    { key: 'email_logs', label: 'Historial de correos', labelEn: 'Email history' },
    { key: 'google_docs', label: 'Google Docs', labelEn: 'Google Docs' },
  ] },
  { key: 'conexiones', label: 'Conexiones', labelEn: 'Connections', icon: Link2, tools: [
    { key: 'google_forms', label: 'Google Forms', labelEn: 'Google Forms', href: '/admin/formularios-google' },
    { key: 'classroom', label: 'Classroom', labelEn: 'Classroom', href: '/admin/classroom' },
    { key: 'facebook', label: 'Facebook', labelEn: 'Facebook', href: '/admin/facebook' },
    { key: 'canal_videos', label: 'Videos del canal', labelEn: 'Channel videos', href: '/videos' },
    { key: 'changelog', label: 'Novedades', labelEn: 'What’s new', href: '/changelog' },
  ] },
];

/** Groups and tools the role may see. allowedTabs === null means everything. */
export function visibleGroups(allowedTabs) {
  if (!allowedTabs) return ADMIN_GROUPS;
  return ADMIN_GROUPS
    .map(g => ({ ...g, tools: g.tools.filter(t => t.href || allowedTabs.includes(t.key)) }))
    .filter(g => g.tools.length > 0);
}

export const groupOfTool = (toolKey) => ADMIN_GROUPS.find(g => g.tools.some(t => t.key === toolKey));