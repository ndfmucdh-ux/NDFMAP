import { useState, useEffect } from "react";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { useAuth } from "@/lib/AuthContext";
import { base44 } from "@/api/base44Client";
import { Users, Shield } from "lucide-react";
import PeopleTable from "../components/people/PeopleTable";
import PersonDetailPanel from "../components/people/PersonDetailPanel";

export default function PeopleCRM() {
  const { user } = useAuth();
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPerson, setSelectedPerson] = useState(null);

  const ADMIN_ROLES = ["admin", "pastor", "lider", "pastoral_care"];

  useEffect(() => {
    if (user && ADMIN_ROLES.includes(user.role)) {
      base44.entities.User.list().then(data => {
        setMembers(data);
        setLoading(false);
      }).catch(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [user]);

  if (!user || !ADMIN_ROLES.includes(user.role)) {
    return (
      <div className="bg-ndfm-dark min-h-screen">
        <Nav />
        <div className="py-48 px-6 text-center max-w-[600px] mx-auto">
          <Shield size={56} className="text-red-500/50 mx-auto mb-6" />
          <h2 className="font-serif font-black text-white text-[28px] mb-4">Acceso Restringido</h2>
          <p className="font-serif text-white/60 text-[16px] mb-8">Solo líderes y administradores pueden acceder al CRM de Personas.</p>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />
      <div className="pt-20 lg:pt-28 pb-32 px-4 lg:px-20 max-w-[1400px] mx-auto">
        <div className="hidden lg:block mb-4"><BackButton /></div>
        <div className="flex items-center justify-between mb-6">
          <div>
            <span className="font-sans text-[10px] font-bold text-ndfm-gold uppercase tracking-[3px]">CRM</span>
            <h1 className="font-serif font-black text-white text-[24px] lg:text-[36px] flex items-center gap-3">
              <Users size={28} className="text-ndfm-gold" /> Personas
            </h1>
            <p className="font-sans text-[12px] text-white/40 mt-1">{members.length} personas registradas</p>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-white/20 border-t-ndfm-gold rounded-full animate-spin" /></div>
        ) : (
          <PeopleTable members={members} onSelectPerson={setSelectedPerson} />
        )}
      </div>

      {selectedPerson && <PersonDetailPanel person={selectedPerson} onClose={() => setSelectedPerson(null)} />}
      <Footer />
    </div>
  );
}