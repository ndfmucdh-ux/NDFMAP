import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { motion } from "framer-motion";
import { ShoppingBag, Calendar, CreditCard, Package, Clock, ChevronRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function MembershipHistory() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [events, setEvents] = useState([]);
  const [donations, setDonations] = useState([]);
  const [tab, setTab] = useState("purchases");

  useEffect(() => {
    if (!user) return;
    Promise.all([
      base44.entities.StoreOrder.filter({ user_email: user.email }, "-created_date", 20).catch(() => []),
      base44.entities.RegistroEvento.filter({ email: user.email }, "-created_date", 30).catch(() => []),
      base44.entities.Donacion.filter({ user_email: user.email }, "-created_date", 20).catch(() => []),
    ]).then(([o, e, d]) => {
      setOrders(o);
      setEvents(e);
      setDonations(d);
    });
  }, [user]);

  const tabs = [
    { id: "purchases", label: "Compras", icon: ShoppingBag, count: orders.length },
    { id: "events", label: "Eventos", icon: Calendar, count: events.length },
    { id: "donations", label: "Donaciones", icon: CreditCard, count: donations.length },
  ];

  const STATUS_COLORS = {
    pending: "bg-amber-500/20 text-amber-400",
    paid: "bg-emerald-500/20 text-emerald-400",
    processing: "bg-sky-500/20 text-sky-400",
    shipped: "bg-purple-500/20 text-purple-400",
    delivered: "bg-emerald-500/20 text-emerald-400",
    cancelled: "bg-red-500/20 text-red-400",
  };

  return (
    <div className="bg-gradient-to-br from-[#1E1920] to-[#1C1916] border border-ndfm-gold/15 rounded-[2rem] p-5 lg:p-6 shadow-[0_0_30px_rgba(209,171,92,0.06)]">
      <h3 className="font-sans text-[11px] font-black text-ndfm-gold uppercase tracking-[3px] mb-4 flex items-center gap-2">
        <Package size={16} className="text-ndfm-gold" /> Mi Membresía — Historial
      </h3>

      {/* Tabs */}
      <div className="flex gap-2 mb-5 overflow-x-auto pb-1">
        {tabs.map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`shrink-0 flex items-center gap-2 px-4 py-2.5 rounded-xl font-sans text-[11px] font-bold border transition-all ${
              tab === t.id
                ? "bg-ndfm-gold/15 border-ndfm-gold/30 text-ndfm-gold"
                : "bg-white/5 border-white/8 text-white/40 hover:text-white/60"
            }`}
          >
            <t.icon size={13} />
            {t.label}
            {t.count > 0 && <span className="bg-white/10 px-1.5 py-0.5 rounded-full text-[9px]">{t.count}</span>}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="space-y-2 max-h-[320px] overflow-y-auto pr-1">
        {tab === "purchases" && (
          orders.length === 0 ? (
            <EmptyState text="No tienes compras registradas." cta="Ir a la Tienda" onClick={() => navigate("/sanctuary")} />
          ) : orders.map(o => (
            <div key={o.id} className="flex items-center gap-3 bg-white/5 border border-white/5 rounded-xl p-3">
              <div className="w-10 h-10 rounded-lg bg-ndfm-gold/10 flex items-center justify-center shrink-0">
                <ShoppingBag size={16} className="text-ndfm-gold" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-sans font-bold text-white text-[13px] truncate">Orden #{o.id?.slice(-6)}</p>
                <p className="font-sans text-white/35 text-[10px]">{new Date(o.created_date).toLocaleDateString("es")}</p>
              </div>
              <div className="text-right shrink-0">
                <p className="font-sans font-black text-ndfm-gold text-[14px]">${o.total?.toFixed(2)}</p>
                <span className={`font-sans text-[9px] font-bold px-2 py-0.5 rounded-full ${STATUS_COLORS[o.status] || STATUS_COLORS.pending}`}>{o.status}</span>
              </div>
            </div>
          ))
        )}
        {tab === "events" && (
          events.length === 0 ? (
            <EmptyState text="No te has registrado a eventos." cta="Ver Calendario" onClick={() => navigate("/calendario")} />
          ) : events.map(e => (
            <div key={e.id} className="flex items-center gap-3 bg-white/5 border border-white/5 rounded-xl p-3">
              <div className="w-10 h-10 rounded-lg bg-emerald-400/10 flex items-center justify-center shrink-0">
                <Calendar size={16} className="text-emerald-400" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-sans font-bold text-white text-[13px] truncate">{e.evento}</p>
                <p className="font-sans text-white/35 text-[10px]">{e.personas} persona{e.personas > 1 ? "s" : ""}</p>
              </div>
              <span className="font-sans text-[9px] font-bold bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full shrink-0">Registrado</span>
            </div>
          ))
        )}
        {tab === "donations" && (
          donations.length === 0 ? (
            <EmptyState text="No tienes donaciones registradas." cta="Sembrar" onClick={() => navigate("/donaciones")} />
          ) : donations.map(d => (
            <div key={d.id} className="flex items-center gap-3 bg-white/5 border border-white/5 rounded-xl p-3">
              <div className="w-10 h-10 rounded-lg bg-purple-400/10 flex items-center justify-center shrink-0">
                <CreditCard size={16} className="text-purple-400" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-sans font-bold text-white text-[13px] truncate">{d.category || d.fund || "Ofrenda General"}</p>
                <p className="font-sans text-white/35 text-[10px]">{new Date(d.created_date).toLocaleDateString("es")}</p>
              </div>
              <p className="font-sans font-black text-purple-300 text-[14px] shrink-0">${(d.amount || 0).toFixed(2)}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function EmptyState({ text, cta, onClick }) {
  return (
    <div className="text-center py-8">
      <p className="font-sans text-white/30 text-[13px] mb-3">{text}</p>
      <button onClick={onClick} className="font-sans text-[11px] font-bold text-ndfm-gold hover:underline flex items-center gap-1 mx-auto">
        {cta} <ChevronRight size={13} />
      </button>
    </div>
  );
}