import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { nativeHaptics } from '@/lib/native';
import { useLanguage } from '@/context/LanguageContext';

/** Icon-only back control that lives inside the calm header on every viewport. */
export default function HeaderBackButton() {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useLanguage();
  if (location.pathname === '/home') return null;
  const back = () => {
    nativeHaptics.impact('Light');
    if (typeof window.history.state?.idx === 'number' && window.history.state.idx > 0) navigate(-1);
    else navigate('/home', { replace: true });
  };
  return (
    <button type="button" onClick={back} aria-label={t('common.backAria')} className="calm-header-btn -ml-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-calm-sand active:scale-95" style={{ color: '#A6801C' }}>
      <ArrowLeft size={24} strokeWidth={2} />
    </button>
  );
}