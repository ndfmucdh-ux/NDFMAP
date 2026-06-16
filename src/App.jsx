import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes, Navigate, useLocation } from 'react-router-dom';
import { useState, useEffect, Suspense } from 'react';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import { TenantProvider } from '@/context/TenantContext';
import { LanguageProvider } from '@/context/LanguageContext';
import { AudioPlayerProvider } from '@/context/AudioPlayerContext';
import PersistentAudioBar from '@/components/audio/PersistentAudioBar';
import PendingApprovalScreen from '@/components/approval/PendingApprovalScreen';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import ChatWidget from './components/ChatWidget';
import { isSuperAdmin } from './lib/roles';
import FloatingGiveButton from './components/FloatingGiveButton';
import FirstTimeSplash from './components/effects/FirstTimeSplash';
import Breadcrumbs from './components/Breadcrumbs';
import InstallPrompt from './components/InstallPrompt';
import MobileTabBar from './components/MobileTabBar';
import MobileBackChevron from './components/MobileBackChevron';
import PageTransition from './components/PageTransition';
import GlobalPullToRefresh from './components/GlobalPullToRefresh';
import SwipeBackGuard from './components/SwipeBackGuard';
import SkipLink from '@/components/accessibility/SkipLink';
import RouteAnnouncer from '@/components/accessibility/RouteAnnouncer';
import RouteErrorBoundary from '@/components/shared/RouteErrorBoundary';
import ProductionGuard from '@/components/shared/ProductionGuard';
import lazyWithRetry from '@/lib/lazyWithRetry';

// ═══ Lazy-loaded pages — only downloaded when the route is visited ═══
const Home = lazyWithRetry(() => import('./pages/Home'));
const CalendarioEventos = lazyWithRetry(() => import('./pages/CalendarioEventos'));
const PeticionesOracion = lazyWithRetry(() => import('./pages/PeticionesOracion'));
const BibliaPage = lazyWithRetry(() => import('./pages/BibliaPage'));
const Devocionales = lazyWithRetry(() => import('./pages/Devocionales'));
const SuperKids = lazyWithRetry(() => import('./pages/SuperKids'));
const YouthVerse = lazyWithRetry(() => import('./pages/YouthVerse'));
const HijasDelRey = lazyWithRetry(() => import('./pages/HijasDelRey'));
const HijosDelRey = lazyWithRetry(() => import('./pages/HijosDelRey'));
const MatrimoniosInfluencia = lazyWithRetry(() => import('./pages/MatrimoniosInfluencia'));
const Voluntarios = lazyWithRetry(() => import('./pages/Voluntarios'));
const Galeria = lazyWithRetry(() => import('./pages/Galeria'));
const Testimonios = lazyWithRetry(() => import('./pages/Testimonios'));
const BlogPredicaciones = lazyWithRetry(() => import('./pages/BlogPredicaciones'));
const SeriesPredicaciones = lazyWithRetry(() => import('./pages/SeriesPredicaciones'));
const Predicadores = lazyWithRetry(() => import('./pages/Predicadores'));
const SistemaOracion = lazyWithRetry(() => import('./pages/SistemaOracion'));
const CasasDeVida = lazyWithRetry(() => import('./pages/CasasDeVida'));
const Onboarding = lazyWithRetry(() => import('./pages/Onboarding'));
const MinisteriosHub = lazyWithRetry(() => import('./pages/MinisteriosHub'));
const MensajesHub = lazyWithRetry(() => import('./pages/MensajesHub'));
const CentroDescargas = lazyWithRetry(() => import('./pages/CentroDescargas'));
const RegistroEventos = lazyWithRetry(() => import('./pages/RegistroEventos'));
const PlanificadorEventos = lazyWithRetry(() => import('./pages/PlanificadorEventos'));
const CheckInScanner = lazyWithRetry(() => import('./pages/CheckInScanner'));
const SistemaTransmision = lazyWithRetry(() => import('./pages/SistemaTransmision'));
const TestimoniosMultimedia = lazyWithRetry(() => import('./pages/TestimoniosMultimedia'));
const DirectorioMiembros = lazyWithRetry(() => import('./pages/DirectorioMiembros'));
const Notificaciones = lazyWithRetry(() => import('./pages/Notificaciones'));
const Asistencia = lazyWithRetry(() => import('./pages/Asistencia'));
const NotasPage = lazyWithRetry(() => import('./pages/NotasPage'));
const PerfilPage = lazyWithRetry(() => import('./pages/PerfilPage'));
const ChatComunitario = lazyWithRetry(() => import('./pages/ChatComunitario'));
const NuevosCreyentes = lazyWithRetry(() => import('./pages/NuevosCreyentes'));
const VisitaNDFM = lazyWithRetry(() => import('./pages/VisitaNDFM'));
const ChatPastoral = lazyWithRetry(() => import('./pages/ChatPastoral'));
const ComunidadHub = lazyWithRetry(() => import('./pages/ComunidadHub'));
const Noticias = lazyWithRetry(() => import('./pages/Noticias'));
const Donaciones = lazyWithRetry(() => import('./pages/Donaciones'));
const PanelVoluntarios = lazyWithRetry(() => import('./pages/PanelVoluntarios'));
const AdminReportes = lazyWithRetry(() => import('./pages/AdminReportes'));
const AdminPastoral = lazyWithRetry(() => import('./pages/AdminPastoral'));
const AdminAnalisis = lazyWithRetry(() => import('./pages/AdminAnalisis'));
const Mentoria = lazyWithRetry(() => import('./pages/Mentoria'));
const CirculosOracion = lazyWithRetry(() => import('./pages/CirculosOracion'));
const RutasAprendizaje = lazyWithRetry(() => import('./pages/RutasAprendizaje'));
const BibliotecaMultimedia = lazyWithRetry(() => import('./pages/BibliotecaMultimedia'));
const Suscripciones = lazyWithRetry(() => import('./pages/Suscripciones'));
const PrimerosPasosHub = lazyWithRetry(() => import('./pages/PrimerosPasosHub'));
const MinisterioMentores = lazyWithRetry(() => import('./pages/MinisterioMentores'));
const ClasesDiscipulado = lazyWithRetry(() => import('./pages/ClasesDiscipulado'));
const AdminCentro = lazyWithRetry(() => import('./pages/AdminCentro'));
const PlanesLectura = lazyWithRetry(() => import('./pages/PlanesLectura'));
const MisDescargas = lazyWithRetry(() => import('./pages/MisDescargas'));
const Encuestas = lazyWithRetry(() => import('./pages/Encuestas'));
const Formularios = lazyWithRetry(() => import('./pages/Formularios'));
const MuroDeFe = lazyWithRetry(() => import('./pages/MuroDeFe'));
const VirtualTour = lazyWithRetry(() => import('./pages/VirtualTour'));
const SermonAssistant = lazyWithRetry(() => import('./pages/SermonAssistant'));
const EquipoMinisterial = lazyWithRetry(() => import('./pages/EquipoMinisterial'));
const DirectorioTalentos = lazyWithRetry(() => import('./pages/DirectorioTalentos'));
const AdminCrecimiento = lazyWithRetry(() => import('./pages/AdminCrecimiento'));
const CanalOracion = lazyWithRetry(() => import('./pages/CanalOracion'));
const CasaDashboard = lazyWithRetry(() => import('./pages/CasaDashboard'));
const RetosEspirituales = lazyWithRetry(() => import('./pages/RetosEspirituales'));
const ServicePlanner = lazyWithRetry(() => import('./pages/ServicePlanner'));
const AVTeam = lazyWithRetry(() => import('./pages/AVTeam'));
const ProductionTeam = lazyWithRetry(() => import('./pages/ProductionTeam'));
const FloorManagers = lazyWithRetry(() => import('./pages/FloorManagers'));
const SharedData = lazyWithRetry(() => import('./pages/SharedData'));
const TareasLiderazgo = lazyWithRetry(() => import('./pages/TareasLiderazgo'));
const PeopleCRM = lazyWithRetry(() => import('./pages/PeopleCRM'));
const CategoriasEventos = lazyWithRetry(() => import('./pages/CategoriasEventos'));
const AudioSermones = lazyWithRetry(() => import('./pages/AudioSermones'));
const Apostoles = lazyWithRetry(() => import('./pages/Apostoles'));
const ApDannySoria = lazyWithRetry(() => import('./pages/ApDannySoria'));
const ApDamarisSoria = lazyWithRetry(() => import('./pages/ApDamarisSoria'));
const RedUCDH = lazyWithRetry(() => import('./pages/RedUCDH'));
const CheckinEvent = lazyWithRetry(() => import('./pages/CheckinEvent'));
const ApClaribelMojica = lazyWithRetry(() => import('./pages/ApClaribelMojica'));
const AsistenteIA = lazyWithRetry(() => import('./pages/AsistenteIA'));
const NurseryDashboard = lazyWithRetry(() => import('./pages/NurseryDashboard'));
const LeadersHub = lazyWithRetry(() => import('./pages/LeadersHub'));
const MultiCampus = lazyWithRetry(() => import('./pages/MultiCampus'));
const CampusReportes = lazyWithRetry(() => import('./pages/CampusReportes'));
const UCDHUniversity = lazyWithRetry(() => import('./pages/UCDHUniversity'));
const Changelog = lazyWithRetry(() => import('./pages/Changelog'));
const SermonDetail = lazyWithRetry(() => import('./pages/SermonDetail'));
const MultiSiteUCDH = lazyWithRetry(() => import('./pages/MultiSiteUCDH'));
const MultiSiteFCD = lazyWithRetry(() => import('./pages/MultiSiteFCD'));
const BulkRegenerate = lazyWithRetry(() => import('./pages/BulkRegenerate'));
const RedFCD = lazyWithRetry(() => import('./pages/RedFCD'));
const DirectorioFCD = lazyWithRetry(() => import('./pages/DirectorioFCD'));
const SanctuaryCollective = lazyWithRetry(() => import('./pages/SanctuaryCollective'));
const AdminTienda = lazyWithRetry(() => import('./pages/AdminTienda'));
const SermonesUCDH = lazyWithRetry(() => import('./pages/SermonesUCDH'));
const SermonesFCD = lazyWithRetry(() => import('./pages/sermonesFCD'));
const GatherInGrace = lazyWithRetry(() => import('./pages/GatherInGrace'));
const TiendaFCD = lazyWithRetry(() => import('./pages/TiendaFCD'));
const LeadersDashboard = lazyWithRetry(() => import('./pages/LeadersDashboard'));
const Lumina = lazyWithRetry(() => import('./pages/Lumina'));
const ThankYou = lazyWithRetry(() => import('./pages/ThankYou'));
const MisEnvios = lazyWithRetry(() => import('./pages/MisEnvios'));
const AsistenciaDashboard = lazyWithRetry(() => import('./pages/AsistenciaDashboard'));
const NuevosMiembros = lazyWithRetry(() => import('./pages/NuevosMiembros'));

/* Minimal spinner for lazy-loaded page chunks */
function PageLoader() {
  return (
    <div className="fixed inset-0 bg-ndfm-dark flex items-center justify-center" role="status" aria-live="polite" aria-label="Cargando página" aria-busy="true">
      <div className="w-8 h-8 border-4 border-white/10 border-t-ndfm-gold rounded-full motion-safe:animate-spin motion-reduce:animate-none" aria-hidden="true" />
      <span className="sr-only">Cargando página…</span>
    </div>
  );
}

/* Scroll to top on every route change. iOS swipe-back uses native browser history,
   so we do NOT track our own depth counter (it was corrupting back navigation). */
function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

/* Page fade removed — was causing flash-of-blank on every route change.
   Lazy pages + Suspense fallback provide smooth transitions without re-keying. */

const AuthenticatedApp = () => {
  const { user, isLoadingAuth, isLoadingPublicSettings, authError } = useAuth();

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
            <div className="w-8 h-8 border-4 border-white/10 border-t-ndfm-gold rounded-full motion-safe:animate-spin motion-reduce:animate-none" role="status" aria-label="Cargando" />
          </div>
        )}
      </div>
    );
  }

  if (authError && authError.type === 'user_not_registered') {
    return <UserNotRegisteredError />;
  }

  if (user && user.status === 'pending_approval' && !isSuperAdmin(user)) {
    return <PendingApprovalScreen user={user} />;
  }

  return (
      <TenantProvider>
      <AudioPlayerProvider>
      <div className="w-full min-h-screen bg-ndfm-dark animate-[fadeIn_0.15s_ease-out]">
        <SkipLink />
        <ProductionGuard />
        <SwipeBackGuard />
        <ScrollToTop />
        <RouteAnnouncer />
        <Breadcrumbs />
        <GlobalPullToRefresh />
        <main id="main-content" tabIndex={-1} className="min-h-screen focus:outline-none">
        <RouteErrorBoundary>
        <Suspense fallback={<PageLoader />}>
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
      <Route path="/directorio-fcd" element={<DirectorioFCD />} />
      <Route path="/sanctuary" element={<SanctuaryCollective />} />
      <Route path="/admin/tienda" element={<AdminTienda />} />
      <Route path="/sermones-ucdh" element={<SermonesUCDH />} />
      <Route path="/sermones-fcd" element={<SermonesFCD />} />
      <Route path="/gather" element={<GatherInGrace />} />
      <Route path="/tienda-fcd" element={<TiendaFCD />} />
      <Route path="/leaders-dashboard" element={<LeadersDashboard />} />
      <Route path="/lumina" element={<Lumina />} />
      <Route path="/thank-you" element={<ThankYou />} />
      <Route path="/mis-envios" element={<MisEnvios />} />
      <Route path="/asistencia-dashboard" element={<AsistenciaDashboard />} />
      <Route path="/miembros" element={<NuevosMiembros />} />
      <Route path="*" element={<PageNotFound />} />
        </Routes>
        </PageTransition>
        </Suspense>
        </RouteErrorBoundary>
        </main>
        <PersistentAudioBar />
        <FloatingGiveButton />
        <InstallPrompt />
        <MobileBackChevron />
        <MobileTabBar />
      </div>
      </AudioPlayerProvider>
      </TenantProvider>
  );
};


function App() {
  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <LanguageProvider>
          <Router>
            <FirstTimeSplash />
            <AuthenticatedApp />
            <ChatWidget />
          </Router>
          <Toaster />
        </LanguageProvider>
      </QueryClientProvider>
    </AuthProvider>
  )
}

export default App