import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { isAdminRole } from "@/lib/roles";
import { motion } from "framer-motion";
import { Plus, Users } from "lucide-react";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import MobileHeader from "../components/MobileHeader";
import EditableHeader from "../components/EditableHeader";
import BackButton from "../components/BackButton";
import StaffCard from "../components/staff/StaffCard";
import StaffFormModal from "../components/staff/StaffFormModal";
import MinistryDailyQuest from "../components/ministry/MinistryDailyQuest";

const TEAMS_ORDER = ["Equipo Apostólico", "Pastores", "Líderes de Ministerio", "Equipo de Adoración", "Equipo Administrativo", "Voluntarios Clave"];

export default function EquipoMinisterial() {
  const { user } = useAuth();
  const isAdmin = isAdminRole(user);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editMember, setEditMember] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [activeTeam, setActiveTeam] = useState("Todos");

  const loadMembers = () => {
    base44.entities.EquipoMiembro.list("-created_date", 200).then(data => {
      setMembers(data.sort((a, b) => (a.order || 0) - (b.order || 0)));
      setLoading(false);
    }).catch(e => {
      console.error("Error loading members:", e);
      setLoading(false);
    });
  };

  useEffect(() => { loadMembers(); }, []);

  const handleEdit = (m) => { setEditMember(m); setShowForm(true); };
  const handleNew = () => { setEditMember(null); setShowForm(true); };
  const handleSaved = () => { setShowForm(false); setEditMember(null); loadMembers(); };

  const grouped = {};
  TEAMS_ORDER.forEach(t => { grouped[t] = []; });
  members.forEach(m => {
    const t = m.team || "Equipo Apostólico";
    if (!grouped[t]) grouped[t] = [];
    grouped[t].push(m);
  });

  const filteredTeams = activeTeam === "Todos"
    ? TEAMS_ORDER.filter(t => grouped[t]?.length > 0)
    : [activeTeam];

  return (
    <div className="bg-ndfm-dark min-h-screen flex flex-col">
      <Nav />
      <MobileHeader title="Equipo Ministerial" />

      {/* Hero */}
      <div className="relative bg-ndfm-deeper py-20 pt-28 lg:py-28 lg:pt-36 px-6 text-center overflow-hidden shrink-0">
        <div className="relative z-10 max-w-[680px] mx-auto hidden lg:block mb-4">
          <BackButton />
        </div>
        <EditableHeader
          pageId="equipo_ministerial"
          icon={Users}
          defaultTag="NUESTRO EQUIPO"
          defaultTitle="Equipo Apostólico"
          defaultSubtitle="Conoce a las personas que el Padre ha levantado para servir en esta casa. Un equipo unido por amor y propósito."
          defaultImage="https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=1600&q=80"
        />
        {isAdmin && (
          <div className="relative z-10 mt-6">
            <button onClick={handleNew} className="inline-flex items-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] px-6 py-3 rounded-full shadow-gold hover:bg-ndfm-gold-light transition-all">
              <Plus size={16} /> Agregar Miembro
            </button>
          </div>
        )}
      </div>

      <div className="w-full max-w-[1100px] mx-auto px-4 md:px-6 pt-8">
        <MinistryDailyQuest
          ministryId="equipo-ministerial"
          questTitle="Conoce al Equipo"
          questDescription="Lee la biografía de un miembro del equipo ministerial"
          xpReward={10}
        />
      </div>
      {/* Team Filters */}
      <div className="w-full max-w-[1100px] mx-auto px-4 md:px-6 pt-8 pb-2">
        <div className="flex flex-wrap gap-2 justify-center">
          {["Todos", ...TEAMS_ORDER].map(t => (
            <button key={t} onClick={() => setActiveTeam(t)}
              className={`px-5 py-2 rounded-full font-sans text-[12px] font-bold transition-all border ${activeTeam === t ? "bg-ndfm-gold text-ndfm-dark border-ndfm-gold shadow-gold" : "bg-white/5 text-white/60 border-white/10 hover:border-ndfm-gold/50 hover:text-white"}`}>
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 w-full max-w-[1100px] mx-auto px-4 md:px-6 py-8">
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-4 border-ndfm-gold/30 border-t-ndfm-gold rounded-full animate-spin" />
          </div>
        ) : members.length === 0 ? (
          <div className="text-center py-20">
            <Users size={48} className="text-white/15 mx-auto mb-4" />
            <p className="font-serif text-white/40 text-[18px]">Aún no hay miembros registrados.</p>
            {isAdmin && <p className="font-sans text-white/30 text-[13px] mt-2">Presiona "Agregar Miembro" para comenzar.</p>}
          </div>
        ) : (
          filteredTeams.map(team => {
            const teamMembers = grouped[team];
            if (!teamMembers?.length) return null;
            return (
              <div key={team} className="mb-14">
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mb-6 text-center md:text-left">
                  <h2 className="font-serif font-black text-white text-[26px] md:text-[32px]">{team}</h2>
                  <div className="w-12 h-1 bg-ndfm-gold rounded-full mt-2 mx-auto md:mx-0" />
                </motion.div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {teamMembers.map((m, i) => (
                    <StaffCard key={m.id} member={m} index={i} onEdit={handleEdit} isAdmin={isAdmin} />
                  ))}
                </div>
              </div>
            );
          })
        )}
      </div>

      {showForm && <StaffFormModal member={editMember} onClose={() => { setShowForm(false); setEditMember(null); }} onSaved={handleSaved} />}

      <Footer />
    </div>
  );
}