import { useNavigate } from "react-router-dom";
import NativeSelect from "@/components/ui/NativeSelect";
import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { Calendar, Play, BookOpen, Heart, Download, MessageCircle, Users, Edit3, ClipboardCheck, Gift, Edit, Trash2, Plus, X, Link as LinkIcon, Star } from "lucide-react";
import { toast } from "sonner";

// Map allowed icons explicitly
const ICON_MAP = {
  Gift, MessageCircle, Users, Calendar, ClipboardCheck, Play, BookOpen, Heart, Download, Edit3, Link: LinkIcon, Star
};

export default function QuickAccessSection() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  
  const [items, setItems] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ label: "", href: "", icon: "Star" });

  const loadData = async () => {
    try {
      const data = await base44.entities.AccesoRapido.list("order", 50);
      if (data.length > 0) setItems(data);
      else {
        setItems([
          { icon: "Gift", label: "Siembras", href: "/donaciones" },
          { icon: "MessageCircle", label: "Mensajes", href: "/mensajes-hub" },
          { icon: "Users", label: "Ministerios", href: "/ministerios-hub" },
          { icon: "Calendar", label: "Eventos", href: "/calendario" },
          { icon: "ClipboardCheck", label: "Check-in", href: "/asistencia" },
          { icon: "Play", label: "En Vivo", href: "/transmision" },
          { icon: "BookOpen", label: "Biblia", href: "/biblia" },
          { icon: "BookOpen", label: "Devocionales", href: "/devocionales" },
          { icon: "Heart", label: "Oración", href: "/oracion" },
        ]);
      }
    } catch(e) {
      toast.error("No se pudieron cargar los accesos rápidos.");
    }
  };

  useEffect(() => { loadData(); }, []);

  const handleSave = async () => {
    if (!formData.label || !formData.href) return;
    try {
      if (formData.id) await base44.entities.AccesoRapido.update(formData.id, formData);
      else await base44.entities.AccesoRapido.create(formData);
      setShowForm(false);
      setFormData({ id: undefined, label: "", href: "", icon: "Star" });
      loadData();
    } catch(e) {
      toast.error("No se pudo guardar el acceso rápido.");
    }
  };

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    if (!confirm("¿Eliminar este acceso rápido?")) return;
    try {
      await base44.entities.AccesoRapido.delete(id);
      loadData();
      toast.success("Acceso eliminado.");
    } catch (error) {
      toast.error("No se pudo eliminar el acceso.");
    }
  };

  return (
    <section className="py-4 lg:py-8 px-6 lg:px-20 bg-ndfm-deeper border-b border-[rgba(209,171,92,0.08)] relative">
      <div className="max-w-[1200px] mx-auto flex items-center">
        <div className="flex gap-3 overflow-x-auto pb-2 justify-start lg:justify-center scrollbar-hide flex-1">
          {items.map((item, idx) => {
            const Icon = ICON_MAP[item.icon] || Star;
            return (
              <div key={item.id || idx} className="relative group shrink-0">
                {isAdmin && item.id && (
                  <div className="absolute -top-2 -right-2 z-10 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={(e) => { e.stopPropagation(); setFormData(item); setShowForm(true); }} className="bg-white/80 p-1 rounded-full text-ndfm-dark hover:bg-white"><Edit size={10}/></button>
                    <button onClick={(e) => handleDelete(e, item.id)} className="bg-red-500/80 p-1 rounded-full text-white hover:bg-red-500"><Trash2 size={10}/></button>
                  </div>
                )}
                <button onClick={() => { navigate(item.href); window.scrollTo({ top: 0 }); }} className="flex flex-col items-center gap-2 px-5 py-3 rounded-xl bg-ndfm-surface border border-[rgba(209,171,92,0.1)] hover:border-[rgba(209,171,92,0.4)] hover:bg-[rgba(209,171,92,0.05)] transition-all duration-200 min-w-[72px] h-full">
                  <Icon size={18} className="text-ndfm-gold" />
                  <span className="font-sans text-[10px] font-semibold text-white/60 whitespace-nowrap">{item.label}</span>
                </button>
              </div>
            );
          })}
          {isAdmin && (
             <button onClick={() => setShowForm(true)} className="flex flex-col items-center gap-2 px-5 py-3 rounded-xl bg-ndfm-gold/10 border border-ndfm-gold/30 hover:bg-ndfm-gold/20 transition-all duration-200 min-w-[72px]">
               <Plus size={18} className="text-ndfm-gold" />
               <span className="font-sans text-[10px] font-semibold text-ndfm-gold whitespace-nowrap">Añadir</span>
             </button>
          )}
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-[100] bg-[rgba(0,0,0,0.85)] flex items-center justify-center p-6 backdrop-blur-sm" onClick={() => setShowForm(false)}>
          <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.3)] rounded-3xl p-8 max-w-[400px] w-full shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-serif font-bold text-white text-[20px]">{formData.id ? "Editar" : "Nuevo Acceso"}</h3>
              <button onClick={() => setShowForm(false)} className="p-2 rounded-full hover:bg-white/10 text-white/40"><X size={18} /></button>
            </div>
            <div className="space-y-4">
              <input value={formData.label} onChange={e => setFormData({ ...formData, label: e.target.value })} placeholder="Etiqueta *" className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none" />
              <input value={formData.href} onChange={e => setFormData({ ...formData, href: e.target.value })} placeholder="Enlace (Ej: /ministerios-hub) *" className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none" />
              
              <div>
                <label className="block font-sans text-[10px] text-white/50 mb-1">Ícono</label>
                <NativeSelect value={formData.icon} onChange={e => setFormData({ ...formData, icon: e.target.value })} className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none">
                  {Object.keys(ICON_MAP).map(k => <option key={k} value={k}>{k}</option>)}
                </NativeSelect>
              </div>

              <button onClick={handleSave} disabled={!formData.label || !formData.href} className="w-full py-3.5 mt-4 rounded-xl bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] shadow-gold hover:bg-ndfm-gold-light disabled:opacity-40 transition-all">
                Guardar
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}