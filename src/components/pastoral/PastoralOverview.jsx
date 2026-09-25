import { Users, Heart, Video } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

export default function PastoralOverview({ members, petitions, calendly }) {
  const { lang } = useLanguage();
  const en = lang === 'en';
  const stats = [
    { label: en ? 'Members' : 'Total miembros', value: members.length, icon: Users },
    { label: en ? 'Recent prayer requests' : 'Peticiones recientes', value: petitions.length, icon: Heart },
    { label: en ? 'Scheduled meetings' : 'Reuniones programadas', value: calendly ? (calendly.scheduledEvents?.length || 0) : '—', icon: Video },
  ];
  return <div className="grid gap-3 sm:grid-cols-3">{stats.map(({ label, value, icon: Icon }) => <div key={label} className="rounded-2xl border border-calm-line bg-calm-paper p-5">
    <Icon size={20} className="mb-4 text-calm-sage" /><p className="text-sm text-calm-muted">{label}</p><p className="mt-1 font-heading text-3xl text-calm-ink">{value}</p>
  </div>)}</div>;
}