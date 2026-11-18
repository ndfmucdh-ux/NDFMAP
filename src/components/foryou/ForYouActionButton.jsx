import { useState } from 'react';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';

/** Runs a save action; asks the visitor to sign in when the action reports no session. */
export default function ForYouActionButton({ action, doneMessage, className, children }) {
  const [busy, setBusy] = useState(false);
  const run = async () => {
    setBusy(true);
    try {
      const ok = await action();
      if (ok) toast.success(doneMessage);
      else base44.auth.redirectToLogin(window.location.href);
    } finally {
      setBusy(false);
    }
  };
  return (
    <button type="button" onClick={run} disabled={busy} className={className}>
      {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : children}
    </button>
  );
}