import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { isAdminRole } from "@/lib/roles";
import SpaceFrame from "@/components/remodel/SpaceFrame";
import AdminAddButton from "@/components/shared/AdminAddButton";
import StaffCard from "@/components/staff/StaffCard";
import StaffFormModal from "@/components/staff/StaffFormModal";

const TEAMS_ORDER = ["Equipo Apostólico", "Pastores", "Líderes de Ministerio", "Equipo de Adoración", "Equipo Administrativo", "Voluntarios Clave"];

export default function EquipoMinisterial() {
  const { user } = useAuth();
  const isAdmin = isAdminRole(user);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editMember, setEditMember] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const loadMembers = () => {
    base44.entities.EquipoMiembro.list("-created_date", 200).then(data => {
      setMembers(data.sort((a, b) => (a.order || 0) - (b.order || 0)));
      setLoading(false);
    }).catch(() => setLoading(false));
  };
  useEffect(() => { loadMembers(); }, []);

  const handleEdit = (m) => { setEditMember(m); setShowForm(true); };
  const handleSaved = () => { setShowForm(false); setEditMember(null); loadMembers(); };

  const grouped = {};
  TEAMS_ORDER.forEach(t => { grouped[t] = []; });
  members.forEach(m => {
    const t = m.team || "Equipo Apostólico";
    if (!grouped[t]) grouped[t] = [];
    grouped[t].push(m);
  });
  const teams = Object.keys(grouped).filter(t => grouped[t].length > 0);

  return (
    <SpaceFrame image="https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=1600&q=70" eyebrow="Nuestro equipo" eyebrowEn="Our team"
      title="AAN Collective" titleEn="AAN Collective">
      <p className="px-4 pt-5 text-center font-display text-sm font-light uppercase tracking-[0.3em] text-[#D9B972]">Awaken Apostolic Network Team</p>
      <div className="mx-auto max-w-6xl px-4 pb-10 lg:px-10">
        {isAdmin && <div className="mb-3 flex justify-end"><AdminAddButton label="Agregar miembro" actions={[{ label: "Agregar miembro", onClick: () => { setEditMember(null); setShowForm(true); } }]} /></div>}
        {loading ? (
          <div className="flex justify-center py-20"><div className="h-8 w-8 animate-spin rounded-full border-4 border-[#D9B972]/30 border-t-[#D9B972]" /></div>
        ) : members.length === 0 ? (
          <p className="py-20 text-center text-calm-muted">Aún no hay miembros registrados.</p>
        ) : teams.map(team => (
          <section key={team} className="mb-8">
            <h2 className="mb-3 font-display text-2xl text-[#D9B972]">{team === "Equipo de Adoración" ? "Awaken Worship Collective" : team}</h2>
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              {grouped[team].map(m => <StaffCard key={m.id} member={m} onEdit={handleEdit} isAdmin={isAdmin} />)}
            </div>
          </section>
        ))}
      </div>
      {showForm && <StaffFormModal member={editMember} onClose={() => { setShowForm(false); setEditMember(null); }} onSaved={handleSaved} />}
    </SpaceFrame>
  );
}