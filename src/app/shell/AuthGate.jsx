import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '@/lib/AuthContext';
import { isSuperAdmin } from '@/lib/roles';
import PendingApprovalScreen from '@/components/approval/PendingApprovalScreen';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import AppChrome from './AppChrome';
import AppLoadingSkeleton from '@/components/shared/AppLoadingSkeleton';
import Unsubscribe from '@/pages/Unsubscribe';

export default function AuthGate() {
  const { pathname } = useLocation();
  if (pathname === '/unsubscribe') return <Unsubscribe />;
  return <GatedApp />;
}

function GatedApp() {
  const { user, isLoadingAuth, isLoadingPublicSettings, authError } = useAuth();
  const [showSpinner, setShowSpinner] = useState(false);

  useEffect(() => {
    if (isLoadingPublicSettings || isLoadingAuth) {
      const timer = setTimeout(() => setShowSpinner(true), 400);
      return () => clearTimeout(timer);
    }
    setShowSpinner(false);
  }, [isLoadingPublicSettings, isLoadingAuth]);

  if (isLoadingPublicSettings || isLoadingAuth) {
    return showSpinner ? <AppLoadingSkeleton label="Preparando Nación de Fe Michigan" /> : <div className={`fixed inset-0 ${window.location.pathname === '/' ? 'bg-ndfm-dark' : 'bg-calm-bg'}`} aria-hidden="true" />;
  }

  if (authError?.type === 'user_not_registered') return <UserNotRegisteredError />;
  if (user?.status === 'pending_approval' && !isSuperAdmin(user)) return <PendingApprovalScreen user={user} />;

  return <AppChrome />;
}