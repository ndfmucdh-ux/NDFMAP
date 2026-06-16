import { Suspense } from 'react';
import { Toaster } from "@/components/ui/toaster";
import { QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter as Router } from 'react-router-dom';
import { AuthProvider } from '@/lib/AuthContext';
import { LanguageProvider } from '@/context/LanguageContext';
import { queryClientInstance } from '@/lib/query-client';
import FirstTimeSplash from '@/components/effects/FirstTimeSplash';
import AuthGate from '@/app/shell/AuthGate';
import lazyWithRetry from '@/lib/lazyWithRetry';

const ChatWidget = lazyWithRetry(() => import('@/components/ChatWidget'));

function App() {
  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <LanguageProvider>
          <Router>
            <FirstTimeSplash />
            <AuthGate />
            <Suspense fallback={null}>
              <ChatWidget />
            </Suspense>
          </Router>
          <Toaster />
        </LanguageProvider>
      </QueryClientProvider>
    </AuthProvider>
  );
}

export default App