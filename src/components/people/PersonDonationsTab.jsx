import { DollarSign, TrendingUp } from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";

export default function PersonDonationsTab({ donations }) {
  if (!donations || donations.length === 0) {
    return <p className="text-white/30 font-sans text-[12px] text-center py-8">Sin donaciones registradas</p>;
  }

  const total = donations.reduce((s, d) => s + (d.amount || 0), 0);
  const thisYear = donations.filter(d => d.date && new Date(d.date).getFullYear() === new Date().getFullYear());
  const yearTotal = thisYear.reduce((s, d) => s + (d.amount || 0), 0);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white/3 rounded-xl p-3">
          <p className="font-sans text-[9px] text-white/30 uppercase">Total Histórico</p>
          <p className="font-sans text-[20px] font-black text-emerald-400 flex items-center gap-1"><DollarSign size={16} />{total.toLocaleString()}</p>
        </div>
        <div className="bg-white/3 rounded-xl p-3">
          <p className="font-sans text-[9px] text-white/30 uppercase">Este Año</p>
          <p className="font-sans text-[20px] font-black text-ndfm-gold flex items-center gap-1"><TrendingUp size={16} />${yearTotal.toLocaleString()}</p>
        </div>
      </div>

      <div className="space-y-2">
        {donations.sort((a, b) => (b.date || "").localeCompare(a.date || "")).map((d, i) => (
          <div key={i} className="flex items-center justify-between bg-white/3 border border-white/5 rounded-xl px-3 py-2.5">
            <div>
              <p className="font-sans text-[12px] text-white/70 font-semibold">{d.project_name || "Ofrenda General"}</p>
              <p className="font-sans text-[10px] text-white/30">{d.date ? format(new Date(d.date), "d MMM yyyy", { locale: es }) : "—"}</p>
            </div>
            <span className="font-sans text-[14px] font-bold text-emerald-400">${d.amount}</span>
          </div>
        ))}
      </div>
    </div>
  );
}