import { useState, useEffect } from "react";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { useAuth } from "@/lib/AuthContext";
import { base44 } from "@/api/base44Client";
import { Shield, Search, User, Mail, MessageCircle, AlertCircle, Heart, Calendar, Clock, Activity, Video } from "lucide-react";
import EditableHeader from "../components/EditableHeader";
import MobileHeader from "../components/MobileHeader";
import { isAdminRole } from "@/lib/roles";
import { toast } from "sonner";
import PastoralWorkspace from '@/components/pastoral/PastoralWorkspace';

export default function AdminPastoral({ embedded }) {
  const { user } = useAuth();
  const [miembros, setMiembros] = useState([]);
  const [peticiones, setPeticiones] = useState([]);
  const [calendly, setCalendly] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState("dashboard");

  useEffect(() => {
    if (isAdminRole(user)) {
      Promise.all([
        base44.entities.User.list("-created_date", 1000),
        base44.entities.PeticionOracion.list('-created_date', 30),
        base44.functions.invoke("getCalendlyMeetings", {}).catch(() => ({ data: null }))
      ]).then(([users, petitions, calRes]) => {
        setMiembros(users);
        setPeticiones(petitions);
        setCalendly(calRes?.data);
        setLoading(false);
      }).catch(() => {
        toast.error("No se pudo cargar el seguimiento pastoral.");
        setLoading(false);
      });
    } else {
      setLoading(false);
    }
  }, [user]);

  if (!user || !isAdminRole(user)) {
    return (
      <div className={embedded ? 'bg-calm-bg text-calm-ink' : 'bg-calm-bg text-calm-ink min-h-screen'}>
        {!embedded && <Nav />}
        <div className={embedded ? 'py-12 px-6 text-center max-w-[600px] mx-auto' : 'py-48 px-6 text-center max-w-[600px] mx-auto'}>
            <Shield size={56} className="text-red-500/50 mx-auto mb-6" />
            <h2 className="font-serif font-black text-white text-[28px] mb-4">Acceso Denegado</h2>
            <p className="font-serif text-white/60 text-[16px] mb-8">Página exclusiva para el equipo pastoral y administradores.</p>
            <BackButton />
        </div>
        {!embedded && <Footer />}
      </div>
    );
  }

  const mainContent = <PastoralWorkspace loading={loading} members={miembros} petitions={peticiones} calendly={calendly} tab={tab} onTabChange={setTab} search={search} onSearch={setSearch} />;

  if (embedded) return mainContent;

  return (
    <div className="bg-calm-bg text-calm-ink min-h-screen">
      <Nav />
      <MobileHeader title="Pastoral" />
      <div className="relative bg-ndfm-deeper py-28 pt-36 px-6 text-center overflow-hidden">
        <div className="relative z-10 max-w-[680px] mx-auto hidden lg:block mb-4">
          <BackButton />
        </div>
        <EditableHeader 
          pageId="admin-pastoral"
          icon={Shield}
          defaultTag="EQUIPO PASTORAL"
          defaultTitle="Seguimiento Pastoral"
          defaultSubtitle="Directorio completo de miembros y peticiones recientes para acompañamiento espiritual."
          defaultImage="https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?w=1600&q=80"
        />
      </div>

      <div className="py-8 px-4 sm:px-6 lg:px-10 max-w-[1200px] mx-auto min-h-[400px]">
        {mainContent}
      </div>
      <Footer />
    </div>
  );
}