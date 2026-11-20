import { useState } from "react";
import { LogOut } from "lucide-react";
import { toast } from "sonner";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import { useAuth } from "@/lib/AuthContext";
import { isAdminRole, isLeaderRole } from "@/lib/roles";
import { base44 } from "@/api/base44Client";
import useTx from "@/components/conectar/useTx";
import useProfileLibrary from "@/hooks/useProfileLibrary";
import AccountGate from "../components/shared/AccountGate";
import EventCheckinQR from "../components/profile/EventCheckinQR";
import VolunteerShiftsCard from "../components/profile/VolunteerShiftsCard";
import LeaderCommandPanel from "../components/profile/LeaderCommandPanel";
import StudyInvitePanel from "../components/profile/StudyInvitePanel";
import RoleRequestPanel from "../components/profile/RoleRequestPanel";
import MembershipHistory from "../components/profile/MembershipHistory";
import NewsletterSignup from "../components/newsletter/NewsletterSignup";
import ProfileSettings from "../components/profile/ProfileSettings";
import DeleteAccountSection from "../components/profile/DeleteAccountSection";
import ExploreModal from "../components/profile/ExploreModal";
import ProfileIdentity from "@/components/profile/calm/ProfileIdentity";
import ProfileCover from "@/components/profile/calm/ProfileCover";
import ProfileShortcuts from "@/components/profile/calm/ProfileShortcuts";
import KingdomProgressCard from "@/components/profile/calm/KingdomProgressCard";
import SavedLibraryCard from "@/components/profile/calm/SavedLibraryCard";
import MyEventsCard from "@/components/profile/calm/MyEventsCard";
import CertificatesCard from "@/components/profile/calm/CertificatesCard";
import FamilyCard from "@/components/profile/calm/FamilyCard";
import TalentsCard from "@/components/profile/calm/TalentsCard";
import AdminShortcutsCard from "@/components/profile/calm/AdminShortcutsCard";

export default function PerfilPage() {
  const { user, logout } = useAuth();
  const tx = useTx();
  const [showExplore, setShowExplore] = useState(false);
  const { data: library } = useProfileLibrary(user);

  const togglePref = async (key) => {
    try {
      await base44.auth.updateMe({ [key]: !(user?.[key] ?? true) });
      toast.success(tx("Preferencia actualizada.", "Preference updated."));
    } catch {
      toast.error(tx("No se pudo actualizar la preferencia.", "Could not update the preference."));
    }
  };

  return (
    <div className="calm-home min-h-screen bg-calm-bg font-body text-calm-ink">
      <Nav />
      <main className="mx-auto w-full max-w-[1100px] px-4 pb-6 pt-6 lg:px-8 lg:pb-16 lg:pt-28">
        {!user ? (
          <AccountGate
            title={tx("Crea tu perfil NDFM", "Create your NDFM profile")}
            message={tx("Inicia sesión o crea una cuenta gratis para ver tu perfil, tu progreso y tus eventos.", "Sign in or create a free account to view your profile, progress and events.")}
          />
        ) : (
          <>
          <section className="gold-glow relative mb-5 overflow-hidden rounded-3xl border border-calm-line bg-calm-paper lg:mb-6">
            <ProfileCover />
            <ProfileIdentity />
          </section>
          <div className="grid gap-5 lg:grid-cols-12 lg:gap-6">
            <aside className="space-y-5 lg:col-span-4">
              <EventCheckinQR user={user} />
              <ProfileShortcuts onExplore={() => setShowExplore(true)} />
              <FamilyCard email={user.email} />
            </aside>

            <div className="min-w-0 space-y-5 lg:col-span-8">
              {isLeaderRole(user) && <LeaderCommandPanel user={user} />}
              <KingdomProgressCard />
              <MyEventsCard eventos={library?.eventos} />
              <VolunteerShiftsCard />
              <SavedLibraryCard favoritos={library?.favoritos} versos={library?.versos} />
              <CertificatesCard certificados={library?.certificados} userName={user.profile_name || user.full_name} />
              <TalentsCard user={user} />
              <StudyInvitePanel />
              <MembershipHistory />
              <RoleRequestPanel user={user} />
              <NewsletterSignup />
              <ProfileSettings user={user} onTogglePref={togglePref} />
              {isAdminRole(user) && <AdminShortcutsCard />}
              <div className="space-y-4 pt-4">
                <DeleteAccountSection />
                <button onClick={() => logout()} className="mx-auto flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-calm-line bg-calm-paper px-8 font-body text-sm font-semibold text-calm-muted hover:text-calm-ink sm:w-auto">
                  <LogOut size={15} /> {tx("Cerrar sesión", "Sign out")}
                </button>
              </div>
            </div>
          </div>
          </>
        )}
      </main>
      {showExplore && <ExploreModal onClose={() => setShowExplore(false)} />}
      <Footer />
    </div>
  );
}