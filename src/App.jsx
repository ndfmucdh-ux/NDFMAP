import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes, Navigate, useLocation } from 'react-router-dom';
import { useState, useEffect, useCallback } from 'react';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import { TenantProvider } from '@/context/TenantContext';
import { AudioPlayerProvider } from '@/context/AudioPlayerContext';
import PersistentAudioBar from '@/components/audio/PersistentAudioBar';
import PendingApprovalScreen from '@/components/approval/PendingApprovalScreen';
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
import FloatingGiveButton from './components/FloatingGiveButton';
import FirstTimeSplash from './components/effects/FirstTimeSplash';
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
import AdminCrecimiento from './pages/AdminCrecimiento';
import CanalOracion from './pages/CanalOracion';
import CasaDashboard from './pages/CasaDashboard';
import RetosEspirituales from './pages/RetosEspirituales';
import ServicePlanner from './pages/ServicePlanner';
import AVTeam from './pages/AVTeam';
import ProductionTeam from './pages/ProductionTeam';
import FloorManagers from './pages/FloorManagers';
import SharedData from './pages/SharedData';
import TareasLiderazgo from './pages/TareasLiderazgo';
import PeopleCRM from './pages/PeopleCRM';
import CategoriasEventos from './pages/CategoriasEventos';
import AudioSermones from './pages/AudioSermones';
import Apostoles from './pages/Apostoles';
import ApDannySoria from './pages/ApDannySoria';
import ApDamarisSoria from './pages/ApDamarisSoria';
import RedUCDH from './pages/RedUCDH';
import CheckinEvent from './pages/CheckinEvent';
import ApClaribelMojica from './pages/ApClaribelMojica';
import AsistenteIA from './pages/AsistenteIA';
import NurseryDashboard from './pages/NurseryDashboard';
import LeadersHub from './pages/LeadersHub';
import MultiCampus from './pages/MultiCampus';
import CampusReportes from './pages/CampusReportes';
import UCDHUniversity from './pages/UCDHUniversity';
import Changelog from './pages/Changelog';
import SermonDetail from './pages/SermonDetail';
import MultiSiteUCDH from './pages/MultiSiteUCDH';
import MultiSiteFCD from './pages/MultiSiteFCD';
import BulkRegenerate from './pages/BulkRegenerate';
import RedFCD from './pages/RedFCD';
import SanctuaryCollective from './pages/SanctuaryCollective';
import AdminTienda from './pages/AdminTienda';
import SermonesUCDH from './pages/SermonesUCDH';
import SermonesFCD from './pages/sermonesFCD';
import GatherInGrace from './pages/GatherInGrace';
import LeadersDashboard from './pages/LeadersDashboard';
import ThankYou from './pages/ThankYou';

/* Scroll to top on every route change — fixes pages showing at bottom */
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    // Reinforce manual scroll restoration on every navigation
    // (some browsers/webviews reset it after popstate)
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

const AuthenticatedApp = () => {
  const { user, isLoadingAuth, isLoadingPublicSettings, authError, navigateToLogin } = useAuth();

  // Avoid flashing loader on iOS back-swipe (bfcache restore).
  // Only show spinner after a short delay so instant restores never flash.
  const [showSpinner, setShowSpinner] = useState(false);
  useEffect(() => {
    if (isLoadingPublicSettings || isLoadingAuth) {
      const t = setTimeout(() => setShowSpinner(true), 400);
      return () => clearTimeout(t);
    }
    setShowSpinner(false);
  }, [isLoadingPublicSettings, isLoadingAuth]);

  if (isLoadingPublicSettings || isLoadingAuth) {
    return (
      <div className="fixed inset-0 bg-ndfm-dark">
        {showSpinner && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-8 h-8 border-4 border-white/10 border-t-ndfm-gold rounded-full animate-spin" />
          </div>
        )}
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

  // Check if user is pending approval (skip for super admin emails)
  const SUPER_EMAILS = ["pastords@me.com", "endofchaos77@gmail.com"];
  if (user && user.status === 'pending_approval' && !SUPER_EMAILS.includes(user.email)) {
    return <PendingApprovalScreen user={user} />;
  }

  // Render the main app
  return (
      <TenantProvider>
      <AudioPlayerProvider>
      <div className="w-full min-h-screen bg-ndfm-dark animate-[fadeIn_0.15s_ease-out]">
        <ScrollToTop />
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
      <Route path="/admin/crecimiento" element={<AdminCrecimiento />} />
      <Route path="/canal-oracion" element={<CanalOracion />} />
      <Route path="/casa-dashboard" element={<CasaDashboard />} />
      <Route path="/retos" element={<RetosEspirituales />} />
      <Route path="/service-planner" element={<ServicePlanner />} />
      <Route path="/av-team" element={<AVTeam />} />
      <Route path="/production-team" element={<ProductionTeam />} />
      <Route path="/floor-managers" element={<FloorManagers />} />
      <Route path="/shared-data" element={<SharedData />} />
      <Route path="/tareas" element={<TareasLiderazgo />} />
      <Route path="/people-crm" element={<PeopleCRM />} />
      <Route path="/categorias-eventos" element={<CategoriasEventos />} />
      <Route path="/audio-sermones" element={<AudioSermones />} />
      <Route path="/apostoles" element={<Apostoles />} />
      <Route path="/ap-danny-soria" element={<ApDannySoria />} />
      <Route path="/ap-damaris-soria" element={<ApDamarisSoria />} />
      <Route path="/red-ucdh" element={<RedUCDH />} />
      <Route path="/checkin-event" element={<CheckinEvent />} />
      <Route path="/ap-claribel-mojica" element={<ApClaribelMojica />} />
      <Route path="/asistente-ia" element={<AsistenteIA />} />
      <Route path="/guarderia" element={<NurseryDashboard />} />
      <Route path="/leaders-hub" element={<LeadersHub />} />
      <Route path="/campus" element={<MultiCampus />} />
      <Route path="/admin/campus-reportes" element={<CampusReportes />} />
      <Route path="/universidad" element={<UCDHUniversity />} />
      <Route path="/changelog" element={<Changelog />} />
      <Route path="/sermon" element={<SermonDetail />} />
      <Route path="/multi-site-ucdh" element={<MultiSiteUCDH />} />
      <Route path="/multi-site-fcd" element={<MultiSiteFCD />} />
      <Route path="/admin/bulk-regenerate" element={<BulkRegenerate />} />
      <Route path="/red-fcd" element={<RedFCD />} />
      <Route path="/sanctuary" element={<SanctuaryCollective />} />
      <Route path="/admin/tienda" element={<AdminTienda />} />
      <Route path="/sermones-ucdh" element={<SermonesUCDH />} />
      <Route path="/sermones-fcd" element={<SermonesFCD />} />
      <Route path="/gather" element={<GatherInGrace />} />
      <Route path="/leaders-dashboard" element={<LeadersDashboard />} />
      <Route path="/thank-you" element={<ThankYou />} />
      <Route path="*" element={<PageNotFound />} />
        </Routes>
        <PersistentAudioBar />
        <FloatingGiveButton />
      </div>
      </AudioPlayerProvider>
      </TenantProvider>
  );
};


function App() {

  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <FirstTimeSplash />
          <AuthenticatedApp />
          <ChatWidget />
        </Router>
        <Toaster />
      </QueryClientProvider>
    </AuthProvider>
  )
}

export default App