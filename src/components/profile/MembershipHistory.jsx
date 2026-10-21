import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { ShoppingBag, HandHeart, Receipt } from "lucide-react";
import useTx from "@/components/conectar/useTx";
import { useLanguage } from "@/context/LanguageContext";
import ProfileCard from "@/components/profile/calm/ProfileCard";

const STATUS = {
  pending: ["Pendiente", "Pending"], paid: ["Pagado", "Paid"], processing: ["Procesando", "Processing"],
  shipped: ["Enviado", "Shipped"], delivered: ["Entregado", "Delivered"], cancelled: ["Cancelado", "Cancelled"],
};

export default function MembershipHistory() {
  const { user } = useAuth();
  const { lang } = useLanguage();
  const tx = useTx();
  const [orders, setOrders] = useState([]);
  const [donations, setDonations] = useState([]);
  const [tab, setTab] = useState("purchases");

  useEffect(() => {
    if (!user) return;
    Promise.all([
      base44.entities.StoreOrder.filter({ user_email: user.email }, "-created_date", 20).catch(() => []),
      base44.entities.Donacion.filter({ user_email: user.email }, "-created_date", 20).catch(() => []),
    ]).then(([o, d]) => { setOrders(o); setDonations(d); });
  }, [user]);

  const date = (d) => new Date(d).toLocaleDateString(lang === "en" ? "en-US" : "es", { day: "numeric", month: "short", year: "numeric" });
  const tabs = [
    { id: "purchases", label: tx("Compras", "Purchases"), count: orders.length },
    { id: "donations", label: tx("Donaciones", "Giving"), count: donations.length },
  ];
  const rows = tab === "purchases"
    ? orders.map(o => ({ id: o.id, icon: ShoppingBag, title: `${tx("Orden", "Order")} #${o.id?.slice(-6)}`, sub: date(o.created_date), amount: o.total, badge: tx(...(STATUS[o.status] || STATUS.pending)) }))
    : donations.map(d => ({ id: d.id, icon: HandHeart, title: d.project_name || tx("Ofrenda general", "General offering"), sub: date(d.date || d.created_date), amount: d.amount }));
  const empty = tab === "purchases"
    ? [tx("Aún no tienes compras.", "No purchases yet."), tx("Ir a la tienda", "Visit the store"), "/sanctuary"]
    : [tx("Aún no tienes donaciones registradas.", "No giving recorded yet."), tx("Sembrar", "Give"), "/donaciones"];

  return (
    <ProfileCard icon={Receipt} title={tx("Historial de membresía", "Membership history")}>
      <div className="mb-4 flex gap-2" role="tablist">
        {tabs.map(t => (
          <button key={t.id} role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)}
            className={`min-h-10 rounded-full px-4 font-body text-sm font-semibold transition-colors ${tab === t.id ? "bg-calm-sage text-calm-paper" : "bg-calm-sand text-calm-ink"}`}>
            {t.label} · {t.count}
          </button>
        ))}
      </div>
      {rows.length === 0 ? (
        <div className="rounded-2xl bg-calm-bg p-5 text-center">
          <p className="font-body text-sm text-calm-muted">{empty[0]}</p>
          <Link to={empty[2]} className="mt-2 inline-flex min-h-11 items-center font-body text-sm font-semibold text-calm-sage">{empty[1]} →</Link>
        </div>
      ) : (
        <ul className="max-h-80 space-y-2 overflow-y-auto">
          {rows.map(({ id, icon: Icon, title, sub, amount, badge }) => (
            <li key={id} className="flex items-center gap-3 rounded-2xl border border-calm-line bg-calm-bg p-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-calm-sand text-calm-sage"><Icon size={16} /></span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-body text-[15px] font-semibold text-calm-ink">{title}</p>
                <p className="font-body text-xs text-calm-muted">{sub}</p>
              </div>
              <div className="shrink-0 text-right">
                <p className="font-display text-lg text-calm-ink">${(amount || 0).toFixed(2)}</p>
                {badge && <span className="font-body text-[11px] font-semibold text-calm-sage">{badge}</span>}
              </div>
            </li>
          ))}
        </ul>
      )}
    </ProfileCard>
  );
}