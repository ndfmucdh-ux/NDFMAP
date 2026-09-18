import { Link } from 'react-router-dom';
import { User } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import { useLanguage } from '@/context/LanguageContext';

/** Profile avatar pinned to the top-right corner of the calm header. */
export default function HeaderAvatar() {
  const { user } = useAuth();
  const { t } = useLanguage();
  return (
    <Link to="/perfil" aria-label={t('nav.groups.profile')} className="calm-avatar flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 bg-calm-sand transition-transform hover:scale-105 active:scale-95" style={{ borderColor: '#D1AB5C', boxShadow: '0 2px 10px rgba(209,171,92,0.4)' }}>
      {user?.avatar_url ? <img src={user.avatar_url} alt="" className="h-full w-full object-cover" /> : <User size={20} strokeWidth={2} style={{ color: '#A6801C' }} />}
    </Link>
  );
}