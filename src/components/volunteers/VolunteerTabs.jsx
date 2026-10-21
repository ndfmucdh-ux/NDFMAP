import { CalendarCheck, CalendarPlus, Users, Settings2 } from "lucide-react";

export default function VolunteerTabs({ active, onChange, availableCount, isLeader }) {
  const tabs = [
    { id: "mis_turnos", label: "Mis Turnos", icon: CalendarCheck },
    { id: "disponibles", label: "Turnos Disponibles", icon: CalendarPlus, count: availableCount },
    { id: "directorio", label: "Directorio de Equipos", icon: Users },
    ...(isLeader ? [{ id: "admin", label: "Administrar", icon: Settings2 }] : []),
  ];
  return (
    <div role="tablist" aria-label="Secciones de voluntariado" className="calm-chip-strip mb-10 border-b border-calm-line pb-4">
      {tabs.map(({ id, label, icon: Icon, count }) => {
        const on = active === id;
        return (
          <button key={id} type="button" role="tab" aria-selected={on} onClick={() => onChange(id)}
            className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-5 py-2.5 font-body text-sm font-semibold transition-colors ${on ? "border-calm-sage bg-calm-sage text-calm-paper" : "border-calm-line bg-calm-paper text-calm-ink hover:border-calm-sage hover:text-calm-sage"}`}>
            <Icon size={15} /> {label}
            {count != null && <span className={`rounded-full px-2 py-0.5 text-xs ${on ? "bg-calm-paper/20" : "bg-calm-sand text-calm-sage"}`}>{count}</span>}
          </button>
        );
      })}
    </div>
  );
}