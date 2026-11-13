import { LayoutDashboard, Users, ShieldCheck, Award, Heart, Send, ClipboardList, FileText, BarChart3, Zap, MessageSquare, Calendar, Mic, Sparkles, Flame, Mail, FileSpreadsheet, Wand2, Newspaper } from 'lucide-react';

// Hidden from menus only; their data is preserved.
const RETIRED_ADMIN_TOOLS = new Set(['badges', 'muro']);

export const ADMIN_NAVIGATION = [
  { key: 'dashboard', label: 'Dashboard', labelEn: 'Dashboard', icon: LayoutDashboard },
  { key: 'usuarios', label: 'Usuarios', labelEn: 'Users', icon: Users },
  { key: 'moderacion', label: 'Moderación', labelEn: 'Moderation', icon: ShieldCheck },
  { key: 'badges', label: 'Badges', labelEn: 'Badges', icon: Award },
  { key: 'mentoria', label: 'Mentoría', labelEn: 'Mentoring', icon: Heart },
  { key: 'telegram', label: 'Telegram', labelEn: 'Telegram', icon: Send },
  { key: 'encuestas', label: 'Encuestas', labelEn: 'Surveys', icon: ClipboardList },
  { key: 'formularios', label: 'Formularios', labelEn: 'Forms', icon: FileText },
  { key: 'reportes', label: 'Reportes', labelEn: 'Reports', icon: BarChart3 },
  { key: 'analisis', label: 'Análisis', labelEn: 'Analytics', icon: Zap },
  { key: 'pastoral', label: 'Pastoral', labelEn: 'Pastoral', icon: MessageSquare },
  { key: 'planificador', label: 'Planificador', labelEn: 'Event planner', icon: Calendar },
  { key: 'sermones_ai', label: 'Sermones IA', labelEn: 'AI messages', icon: Mic },
  { key: 'solicitudes_rol', label: 'Solicitudes', labelEn: 'Role requests', icon: ShieldCheck },
  { key: 'ai_reportes', label: 'Reportes IA', labelEn: 'AI reports', icon: Sparkles },
  { key: 'ai_contenido', label: 'Contenido IA', labelEn: 'AI content', icon: Flame },
  { key: 'cuidado_pastoral', label: 'Cuidado Pastoral', labelEn: 'Pastoral care', icon: Heart },
  { key: 'email_logs', label: 'Emails Log', labelEn: 'Email history', icon: Mail },
  { key: 'contactos', label: 'Contactos', labelEn: 'Contacts', icon: MessageSquare },
  { key: 'google_docs', label: 'Google Docs', labelEn: 'Google Docs', icon: FileSpreadsheet },
  { key: 'bulk_regenerate', label: 'Bulk Regenerar', labelEn: 'Bulk regenerate', icon: Wand2 },
  { key: 'muro', label: 'Muro de Fe', labelEn: 'Faith wall', icon: Flame, href: '/muro-de-fe', sidebarOnly: true },
  { key: 'google_forms', label: 'Google Forms', labelEn: 'Google Forms', icon: FileText, href: '/admin/formularios-google', sidebarOnly: true },
  { key: 'classroom', label: 'Classroom', labelEn: 'Classroom', icon: Award, href: '/admin/classroom', sidebarOnly: true },
  { key: 'facebook', label: 'Facebook', labelEn: 'Facebook', icon: Users, href: '/admin/facebook', sidebarOnly: true },
  { key: 'canal_videos', label: 'Videos del Canal', labelEn: 'Channel videos', icon: Mic, href: '/videos', sidebarOnly: true },
  { key: 'changelog', label: 'Changelog', labelEn: 'Changelog', icon: Newspaper, href: '/changelog', sidebarOnly: true },
].filter(item => !RETIRED_ADMIN_TOOLS.has(item.key)).map(item => ({ ...item, href: item.href || (item.key === 'dashboard' ? '/admin/centro' : `/admin/centro?tab=${item.key}`) }));