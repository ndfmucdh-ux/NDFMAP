import { useState, useEffect } from "react";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { useAuth } from "@/lib/AuthContext";
import { base44 } from "@/api/base44Client";
import { Shield, Search, User, Mail, MessageCircle, AlertCircle, Heart } from "lucide-react";

export default function AdminPastoral() {
  const { user } = useAuth();
  const [miembros, setMiembros] = useState([]);
  const [peticiones, setPeticiones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState("miembros");

  useEffect(() => {
    if (user?.role === 'admin') {
      Promise.all([
        base44.entities.User.list(),
        base44.entities.PeticionOracion.list('-created_date', 30)
      ]).then(([users, petitions]) => {
        setMiembros(users);
        setPeticiones(petitions);
        setLoading(false);
      }).catch(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [user]);

  if (!user || user.role !== 'admin') {
    return (
      <div className="bg-ndfm-dark min-h-screen">
        <Nav />
        <div className="py-48 px-6 text-center max-w-[600px] mx-auto">
            <Shield size={56} className="text-red-500/50 mx-auto mb-6" />
            <h2 className="font-serif font-black text-white text-[28px] mb-4">Acceso Denegado</h2>
            <p className="font-serif text-white/60 text-[16px] mb-8">Página exclusiva para el equipo pastoral y administradores.</p>
            <BackButton />
        </div>
        <Footer />
      </div>
    );
  }

  const filteredMiembros = miembros.filter(m => m.full_name?.toLowerCase().includes(search.toLowerCase()) || m.email?.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />
      <div className="relative bg-ndfm-deeper py-28 pt-36 px-6 text-center">
        <div className="max-w-[680px] mx-auto">
          <BackButton />
          <div className="mt-8">
            <span className="inline-block bg-ndfm-gold text-ndfm-dark font-sans text-[10px] font-bold tracking-[3px] uppercase px-4 py-2 rounded-full mb-5">EQUIPO PASTORAL</span>
            <h1 className="font-serif font-black text-white mb-4" style={{ fontSize: "clamp(32px,5vw,52px)" }}>Seguimiento Pastoral</h1>
            <div className="w-8 h-0.5 bg-ndfm-gold mx-auto mb-5" />
            <p className="font-serif text-white/65 text-[17px] leading-relaxed">Directorio completo de miembros y peticiones recientes para acompañamiento espiritual.</p>
          </div>
        </div>
      </div>

      <div className="py-12 px-6 lg:px-20 max-w-[1200px] mx-auto min-h-[400px]">
        {loading ? (
          <div className="flex justify-center items-center h-40">
            <div className="w-8 h-8 border-4 border-white/20 border-t-ndfm-gold rounded-full animate-spin"></div>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-4 mb-8 border-b border-white/10 pb-4">
              <button onClick={() => setTab("miembros")} className={`font-sans text-[14px] font-bold px-6 py-2 rounded-full transition-all ${tab === "miembros" ? "bg-ndfm-gold text-ndfm-dark" : "text-white/50 hover:bg-white/5"}`}>Miembros</button>
              <button onClick={() => setTab("peticiones")} className={`font-sans text-[14px] font-bold px-6 py-2 rounded-full transition-all ${tab === "peticiones" ? "bg-ndfm-gold text-ndfm-dark" : "text-white/50 hover:bg-white/5"}`}>Últimas Peticiones</button>
            </div>

            {tab === "miembros" && (
              <div>
                <div className="mb-6 relative max-w-[500px]">
                  <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
                  <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar miembro..." className="w-full bg-ndfm-surface border border-white/10 rounded-xl py-3 pl-12 pr-4 text-white font-sans text-[13px] focus:border-ndfm-gold focus:outline-none" />
                </div>

                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredMiembros.map(m => (
                    <div key={m.id} className="bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-2xl p-5 flex items-start gap-4 hover:border-ndfm-gold/30 transition-colors">
                      <div className="w-12 h-12 rounded-full bg-ndfm-gold/10 flex items-center justify-center flex-shrink-0">
                        {m.avatar_url ? <img src={m.avatar_url} className="w-full h-full rounded-full object-cover" /> : <User size={20} className="text-ndfm-gold" />}
                      </div>
                      <div className="flex-1 overflow-hidden">
                        <h3 className="font-serif font-bold text-white text-[16px] truncate">{m.full_name || 'Sin nombre'}</h3>
                        <p className="font-sans text-[12px] text-white/50 flex items-center gap-1 mt-1 truncate"><Mail size={12}/> {m.email}</p>
                        <div className="flex items-center gap-2 mt-3">
                          <span className="font-sans text-[10px] font-bold uppercase bg-white/5 px-2 py-0.5 rounded text-ndfm-gold">{m.role || 'Miembro'}</span>
                          <span className="font-sans text-[10px] font-bold uppercase bg-white/5 px-2 py-0.5 rounded text-white/60">Pts: {m.points || 0}</span>
                        </div>
                      </div>
                      <a href={`mailto:${m.email}`} className="p-2 bg-ndfm-gold/10 text-ndfm-gold rounded-full hover:bg-ndfm-gold hover:text-ndfm-dark transition-colors"><MessageCircle size={14}/></a>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === "peticiones" && (
              <div className="grid md:grid-cols-2 gap-4">
                {peticiones.map(p => (
                  <div key={p.id} className="bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-2xl p-5">
                    <div className="flex items-center justify-between mb-3">
                      <span className="font-sans text-[10px] font-bold text-ndfm-dark bg-ndfm-gold px-3 py-1 rounded-full uppercase">{p.categoria}</span>
                      <span className="font-sans text-[11px] text-white/40">{new Date(p.created_date).toLocaleDateString()}</span>
                    </div>
                    <h3 className="font-serif font-bold text-white text-[16px] mb-2">{p.anonimo ? "Anónimo" : p.nombre || "Anónimo"}</h3>
                    <p className="font-serif text-white/70 text-[14px] leading-relaxed mb-4">{p.texto}</p>
                    <div className="flex items-center gap-2 font-sans text-[12px] text-white/40 border-t border-white/10 pt-4">
                      <Heart size={14} className="text-ndfm-gold"/> Orando: {p.praying_count || 0}
                    </div>
                  </div>
                ))}
                {peticiones.length === 0 && <p className="text-white/50 font-serif">No hay peticiones recientes.</p>}
              </div>
            )}
          </>
        )}
      </div>
      <Footer />
    </div>
  );
}