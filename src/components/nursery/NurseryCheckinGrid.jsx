import { useState } from "react";
import { Baby, Clock, LogIn, LogOut, AlertTriangle, CheckCircle2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { format } from "date-fns";
import PrivateImage from "@/components/shared/PrivateImage";

export default function NurseryCheckinGrid({ children, onRefresh, user }) {
  const [processing, setProcessing] = useState(null);
  const today = format(new Date(), "yyyy-MM-dd");

  const checkedIn = children.filter(c => c.status === "checked_in" && c.checkin_date === today);
  const registered = children.filter(c => c.status !== "checked_in" || c.checkin_date !== today);

  const handleCheckin = async (child) => {
    setProcessing(child.id);
    const code = Math.random().toString(36).substring(2, 8).toUpperCase();
    const now = format(new Date(), "HH:mm");
    await base44.entities.NurseryChild.update(child.id, {
      status: "checked_in", checkin_time: now, checkin_date: today, security_code: code
    });
    await base44.entities.NurseryLog.create({
      child_id: child.id, child_name: child.child_name, action: "checkin",
      notes: `Código: ${code}`, logged_by: user?.email || "sistema", timestamp: new Date().toISOString()
    });
    setProcessing(null);
    onRefresh();
  };

  const handleCheckout = async (child) => {
    setProcessing(child.id);
    await base44.entities.NurseryChild.update(child.id, {
      status: "checked_out", checkout_time: format(new Date(), "HH:mm")
    });
    await base44.entities.NurseryLog.create({
      child_id: child.id, child_name: child.child_name, action: "checkout",
      logged_by: user?.email || "sistema", timestamp: new Date().toISOString()
    });
    setProcessing(null);
    onRefresh();
  };

  return (
    <div className="space-y-8">
      {/* Live count */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-serif font-bold text-white text-[22px]">
            Niños hoy: <span className="text-emerald-400">{checkedIn.length}</span>
          </h2>
          <p className="font-sans text-[12px] text-white/40">{format(new Date(), "EEEE, d MMMM yyyy")}</p>
        </div>
        <span className="flex items-center gap-2 bg-emerald-500/15 text-emerald-400 font-sans text-[11px] font-bold px-4 py-2 rounded-full border border-emerald-500/20">
          <CheckCircle2 size={14} /> Todo seguro
        </span>
      </div>

      {/* Checked-in children */}
      {checkedIn.length > 0 && (
        <div>
          <h3 className="font-sans text-[10px] font-bold text-emerald-400 uppercase tracking-[3px] mb-4">EN LA GUARDERÍA</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {checkedIn.map(child => (
              <div key={child.id} className="bg-emerald-500/8 border border-emerald-500/20 rounded-2xl p-4 text-center relative group hover:border-emerald-500/40 transition-all">
                <div className="absolute top-2 right-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block animate-pulse" />
                </div>
                <div className="w-12 h-12 rounded-full bg-emerald-500/15 flex items-center justify-center mx-auto mb-2 border border-emerald-500/20">
                  {child.photo_url ? <PrivateImage src={child.photo_url} className="w-full h-full rounded-full object-cover" /> : <Baby size={20} className="text-emerald-400" />}
                </div>
                <p className="font-sans font-bold text-white text-[13px]">{child.child_name}</p>
                <p className="font-sans text-[10px] text-emerald-400 flex items-center justify-center gap-1 mt-1">
                  <Clock size={10} /> {child.checkin_time}
                </p>
                <p className="font-sans text-[9px] text-white/30 mt-0.5">Código: {child.security_code}</p>
                {child.allergies && (
                  <span className="inline-flex items-center gap-1 mt-2 font-sans text-[9px] text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-full">
                    <AlertTriangle size={8} /> {child.allergies}
                  </span>
                )}
                <button onClick={() => handleCheckout(child)} disabled={processing === child.id}
                  className="w-full mt-3 bg-white/5 hover:bg-red-500/15 text-white/50 hover:text-red-400 font-sans text-[10px] font-bold py-2 rounded-xl transition-all flex items-center justify-center gap-1 border border-white/5">
                  {processing === child.id ? <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><LogOut size={10} /> Check-out</>}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Available for check-in */}
      {registered.length > 0 && (
        <div>
          <h3 className="font-sans text-[10px] font-bold text-white/30 uppercase tracking-[3px] mb-4">REGISTRADOS</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {registered.map(child => (
              <div key={child.id} className="bg-ndfm-surface border border-white/8 rounded-2xl p-4 text-center group hover:border-ndfm-gold/30 transition-all">
                <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-2 border border-white/10">
                  {child.photo_url ? <PrivateImage src={child.photo_url} className="w-full h-full rounded-full object-cover" /> : <Baby size={20} className="text-white/30" />}
                </div>
                <p className="font-sans font-bold text-white/70 text-[13px]">{child.child_name}</p>
                <p className="font-sans text-[10px] text-white/30">{child.parent_name}</p>
                <button onClick={() => handleCheckin(child)} disabled={processing === child.id}
                  className="w-full mt-3 bg-ndfm-gold/10 hover:bg-ndfm-gold text-ndfm-gold hover:text-ndfm-dark font-sans text-[10px] font-bold py-2 rounded-xl transition-all flex items-center justify-center gap-1 border border-ndfm-gold/20">
                  {processing === child.id ? <div className="w-3 h-3 border-2 border-ndfm-gold border-t-transparent rounded-full animate-spin" /> : <><LogIn size={10} /> Check-in</>}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {checkedIn.length === 0 && registered.length === 0 && (
        <div className="text-center py-16 bg-ndfm-surface border border-white/5 rounded-3xl">
          <Baby size={40} className="text-white/15 mx-auto mb-3" />
          <p className="font-sans text-[14px] text-white/30">No hay niños registrados aún</p>
        </div>
      )}
    </div>
  );
}