import { useState, useEffect } from "react";
import Nav from "../components/Nav";
import BackButton from "../components/BackButton";
import { Home, MapPin, Users, Calendar, ChevronRight, Plus, Shield, Eye } from "lucide-react";
import { useNavigate } from "react-router-dom";
import EditableHeader from "../components/EditableHeader";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { isAdminRole } from "@/lib/roles";
import { toast } from "sonner";
import UcdhWatermark from "../components/UcdhWatermark";
import MinistryDailyQuest from "../components/ministry/MinistryDailyQuest";
import MinistryBadges from "../components/ministry/MinistryBadges";

export default function CasasDeVida() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const isAdmin = isAdminRole(user);
  const [casas, setCasas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ name: "", day: "Jueves", time: "19:00", zone: "", address: "", description: "" });
  const [saving, setSaving] = useState(false);

  // If ?id= is present, redirect to dashboard
  const params = new URLSearchParams(window.location.search);
  const casaIdParam = params.get("id");
  useEffect(() => {
    if (casaIdParam) { navigate(`/casa-dashboard?id=${casaIdParam}`, { replace: true }); return; }
    loadData();
  }, [casaIdParam]);

  const loadData = async () => {
    const data = await base44.entities.CasaDeVida.list("-created_date", 200);
    setCasas(data);
    setLoading(false);
  };

  // Determine user's casas (leader or member)
  const myCasas = casas.filter(c => c.leader_email === user?.email);
  const isLeader = myCasas.length > 0 || isAdmin;
  const publicCasas = casas.filter(c => c.status === "activa");

  const handleCreate = async () => {
    setSaving(true);
    try {
      const c = await base44.entities.CasaDeVida.create({
        ...form,
        leader: user.full_name,
        leader_email: user.email,
        status: isAdmin ? "activa" : "pendiente",
        members_count: 0,
      });
      setCasas([c, ...casas]);
      setShowCreate(false);
      setForm({ name: "", day: "Jueves", time: "19:00", zone: "", address: "", description: "" });
      toast.success(isAdmin ? "Casa creada." : "Tu solicitud ha sido enviada. El Pastor aprobará tu grupo.");
    } catch (e) {
      console.error(e);
      toast.error("No se pudo crear la casa. Intenta de nuevo.");
    }
    setSaving(false);
  };

  const handleApprove = async (casa) => {
    try {
      await base44.entities.CasaDeVida.update(casa.id, { status: "activa" });
      loadData();
      toast.success("Casa aprobada.");
    } catch (e) {
      console.error(e);
      toast.error("No se pudo aprobar la casa. Intenta de nuevo.");
    }
  };

  return (
    <div className="bg-ndfm-dark min-h-screen pb-24 lg:pb-0">
      <Nav />
      <div className="relative bg-ndfm-deeper py-28 pt-36 px-6 text-center overflow-hidden">
        <div className="relative z-10 max-w-[680px] mx-auto hidden lg:block mb-4"><BackButton /></div>
        <EditableHeader pageId="casas-de-vida" icon={Home} defaultTag="GRUPOS PEQUEÑOS" defaultTitle="Casas de Vida" defaultSubtitle="Comunidad, discipulado y crecimiento en el hogar." defaultImage="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1600&q=80" />
      </div>

      <div className="py-8 px-4 lg:px-20 max-w-[1200px] mx-auto space-y-8">
        {/* Leader Quick Access */}
        {(isLeader || isAdmin) && (
          <div className="bg-ndfm-surface border border-ndfm-gold/20 rounded-2xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-serif font-bold text-white text-[18px] flex items-center gap-2"><Shield size={16} className="text-ndfm-gold" /> Mi Panel de Líder</h3>
              <button onClick={() => setShowCreate(true)} className="flex items-center gap-1.5 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[11px] px-4 py-2 rounded-full"><Plus size={12} /> Nueva Casa</button>
            </div>
            {myCasas.length === 0 && !isAdmin && <p className="text-white/40 font-sans text-[13px]">No tienes casas de vida asignadas.</p>}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {(isAdmin ? casas : myCasas).map(c => (
                <button key={c.id} onClick={() => navigate(`/casas-de-vida?id=${c.id}`)} className="text-left bg-black/20 border border-white/8 hover:border-ndfm-gold/40 rounded-xl p-4 transition-all group">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-serif font-bold text-white text-[14px] group-hover:text-ndfm-gold transition-colors">{c.name}</h4>
                      <p className="font-sans text-[11px] text-white/40">{c.leader} · {c.day} {c.time}</p>
                      {c.status === "pendiente" && <span className="inline-block mt-1 font-sans text-[9px] bg-yellow-500/20 text-yellow-400 px-2 py-0.5 rounded-full">Pendiente Aprobación</span>}
                    </div>
                    <ChevronRight size={14} className="text-white/20 group-hover:text-ndfm-gold" />
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Admin: Pending Approvals */}
        {isAdmin && casas.filter(c => c.status === "pendiente").length > 0 && (
          <div className="bg-yellow-500/5 border border-yellow-500/20 rounded-2xl p-5">
            <h3 className="font-serif font-bold text-yellow-400 text-[16px] mb-3">Casas Pendientes de Aprobación</h3>
            {casas.filter(c => c.status === "pendiente").map(c => (
              <div key={c.id} className="flex items-center justify-between bg-black/20 p-3 rounded-xl mb-2">
                <div>
                  <p className="font-serif font-bold text-white text-[14px]">{c.name}</p>
                  <p className="font-sans text-[11px] text-white/40">{c.leader} — {c.leader_email}</p>
                </div>
                <button onClick={() => handleApprove(c)} className="bg-green-500/20 text-green-400 hover:bg-green-500 hover:text-white font-sans font-bold text-[11px] px-4 py-2 rounded-full transition-colors">Aprobar</button>
              </div>
            ))}
          </div>
        )}

        {/* Public Directory */}
        <div>
          <h3 className="font-serif font-bold text-white text-[22px] mb-4 flex items-center gap-2"><Eye size={18} className="text-ndfm-gold" /> Directorio de Casas de Vida</h3>
          {loading ? (
            <div className="flex justify-center p-8"><div className="w-6 h-6 border-2 border-ndfm-gold border-t-transparent rounded-full animate-spin" /></div>
          ) : publicCasas.length === 0 ? (
            <p className="text-white/40 font-sans text-[14px]">No hay casas activas actualmente.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {publicCasas.map(c => (
                <div key={c.id} className="relative bg-ndfm-surface border border-white/10 hover:border-ndfm-gold/30 rounded-2xl overflow-hidden transition-all group">
                  <div className="h-[100px] relative">
                    <img src={c.image_url || "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=600&q=80"} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    <div className="absolute inset-0 bg-gradient-to-t from-ndfm-surface via-black/40 to-transparent" />
                    <UcdhWatermark className="absolute bottom-1 right-1 w-7 h-7" />
                  </div>
                  <div className="p-4">
                    <h4 className="font-serif font-bold text-white text-[15px] mb-1 group-hover:text-ndfm-gold transition-colors">{c.name}</h4>
                    <p className="font-sans text-ndfm-gold text-[11px] font-semibold mb-2">{c.leader}</p>
                    <div className="flex flex-wrap gap-x-3 gap-y-1 text-white/40 font-sans text-[10px] mb-3">
                      <span className="flex items-center gap-1"><MapPin size={9} />{c.zone || "Michigan"}</span>
                      <span className="flex items-center gap-1"><Calendar size={9} />{c.day} {c.time}</span>
                      <span className="flex items-center gap-1"><Users size={9} />{c.members_count || 0}</span>
                    </div>
                    {c.description && <p className="font-sans text-white/30 text-[11px] line-clamp-2 mb-3">{c.description}</p>}
                    {(c.leader_email === user?.email || isAdmin) ? (
                      <button onClick={() => navigate(`/casas-de-vida?id=${c.id}`)} className="w-full py-2 rounded-xl bg-ndfm-gold/15 text-ndfm-gold font-sans font-bold text-[11px] border border-ndfm-gold/30 hover:bg-ndfm-gold hover:text-ndfm-dark transition-all">
                        Gestionar Casa
                      </button>
                    ) : (
                      <button onClick={() => navigate(`/casas-de-vida?id=${c.id}`)} className="w-full py-2 rounded-xl bg-white/5 text-white/60 font-sans font-bold text-[11px] border border-white/10 hover:border-ndfm-gold/30 transition-all">
                        Ver Itinerario
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

        {/* Gamification from PDF Audit */}
        <div className="space-y-4">
          <MinistryDailyQuest
            ministryId="casas"
            questTitle="Anfitrión Fiel"
            questTitleEn="Faithful Host"
            questDescription="Invita a alguien nuevo a tu Casa de Vida esta semana"
            questDescriptionEn="Invite someone new to your Life Group this week"
            xpReward={40}
          />
          <MinistryBadges ministryType="men" />
        </div>

      {/* Create Casa Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-[200] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setShowCreate(false)}>
          <div className="bg-ndfm-surface border border-ndfm-gold/30 rounded-3xl p-6 w-full max-w-[480px] shadow-2xl" onClick={e => e.stopPropagation()}>
            <h3 className="font-serif font-bold text-white text-[20px] mb-1">Crear Casa de Vida</h3>
            <p className="font-sans text-[12px] text-white/50 mb-5">{isAdmin ? "Se creará como activa." : "Se enviará para aprobación del Pastor."}</p>
            <div className="space-y-3">
              <input value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="Nombre del Grupo *" className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none" />
              <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} placeholder="Descripción" rows={2} className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none resize-none" />
              <div className="grid grid-cols-2 gap-3">
                <select value={form.day} onChange={e => setForm({...form, day: e.target.value})} className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none">
                  {["Lunes","Martes","Miércoles","Jueves","Viernes","Sábado","Domingo"].map(d => <option key={d} value={d}>{d}</option>)}
                </select>
                <input type="time" value={form.time} onChange={e => setForm({...form, time: e.target.value})} className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none" />
              </div>
              <input value={form.zone} onChange={e => setForm({...form, zone: e.target.value})} placeholder="Zona / Ciudad" className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none" />
              <input value={form.address} onChange={e => setForm({...form, address: e.target.value})} placeholder="Dirección" className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none" />
              <button onClick={handleCreate} disabled={saving || !form.name} className="w-full py-3.5 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] rounded-xl shadow-gold hover:bg-ndfm-gold-light disabled:opacity-40 transition-all">
                {saving ? "Creando..." : isAdmin ? "Crear Casa" : "Solicitar Creación"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}