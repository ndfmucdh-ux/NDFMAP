import { useState, useEffect } from "react";
import { Flame } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { isAdminRole } from "@/lib/roles";
import SpaceFrame from "@/components/remodel/SpaceFrame";
import ConnectHero from "@/components/conectar/ConnectHero";
import SelectionSheet from "@/components/ui/SelectionSheet";
import AdminAddButton from "@/components/shared/AdminAddButton";
import ConnectEmpty from "@/components/conectar/ConnectEmpty";
import RetoCard from "@/components/retos/RetoCard";
import RetoDaysModal from "@/components/retos/RetoDaysModal";
import RetoAdminForm from "@/components/retos/RetoAdminForm";
import useTx from "@/components/conectar/useTx";

const LEVELS = ["Semilla", "Raíz", "Árbol", "Fruto"];

export default function RetosEspirituales() {
  const { user } = useAuth();
  const tx = useTx();
  const isAdmin = isAdminRole(user);
  const [retos, setRetos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [progresos, setProgresos] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [level, setLevel] = useState("all");
  const [showAdminForm, setShowAdminForm] = useState(false);

  const loadRetos = () => base44.entities.RetoEspiritual.filter({ active: true }, "-created_date", 100).then(setRetos).finally(() => setLoading(false));
  useEffect(() => { loadRetos(); }, []);
  useEffect(() => { if (user?.email) base44.entities.RetoProgreso.filter({ user_email: user.email }, "-created_date", 200).then(setProgresos); }, [user?.email]);

  const progressFor = (id) => progresos.find(p => p.reto_id === id);
  const active = retos.find(r => r.id === activeId);

  const handleJoin = async (reto) => {
    if (!user) { base44.auth.redirectToLogin(window.location.href); return; }
    const prog = await base44.entities.RetoProgreso.create({ user_email: user.email, reto_id: reto.id, reto_title: reto.title, start_date: new Date().toISOString().split("T")[0], completed_days: [], streak: 0, status: "activo" });
    setProgresos(prev => [...prev, prog]);
    setActiveId(reto.id);
    base44.entities.RetoEspiritual.update(reto.id, { participants_count: (reto.participants_count || 0) + 1 }).catch(() => {});
  };

  const handleCompleteDay = async (day) => {
    const prog = progressFor(active.id);
    const days = [...new Set([...(prog.completed_days || []), day])].sort((a, b) => a - b);
    const finished = days.length >= active.duration_days;
    const updated = await base44.entities.RetoProgreso.update(prog.id, { completed_days: days, streak: days.length, status: finished ? "completado" : "activo", ...(finished ? { completed_date: new Date().toISOString() } : {}) });
    setProgresos(prev => prev.map(p => (p.id === prog.id ? { ...p, ...updated } : p)));
    toast.success(finished ? tx("¡Completaste el reto! El Padre honra tu constancia.", "Challenge complete! The Father honors your faithfulness.") : tx(`Día ${day} completado`, `Day ${day} completed`));
  };

  const visible = level === "all" ? retos : retos.filter(r => r.level === level);
  const mine = retos.filter(r => progressFor(r.id)?.status === "activo");

  return (
    <SpaceFrame showHeader={false}>
      <ConnectHero mono pageId="retos-espirituales" tag={tx("Crecer", "Grow")} title={tx("Retos Espirituales", "Spiritual Challenges")} back="/crecer" backLabel={tx("Crecer", "Grow")}
        image="https://images.unsplash.com/photo-1533227268428-f9ed0900fb3b?w=1600&q=80" />

      <main className="mx-auto max-w-6xl space-y-5 px-4 py-4 lg:px-10">
        {mine.length > 0 && (
          <section>
            <h2 className="metal-title mb-3 font-body text-[11px] font-semibold uppercase tracking-[0.2em]">{tx("Mis retos en curso", "My challenges in progress")}</h2>
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">{mine.map(r => <RetoCard key={r.id} reto={r} progress={progressFor(r.id)} onOpen={() => setActiveId(r.id)} />)}</div>
          </section>
        )}
        <section>
          <div className="mb-3 flex items-center gap-2">
            <h2 className="metal-title min-w-0 flex-1 font-body text-[11px] font-semibold uppercase tracking-[0.2em]">{tx("Todos los retos", "All challenges")}</h2>
            <SelectionSheet label={tx("Nivel", "Level")} value={level} onChange={setLevel} className="shrink-0"
              options={[{ value: "all", label: tx("Todos", "All") }, ...LEVELS.map(l => ({ value: l, label: l }))]}
              triggerClassName={`min-w-[7rem] rounded-full border px-3 text-xs font-semibold ${level === "all" ? "border-calm-line bg-calm-paper text-calm-ink" : "border-[#D9B972] bg-[#D9B972] text-[#1c1a18]"}`} />
            {isAdmin && <AdminAddButton label={tx("Crear reto", "New challenge")} actions={[{ label: tx("Crear reto", "New challenge"), onClick: () => setShowAdminForm(true) }]} />}
          </div>
          {loading || !visible.length
            ? <ConnectEmpty loading={loading} icon={Flame} title={tx("Próximamente nuevos retos", "New challenges coming soon")} />
            : <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">{visible.map(r => <RetoCard key={r.id} reto={r} progress={progressFor(r.id)} onJoin={() => handleJoin(r)} onOpen={() => setActiveId(r.id)} />)}</div>}
        </section>
      </main>

      {active && <RetoDaysModal reto={active} progress={progressFor(active.id)} onCompleteDay={handleCompleteDay} onClose={() => setActiveId(null)} />}
      {showAdminForm && <RetoAdminForm onClose={() => setShowAdminForm(false)} onSaved={loadRetos} />}
    </SpaceFrame>
  );
}