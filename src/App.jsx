import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes, Navigate, useLocation } from 'react-router-dom';
import { useState, useEffect, useRef, Suspense, lazy } from 'react';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import { TenantProvider } from '@/context/TenantContext';
import { AudioPlayerProvider } from '@/context/AudioPlayerContext';
import PersistentAudioBar from '@/components/audio/PersistentAudioBar';
import PendingApprovalScreen from '@/components/approval/PendingApprovalScreen';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import ChatWidget from './components/ChatWidget';
import FloatingGiveButton from './components/FloatingGiveButton';
import FirstTimeSplash from './components/effects/FirstTimeSplash';
import Breadcrumbs from './components/Breadcrumbs';
import InstallPrompt from './components/InstallPrompt';

// ═══ Lazy-loaded pages — only downloaded when the route is visited ═══
const Home = lazy(() => import('./pages/Home'));
const CalendarioEventos = lazy(() => import('./pages/CalendarioEventos'));
const PeticionesOracion = lazy(() => import('./pages/PeticionesOracion'));
const BibliaPage = lazy(() => import('./pages/BibliaPage'));
const Devocionales = lazy(() => import('./pages/Devocionales'));
const SuperKids = lazy(() => import('./pages/SuperKids'));
const YouthVerse = lazy(() => import('./pages/YouthVerse'));
const HijasDelRey = lazy(() => import('./pages/HijasDelRey'));
const HijosDelRey = lazy(() => import('./pages/HijosDelRey'));
const MatrimoniosInfluencia = lazy(() => import('./pages/MatrimoniosInfluencia'));
const Voluntarios = lazy(() => import('./pages/Voluntarios'));
const Galeria = lazy(() => import('./pages/Galeria'));
const Testimonios = lazy(() => import('./pages/Testimonios'));
const BlogPredicaciones = lazy(() => import('./pages/BlogPredicaciones'));
const SeriesPredicaciones = lazy(() => import('./pages/SeriesPredicaciones'));
const Predicadores = lazy(() => import('./pages/Predicadores'));
const SistemaOracion = lazy(() => import('./pages/SistemaOracion'));
const CasasDeVida = lazy(() => import('./pages/CasasDeVida'));
const Onboarding = lazy(() => import('./pages/Onboarding'));
const MinisteriosHub = lazy(() => import('./pages/MinisteriosHub'));
const MensajesHub = lazy(() => import('./pages/MensajesHub'));
const CentroDescargas = lazy(() => import('./pages/CentroDescargas'));
const RegistroEventos = lazy(() => import('./pages/RegistroEventos'));
const PlanificadorEventos = lazy(() => import('./pages/PlanificadorEventos'));
const CheckInScanner = lazy(() => import('./pages/CheckInScanner'));
const SistemaTransmision = lazy(() => import('./pages/SistemaTransmision'));
const TestimoniosMultimedia = lazy(() => import('./pages/TestimoniosMultimedia'));
const DirectorioMiembros = lazy(() => import('./pages/DirectorioMiembros'));
const Notificaciones = lazy(() => import('./pages/Notificaciones'));
const Asistencia = lazy(() => import('./pages/Asistencia'));
const NotasPage = lazy(() => import('./pages/NotasPage'));
const PerfilPage = lazy(() => import('./pages/PerfilPage'));
const ChatComunitario = lazy(() => import('./pages/ChatComunitario'));
const NuevosCreyentes = lazy(() => import('./pages/NuevosCreyentes'));
const VisitaNDFM = lazy(() => import('./pages/VisitaNDFM'));
const ChatPastoral = lazy(() => import('./pages/ChatPastoral'));
const ComunidadHub = lazy(() => import('./pages/ComunidadHub'));
const Noticias = lazy(() => import('./pages/Noticias'));
const Donaciones = lazy(() => import('./pages/Donaciones'));
const PanelVoluntarios = lazy(() => import('./pages/PanelVoluntarios'));
const AdminReportes = lazy(() => import('./pages/AdminReportes'));
const AdminPastoral = lazy(() => import('./pages/AdminPastoral'));
const AdminAnalisis = lazy(() => import('./pages/AdminAnalisis'));
const Mentoria = lazy(() => import('./pages/Mentoria'));
const CirculosOracion = lazy(() => import('./pages/CirculosOracion'));
const RutasAprendizaje = lazy(() => import('./pages/RutasAprendizaje'));
const BibliotecaMultimedia = lazy(() => import('./pages/BibliotecaMultimedia'));
const Suscripciones = lazy(() => import('./pages/Suscripciones'));
const PrimerosPasosHub = lazy(() => import('./pages/PrimerosPasosHub'));
const MinisterioMentores = lazy(() => import('./pages/MinisterioMentores'));
const ClasesDiscipulado = lazy(() => import('./pages/ClasesDiscipulado'));
const AdminCentro = lazy(() => import('./pages/AdminCentro'));
const PlanesLectura = lazy(() => import('./pages/PlanesLectura'));
const MisDescargas = lazy(() => import('./pages/MisDescargas'));
const Encuestas = lazy(() => import('./pages/Encuestas'));
const Formularios = lazy(() => import('./pages/Formularios'));
const MuroDeFe = lazy(() => import('./pages/MuroDeFe'));
const VirtualTour = lazy(() => import('./pages/VirtualTour'));
const SermonAssistant = lazy(() => import('./pages/SermonAssistant'));
const EquipoMinisterial = lazy(() => import('./pages/EquipoMinisterial'));
const DirectorioTalentos = lazy(() => import('./pages/DirectorioTalentos'));
const AdminCrecimiento = lazy(() => import('./pages/AdminCrecimiento'));
const CanalOracion = lazy(() => import('./pages/CanalOracion'));
const CasaDashboard = lazy(() => import('./pages/CasaDashboard'));
const RetosEspirituales = lazy(() => import('./pages/RetosEspirituales'));
const ServicePlanner = lazy(() => import('./pages/ServicePlanner'));
const AVTeam = lazy(() => import('./pages/AVTeam'));
const ProductionTeam = lazy(() => import('./pages/ProductionTeam'));
const FloorManagers = lazy(() => import('./pages/FloorManagers'));
const SharedData = lazy(() => import('./pages/SharedData'));
const TareasLiderazgo = lazy(() => import('./pages/TareasLiderazgo'));
const PeopleCRM = lazy(() => import('./pages/PeopleCRM'));
const CategoriasEventos = lazy(() => import('./pages/CategoriasEventos'));
const AudioSermones = lazy(() => import('./pages/AudioSermones'));
const Apostoles = lazy(() => import('./pages/Apostoles'));
const ApDannySoria = lazy(() => import('./pages/ApDannySoria'));
const ApDamarisSoria = lazy(() => import('./pages/ApDamarisSoria'));
const RedUCDH = lazy(() => import('./pages/RedUCDH'));
const CheckinEvent = lazy(() => import('./pages/CheckinEvent'));
const ApClaribelMojica = lazy(() => import('./pages/ApClaribelMojica'));
const AsistenteIA = lazy(() => import('./pages/AsistenteIA'));
const NurseryDashboard = lazy(() => import('./pages/NurseryDashboard'));
const LeadersHub = lazy(() => import('./pages/LeadersHub'));
const MultiCampus = lazy(() => import('./pages/MultiCampus'));
const CampusReportes = lazy(() => import('./pages/CampusReportes'));
const UCDHUniversity = lazy(() => import('./pages/UCDHUniversity'));
const Changelog = lazy(() => import('./pages/Changelog'));
const SermonDetail = lazy(() => import('./pages/SermonDetail'));
const MultiSiteUCDH = lazy(() => import('./pages/MultiSiteUCDH'));
const MultiSiteFCD = lazy(() => import('./pages/MultiSiteFCD'));
const BulkRegenerate = lazy(() => import('./pages/BulkRegenerate'));
const RedFCD = lazy(() => import('./pages/RedFCD'));
const DirectorioFCD = lazy(() => import('./pages/DirectorioFCD'));
const SanctuaryCollective = lazy(() => import('./pages/SanctuaryCollective'));
const AdminTienda = lazy(() => import('./pages/AdminTienda'));
const SermonesUCDH = lazy(() => import('./pages/SermonesUCDH'));
const SermonesFCD = lazy(() => import('./pages/sermonesFCD'));
const GatherInGrace = lazy(() => import('./pages/GatherInGrace'));
const TiendaFCD = lazy(() => import('./pages/TiendaFCD'));
const LeadersDashboard = lazy(() => import('./pages/LeadersDashboard'));
const Lumina = lazy(() => import('./pages/Lumina'));
const ThankYou = lazy(() => import('./pages/ThankYou'));
const MisEnvios = lazy(() => import('./pages/MisEnvios'));
const AsistenciaDashboard = lazy(() => import('./pages/AsistenciaDashboard'));
const NuevosMiembros = lazy(() => import('./pages/NuevosMiembros'));

/* Minimal spinner for lazy-loaded page chunks */
function PageLoader() {
  return (
    <div className="fixed inset-0 bg-ndfm-dark flex items-center justify-center">
      <div className="w-8 h-8 border-4 border-white/10 border-t-ndfm-gold rounded-full animate-spin" />
    </div>
  );
}

/* Scroll to top on every route change + track navigation depth for iOS back-swipe */
function ScrollToTop() {
  const { pathname } = useLocation();
  const prevPath = useRef(pathname);

  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    window.scrollTo(0, 0);

    // Track in-app navigation depth so BackButton knows whether history.back() is safe
    if (pathname !== prevPath.current) {
      const depth = parseInt(sessionStorage.getItem("__nav_depth") || "0", 10);
      sessionStorage.setItem("__nav_depth", String(depth + 1));
      prevPath.current = pathname;
    }
  }, [pathname]);

  // Detect browser-initiated back/forward (popstate) — decrement depth
  useEffect(() => {
    const onPop = () => {
      const depth = parseInt(sessionStorage.getItem("__nav_depth") || "0", 10);
      sessionStorage.setItem("__nav_depth", String(Math.max(0, depth - 1)));
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  return null;
}

/* Auto fade wrapper — re-mounts on route change for a smooth transition */
function PageFadeWrapper({ children }) {
  const { pathname } = useLocation();
  return <div key={pathname} className="animate-[fadeIn_0.2s_ease-out]">{children}</div>;
}

const AuthenticatedApp = () => {
  const { user, isLoadingAuth, isLoadingPublicSettings, authError, navigateToLogin } = useAuth();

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

  if (authError) {
    if (authError.type === 'user_not_registered') {
      return <UserNotRegisteredError />;
    } else if (authError.type === 'auth_required') {
      navigateToLogin();
      return null;
    }
  }

  const SUPER_EMAILS = ["pastords@me.com", "endofchaos77@gmail.com"];
  if (user && user.status === 'pending_approval' && !SUPER_EMAILS.includes(user.email)) {
    return <PendingApprovalScreen user={user} />;
  }

  return (
      <TenantProvider>
      <AudioPlayerProvider>
      <div className="w-full min-h-screen bg-ndfm-dark animate-[fadeIn_0.15s_ease-out]">
        <ScrollToTop />
        <Breadcrumbs />
        <PageFadeWrapper>
        <Suspense fallback={<PageLoader />}>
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
        </Suspense>
        </PageFadeWrapper>
        <PersistentAudioBar />
        <FloatingGiveButton />
        <InstallPrompt />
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