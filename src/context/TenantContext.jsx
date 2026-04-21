import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";

const TenantContext = createContext(null);

const MASTER_EMAILS = ["pastords@me.com", "endofchaos77@gmail.com"];

export function TenantProvider({ children }) {
  const { user, checkAppState } = useAuth();
  const [campuses, setCampuses] = useState([]);
  const [currentCampus, setCurrentCampus] = useState(null);
  const [loading, setLoading] = useState(true);

  const isMasterAdmin = user?.role === "master_admin" || MASTER_EMAILS.includes(user?.email);

  const refreshCampuses = useCallback(async () => {
    setLoading(true);
    const all = await base44.entities.Campus.list("-created_date", 100);
    setCampuses(all);

    // Set current campus from user's campus_id
    if (user?.campus_id) {
      const mine = all.find(c => c.id === user.campus_id);
      setCurrentCampus(mine || null);
    } else {
      setCurrentCampus(null);
    }
    setLoading(false);
  }, [user]);

  useEffect(() => {
    if (user) refreshCampuses();
    else setLoading(false);
  }, [user, refreshCampuses]);

  const switchCampus = async (campusId) => {
    await base44.auth.updateMe({ campus_id: campusId });
    const campus = campuses.find(c => c.id === campusId);
    setCurrentCampus(campus || null);
    if (checkAppState) await checkAppState();
  };

  return (
    <TenantContext.Provider value={{
      campuses,
      currentCampus,
      currentCampusId: user?.campus_id || null,
      isMasterAdmin,
      loading,
      switchCampus,
      refreshCampuses,
    }}>
      {children}
    </TenantContext.Provider>
  );
}

export const useTenant = () => {
  const ctx = useContext(TenantContext);
  if (!ctx) throw new Error("useTenant must be used within TenantProvider");
  return ctx;
};