import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/AuthContext';
import { isSuperAdmin } from '@/lib/roles';
import PendingApprovalScreen from '@/components/approval/PendingApprovalScreen';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import AppChrome from './AppChrome';

export default function AuthGate() {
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
    return (
      <div className="fixed inset-0 bg-ndfm-dark">
        {showSpinner && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-8 h-8 border-4 border-white/10 border-t-ndfm-gold rounded-full motion-safe:animate-spin motion-reduce:animate-none" role="status" aria-label="Cargando" />
          </div>
        )}
      </div>
    );
  }

  if (authError?.type === 'user_not_registered') return <UserNotRegisteredError />;
  if (user?.status === 'pending_approval' && !isSuperAdmin(user)) return <PendingApprovalScreen user={user} />;

  return <AppChrome />;
}