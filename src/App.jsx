import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes, Navigate, useLocation } from 'react-router-dom';
import { useRef, useEffect, useState, useCallback } from 'react';
// iOS-native page transitions
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
// Add page imports here
import Home from './pages/Home';
import CalendarioEventos from './pages/CalendarioEventos';
import PeticionesOracion from './pages/PeticionesOracion';
import BibliaPage from './pages/BibliaPage';
import Devocionales from './pages/Devocionales';
import SuperKids from './pages/SuperKids';
import YouthVerse from './pages/YouthVerse';
import HijasDelRey from './pages/HijasDelRey';
import HijosDelRey from './pages/HijosDelRey';
import MatrimoniosInfluencia from './pages/MatrimoniosInfluencia';
import Voluntarios from './pages/Voluntarios';
import Galeria from './pages/Galeria';
import Testimonios from './pages/Testimonios';
import BlogPredicaciones from './pages/BlogPredicaciones';
import SeriesPredicaciones from './pages/SeriesPredicaciones';
import Predicadores from './pages/Predicadores';
import SistemaOracion from './pages/SistemaOracion';
import CasasDeVida from './pages/CasasDeVida';
import Onboarding from './pages/Onboarding';
import MinisteriosHub from './pages/MinisteriosHub';
import MensajesHub from './pages/MensajesHub';
import CentroDescargas from './pages/CentroDescargas';
import RegistroEventos from './pages/RegistroEventos';
import PlanificadorEventos from './pages/PlanificadorEventos';
import CheckInScanner from './pages/CheckInScanner';

import SistemaTransmision from './pages/SistemaTransmision';
import TestimoniosMultimedia from './pages/TestimoniosMultimedia';
import DirectorioMiembros from './pages/DirectorioMiembros';
import Notificaciones from './pages/Notificaciones';
import Asistencia from './pages/Asistencia';
import NotasPage from './pages/NotasPage';
import PerfilPage from './pages/PerfilPage';
import ChatComunitario from './pages/ChatComunitario';
import NuevosCreyentes from './pages/NuevosCreyentes';
import VisitaNDFM from './pages/VisitaNDFM';
import ChatPastoral from './pages/ChatPastoral';
import ComunidadHub from './pages/ComunidadHub';
import Noticias from './pages/Noticias';
import Donaciones from './pages/Donaciones';
import PanelVoluntarios from './pages/PanelVoluntarios';
import AdminReportes from './pages/AdminReportes';
import AdminPastoral from './pages/AdminPastoral';
import AdminAnalisis from './pages/AdminAnalisis';
import Mentoria from './pages/Mentoria';
import CirculosOracion from './pages/CirculosOracion';
import RutasAprendizaje from './pages/RutasAprendizaje';
import BibliotecaMultimedia from './pages/BibliotecaMultimedia';
import ChatWidget from './components/ChatWidget';
import Suscripciones from './pages/Suscripciones';
import PrimerosPasosHub from './pages/PrimerosPasosHub';
import MinisterioMentores from './pages/MinisterioMentores';
import ClasesDiscipulado from './pages/ClasesDiscipulado';
import AdminCentro from './pages/AdminCentro';
import PlanesLectura from './pages/PlanesLectura';
import MisDescargas from './pages/MisDescargas';
import Encuestas from './pages/Encuestas';
import Formularios from './pages/Formularios';
import MuroDeFe from './pages/MuroDeFe';
import VirtualTour from './pages/VirtualTour';
import SermonAssistant from './pages/SermonAssistant';
import EquipoMinisterial from './pages/EquipoMinisterial';
import DirectorioTalentos from './pages/DirectorioTalentos';

function PageTransition({ children }) {
  const location = useLocation();
  const prevPathRef = useRef(location.pathname);
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // Skip animation on first mount
    if (prevPathRef.current === location.pathname) return;
    prevPathRef.current = location.pathname;

    // Instant content swap with a subtle, non-blocking fade-in
    // This avoids the "flash to blank" that makes back-swipe feel like a reload
    el.style.opacity = '0';
    el.style.transform = 'translateY(4px)';

    // Use requestAnimationFrame for GPU-composited, jank-free transition
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        el.style.transition = 'opacity 0.18s ease-out, transform 0.18s ease-out';
        el.style.opacity = '1';
        el.style.transform = 'translateY(0)';
      });
    });

    // Cleanup transition property after animation completes
    const cleanup = setTimeout(() => {
      if (el) el.style.transition = '';
    }, 200);

    return () => clearTimeout(cleanup);
  }, [location.pathname]);

  return (
    <div ref={ref} className="page-transition-wrapper">
      {children}
    </div>
  );
}

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings, authError, navigateToLogin } = useAuth();

  // Show loading spinner while checking app public settings or auth
  if (isLoadingPublicSettings || isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div>
      </div>
    );
  }

  // Handle authentication errors
  if (authError) {
    if (authError.type === 'user_not_registered') {
      return <UserNotRegisteredError />;
    } else if (authError.type === 'auth_required') {
      // Redirect to login automatically
      navigateToLogin();
      return null;
    }
  }

  // Render the main app
  return (
      <div className="w-full min-h-screen bg-ndfm-dark">
        <PageTransition>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/calendario" element={<CalendarioEventos />} />
      <Route path="/peticiones" element={<PeticionesOracion />} />
      <Route path="/biblia" element={<BibliaPage />} />
      <Route path="/devocionales" element={<Devocionales />} />
      <Route path="/superkids" element={<SuperKids />} />
      <Route path="/youthverse" element={<YouthVerse />} />
      <Route path="/hijas-del-rey" element={<HijasDelRey />} />
      <Route path="/hijos-del-rey" element={<HijosDelRey />} />
      <Route path="/matrimonios" element={<MatrimoniosInfluencia />} />
      <Route path="/voluntarios" element={<Voluntarios />} />
      <Route path="/galeria" element={<Galeria />} />
      <Route path="/testimonios" element={<Testimonios />} />
      <Route path="/blog-predicaciones" element={<BlogPredicaciones />} />
      <Route path="/series-predicaciones" element={<SeriesPredicaciones />} />
      <Route path="/predicadores" element={<Predicadores />} />
      <Route path="/oracion" element={<SistemaOracion />} />
      <Route path="/casas-de-vida" element={<CasasDeVida />} />
      <Route path="/onboarding" element={<Onboarding />} />
      <Route path="/ministerios-hub" element={<MinisteriosHub />} />
      <Route path="/mensajes-hub" element={<MensajesHub />} />
      <Route path="/descargas" element={<CentroDescargas />} />
      <Route path="/registro-eventos" element={<RegistroEventos />} />
      <Route path="/checkin" element={<CheckInScanner />} />
      <Route path="/muro-oracion" element={<Navigate to="/oracion" replace />} />
      <Route path="/transmision" element={<SistemaTransmision />} />
      <Route path="/testimonios-multimedia" element={<TestimoniosMultimedia />} />
      <Route path="/notas" element={<NotasPage />} />
      <Route path="/perfil" element={<PerfilPage />} />
      <Route path="/comunidad" element={<ComunidadHub />} />
      <Route path="/directorio" element={<DirectorioMiembros />} />
      <Route path="/notificaciones" element={<Notificaciones />} />
      <Route path="/asistencia" element={<Asistencia />} />
      <Route path="/nuevos-creyentes" element={<NuevosCreyentes />} />
      <Route path="/visita" element={<VisitaNDFM />} />
      <Route path="/chat" element={<ChatComunitario />} />
      <Route path="/chat-pastoral" element={<ChatPastoral />} />
      <Route path="/noticias" element={<Noticias />} />
      <Route path="/donaciones" element={<Donaciones />} />
      <Route path="/panel-voluntarios" element={<PanelVoluntarios />} />
      <Route path="/mentoria" element={<Mentoria />} />
      <Route path="/circulos-oracion" element={<CirculosOracion />} />
      <Route path="/admin/reportes" element={<AdminReportes />} />
      <Route path="/admin/pastoral" element={<AdminPastoral />} />
      <Route path="/admin/analisis" element={<AdminAnalisis />} />
      <Route path="/admin/planificador" element={<PlanificadorEventos />} />
      <Route path="/rutas" element={<RutasAprendizaje />} />
      <Route path="/biblioteca" element={<BibliotecaMultimedia />} />
      <Route path="/suscripciones" element={<Suscripciones />} />
      <Route path="/primeros-pasos-hub" element={<PrimerosPasosHub />} />
      <Route path="/ministerio-mentores" element={<MinisterioMentores />} />
      <Route path="/clases-discipulado" element={<ClasesDiscipulado />} />
      <Route path="/admin/centro" element={<AdminCentro />} />
      <Route path="/planes-lectura" element={<PlanesLectura />} />
      <Route path="/mis-descargas" element={<MisDescargas />} />
      <Route path="/encuestas" element={<Encuestas />} />
      <Route path="/formularios" element={<Formularios />} />
      <Route path="/muro-de-fe" element={<MuroDeFe />} />
      <Route path="/virtual-tour" element={<VirtualTour />} />
      <Route path="/sermon-assistant" element={<SermonAssistant />} />
      <Route path="/equipo-ministerial" element={<EquipoMinisterial />} />
      <Route path="/directorio-talentos" element={<DirectorioTalentos />} />
      <Route path="*" element={<PageNotFound />} />
        </Routes>
        </PageTransition>
      </div>
  );
};


function App() {

  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <AuthenticatedApp />
          <ChatWidget />
        </Router>
        <Toaster />
      </QueryClientProvider>
    </AuthProvider>
  )
}

export default App