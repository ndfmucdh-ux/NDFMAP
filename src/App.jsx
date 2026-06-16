import { Toaster } from "@/components/ui/toaster";
import { QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter as Router } from 'react-router-dom';
import { AuthProvider } from '@/lib/AuthContext';
import { LanguageProvider } from '@/context/LanguageContext';
import { queryClientInstance } from '@/lib/query-client';
import FirstTimeSplash from '@/components/effects/FirstTimeSplash';
import AuthGate from '@/app/shell/AuthGate';
import DeferredChatWidget from '@/app/shell/DeferredChatWidget';

function App() {
  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <LanguageProvider>
          <Router>
            <FirstTimeSplash />
            <AuthGate />
            <DeferredChatWidget />
          </Router>
          <Toaster />
        </LanguageProvider>
      </QueryClientProvider>
    </AuthProvider>
  );
}

export default App