import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';

/** Saves the member's alert preference and asks for browser push permission when available. */
export default async function enableAlerts(user, topic) {
  if (!user) { toast.error('Inicia sesión para recibir alertas.'); return false; }
  const topics = Array.from(new Set([...(user.alert_topics || []), topic].filter(Boolean)));
  let push = user.push_enabled || false;
  if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission !== 'denied') {
    push = (await Notification.requestPermission()) === 'granted' || push;
  }
  await base44.auth.updateMe({ alert_topics: topics, push_enabled: push, email_notifications: true });
  toast.success(push ? 'Alertas activadas.' : 'Alertas activadas. Te avisaremos por correo y en tus notificaciones.');
  return true;
}