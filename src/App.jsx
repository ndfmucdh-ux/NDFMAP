import { Toaster } from "@/components/ui/toaster";
import { QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter as Router } from 'react-router-dom';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import { LanguageProvider } from '@/context/LanguageContext';
import { queryClientInstance } from '@/lib/query-client';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import FirstTimeSplash from '@/components/effects/FirstTimeSplash';
import ChatWidget from '@/components/ChatWidget';
import AuthGate from '@/app/shell/AuthGate';

function App() {
  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <LanguageProvider>
          <Router>
            <FirstTimeSplash />
            <AuthGate />
            <ChatWidget />
          </Router>
          <Toaster />
        </LanguageProvider>
      </QueryClientProvider>
    </AuthProvider>
  );
}

export default App