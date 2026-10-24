import { Toaster } from "@/components/ui/toaster";
import { Toaster as SonnerToaster } from "sonner";
import { QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter as Router } from 'react-router-dom';
import { AuthProvider } from '@/lib/AuthContext';
import { LanguageProvider } from '@/context/LanguageContext';
import { queryClientInstance } from '@/lib/query-client';
import FirstTimeSplash from '@/components/effects/FirstTimeSplash';
import AuthGate from '@/app/shell/AuthGate';
import DeferredChatWidget from '@/app/shell/DeferredChatWidget';
import OverlayDismiss from '@/app/shell/OverlayDismiss';

function App() {
  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <LanguageProvider>
          <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
            <FirstTimeSplash />
            <AuthGate />
            <DeferredChatWidget />
            <OverlayDismiss />
          </Router>
          <Toaster />
          <SonnerToaster position="top-center" richColors visibleToasts={3} />
        </LanguageProvider>
      </QueryClientProvider>
    </AuthProvider>
  );
}

export default App