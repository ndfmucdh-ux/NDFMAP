import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { isAdminRole } from "@/lib/roles";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import MobileHeader from "../components/MobileHeader";
import BackButton from "../components/BackButton";
import EditableHeader from "../components/EditableHeader";
import SalaCard from "../components/oracion/SalaCard";
import SalaChatPanel from "../components/oracion/SalaChatPanel";
import SalaFormModal from "../components/oracion/SalaFormModal";
import PrivatePetitionModal from "../components/oracion/PrivatePetitionModal";
import { Radio, Plus, Lock, Users, Heart, Flame } from "lucide-react";
import MinistryDailyQuest from "../components/ministry/MinistryDailyQuest";

export default function CanalOracion() {
  const { user } = useAuth();
  const isAdmin = isAdminRole(user);
  const [salas, setSalas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeSala, setActiveSala] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editSala, setEditSala] = useState(null);
  const [showPrivate, setShowPrivate] = useState(false);

  const load = () => {
    base44.entities.SalaOracion.list("order", 50).then(data => {
      setSalas(data.filter(s => s.is_active !== false));
      setLoading(false);
    }).catch(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  // Real-time updates for active users
  useEffect(() => {
    const unsub = base44.entities.SalaOracion.subscribe((event) => {
      if (event.type === "update" || event.type === "create") {
        setSalas(prev => {
          const idx = prev.findIndex(s => s.id === event.id);
          if (idx >= 0) {
            const updated = [...prev];
            updated[idx] = event.data;
            return updated;
          }
          if (event.type === "create") return [...prev, event.data];
          return prev;
        });
        // Update active sala if it changed
        if (activeSala?.id === event.id) {
          setActiveSala(event.data);
        }
      }
      if (event.type === "delete") {
        setSalas(prev => prev.filter(s => s.id !== event.id));
        if (activeSala?.id === event.id) setActiveSala(null);
      }
    });
    return unsub;
  }, [activeSala?.id]);

  const handleJoin = (sala) => setActiveSala(sala);
  const handleEdit = (sala) => { setEditSala(sala); setShowForm(true); };
  const handleDelete = async (sala) => {
    if (!confirm("¿Eliminar esta sala?")) return;
    await base44.entities.SalaOracion.delete(sala.id);
    if (activeSala?.id === sala.id) setActiveSala(null);
    load();
  };
  const handleSaved = () => { setShowForm(false); setEditSala(null); load(); };

  const totalPraying = salas.reduce((sum, s) => sum + (s.active_users?.length || 0), 0);

  return (
    <div className="bg-ndfm-dark min-h-screen flex flex-col">
      <Nav />
      <MobileHeader title="Canal de Oración" />
      <div className="legacy-page-hero relative bg-ndfm-deeper py-20 pt-28 lg:py-28 lg:pt-36 px-6 text-center overflow-hidden shrink-0">
        <div className="relative z-10 max-w-[680px] mx-auto hidden lg:block mb-4"><BackButton /></div>
        <EditableHeader
          pageId="canal-oracion"
          icon={Radio}
          defaultTag="INTERCESIÓN EN TIEMPO REAL"
          defaultTitle="Canal de Oración"
          defaultSubtitle="Únete a un grupo de intercesión, ve quién está orando y envía peticiones privadas a los líderes."
          defaultImage="https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=1800&q=85"
        />
        <div className="relative z-10 mt-6 flex flex-wrap items-center justify-center gap-3">
          {isAdmin && (
            <button onClick={() => { setEditSala(null); setShowForm(true); }} className="inline-flex items-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] px-6 py-3 rounded-full shadow-gold hover:bg-ndfm-gold-light transition-all">
              <Plus size={16} /> Crear Sala
            </button>
          )}
          <button onClick={() => user ? setShowPrivate(true) : base44.auth.redirectToLogin(window.location.href)} className="inline-flex items-center gap-2 bg-white/8 border border-white/15 text-white/70 font-sans font-bold text-[13px] px-6 py-3 rounded-full hover:border-ndfm-gold/30 hover:text-ndfm-gold transition-all">
            <Lock size={14} /> Petición Privada
          </button>
        </div>
        {/* Stats bar */}
        <div className="relative z-10 mt-6 flex flex-wrap items-center justify-center gap-4">
          <div className="flex items-center gap-2 bg-green-500/10 border border-green-500/30 text-green-400 font-sans text-[12px] font-bold px-4 py-2 rounded-full">
            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            {totalPraying} intercesores en línea
          </div>
          <div className="flex items-center gap-2 bg-ndfm-gold/10 border border-ndfm-gold/30 text-ndfm-gold font-sans text-[12px] font-bold px-4 py-2 rounded-full">
            <Flame size={13} /> {salas.length} salas activas
          </div>
        </div>
      </div>

      <div className="max-w-[1300px] mx-auto w-full px-4 lg:px-6 pt-6">
        <MinistryDailyQuest
          ministryId="canal-oracion"
          questTitle="Intercesión en Vivo"
          questDescription="Únete a una sala de oración y ora por al menos 5 minutos"
          xpReward={30}
        />
      </div>
      <div className="flex-1 max-w-[1300px] mx-auto w-full px-4 lg:px-6 py-6 pb-[calc(90px+env(safe-area-inset-bottom))] lg:pb-10">
        {loading ? (
          <div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-ndfm-gold/30 border-t-ndfm-gold rounded-full animate-spin" /></div>
        ) : (
          <div className="flex flex-col lg:flex-row gap-6 h-full">
            {/* Salas Grid / List */}
            <div className={`${activeSala ? "hidden lg:block lg:w-[340px] shrink-0" : "w-full"}`}>
              {salas.length === 0 ? (
                <div className="text-center py-16 bg-ndfm-surface rounded-3xl border border-white/5">
                  <Heart size={48} className="text-white/15 mx-auto mb-4" />
                  <p className="font-serif text-white/40 text-[18px]">No hay salas de oración disponibles.</p>
                  {isAdmin && <p className="font-sans text-[12px] text-ndfm-gold mt-2">Crea la primera sala para iniciar.</p>}
                </div>
              ) : (
                <div className={`${activeSala ? "space-y-3" : "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"}`}>
                  {salas.map(sala => (
                    <SalaCard
                      key={sala.id}
                      sala={sala}
                      onJoin={handleJoin}
                      onEdit={handleEdit}
                      onDelete={handleDelete}
                      isAdmin={isAdmin}
                      isActive={activeSala?.id === sala.id}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Chat Panel */}
            {activeSala && (
              <div className="flex-1 h-[calc(100vh-320px)] lg:h-[600px] bg-ndfm-surface border border-white/10 rounded-3xl overflow-hidden shadow-2xl">
                <SalaChatPanel
                  sala={activeSala}
                  user={user}
                  isAdmin={isAdmin}
                  onBack={() => setActiveSala(null)}
                />
              </div>
            )}
          </div>
        )}
      </div>

      {showForm && <SalaFormModal sala={editSala} onClose={() => { setShowForm(false); setEditSala(null); }} onSaved={handleSaved} />}
      {showPrivate && user && <PrivatePetitionModal user={user} onClose={() => setShowPrivate(false)} />}
      <Footer />
    </div>
  );
}