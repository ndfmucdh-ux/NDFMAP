import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { useState, useEffect } from "react";
import { Newspaper, ChevronRight, Edit, Trash2, Plus, X } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { base44 } from "@/api/base44Client";

const STATIC_NEWS = [
  { id: "n1", title: "Nueva Serie: 'El Rey y su Reino'", category: "Mensajes", excerpt: "Acompáñanos este domingo mientras iniciamos una nueva serie explorando los principios del Reino.", date: "15 Abr 2026", image_url: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=700&q=80" },
  { id: "n2", title: "Campaña de Recolección de Alimentos", category: "Comunidad", excerpt: "Estaremos recolectando alimentos no perecederos durante todo el mes para bendecir a familias locales.", date: "12 Abr 2026", image_url: "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=700&q=80" },
  { id: "n3", title: "Inscripciones Abiertas para Casas de Vida", category: "Ministerios", excerpt: "Encuentra tu comunidad. Ya están abiertas las inscripciones para el nuevo ciclo de Casas de Vida.", date: "05 Abr 2026", image_url: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=700&q=80" }
];

export default function Noticias() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [noticias, setNoticias] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ title: "", category: "", excerpt: "", content: "", date: "", image_url: "" });
  const [saving, setSaving] = useState(false);

  const loadData = () => {
    base44.entities.Noticia.list("-created_date", 50).then(data => {
      if (data.length > 0) setNoticias(data);
      else setNoticias(STATIC_NEWS);
    }).catch(() => setNoticias(STATIC_NEWS));
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSave = async () => {
    if (!formData.title) return;
    setSaving(true);
    try {
      if (formData.id) await base44.entities.Noticia.update(formData.id, formData);
      else await base44.entities.Noticia.create(formData);
      setShowForm(false);
      setFormData({ id: undefined, title: "", category: "", excerpt: "", content: "", date: "", image_url: "" });
      loadData();
    } catch(e) {}
    setSaving(false);
  };

  const handleEdit = (e, n) => {
    e.stopPropagation();
    setFormData({ ...n });
    setShowForm(true);
  };

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    if (!confirm("¿Eliminar esta noticia?")) return;
    await base44.entities.Noticia.delete(id);
    loadData();
  };

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />
      <div className="relative bg-ndfm-deeper py-28 pt-36 px-6 text-center overflow-hidden">
        <div className="absolute inset-0">
          <img src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1600&q=80" alt="" className="w-full h-full object-cover opacity-30 mix-blend-luminosity" />
          <div className="absolute inset-0 bg-gradient-to-b from-[rgba(15,13,11,0.85)] to-ndfm-dark" />
        </div>
        <div className="relative z-10 max-w-[680px] mx-auto">
          <BackButton />
          <div className="mt-8 transition-all duration-700 opacity-100 translate-y-0">
            <span className="inline-flex items-center gap-2 bg-ndfm-gold/20 border border-ndfm-gold/30 text-ndfm-gold font-sans text-[10px] font-bold tracking-[3px] uppercase px-5 py-2 rounded-full mb-5 shadow-lg backdrop-blur">
              ACTUALIDAD
            </span>
            <h1 className="font-serif font-black text-white mb-4" style={{ fontSize: "clamp(40px,7vw,72px)", lineHeight: 1 }}>Noticias y Anuncios</h1>
            <div className="w-12 h-1 bg-ndfm-gold mx-auto mb-6 rounded-full" />
            <p className="font-serif text-white/70 text-[18px] md:text-[20px] leading-relaxed">Mantente informado sobre lo último que está sucediendo en nuestra comunidad y en la obra de Dios.</p>
          </div>
        </div>
      </div>

      <div className="py-16 px-6 lg:px-20 max-w-[1200px] mx-auto">
        {noticias.length === 0 ? (
          <div className="text-center py-20">
            <Newspaper size={48} className="text-white/20 mx-auto mb-4" />
            <p className="font-serif text-white/40 text-[18px]">No hay noticias disponibles en este momento.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {noticias.map((n, i) => (
              <div key={n.id || i} className="relative bg-ndfm-surface border border-[rgba(209,171,92,0.12)] rounded-2xl overflow-hidden group hover:border-[rgba(209,171,92,0.4)] transition-all duration-300 cursor-pointer">
                {isAdmin && n.id && !n.id.startsWith("n") && (
                  <div className="absolute top-3 right-3 z-10 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={(e) => handleEdit(e, n)} className="p-2 bg-white/80 rounded-full text-black hover:bg-white"><Edit size={12}/></button>
                    <button onClick={(e) => handleDelete(e, n.id)} className="p-2 bg-red-500/80 rounded-full text-white hover:bg-red-500"><Trash2 size={12}/></button>
                  </div>
                )}
                <div className="relative h-[220px] overflow-hidden">
                  <img src={n.image_url || "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=700&q=80"} alt={n.title} className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[rgba(23,20,17,0.8)] to-transparent" />
                  {n.category && (
                    <span className="absolute top-4 left-4 bg-ndfm-gold text-ndfm-dark font-sans text-[9px] font-bold tracking-wider px-3 py-1 rounded-full">
                      {n.category}
                    </span>
                  )}
                </div>
                <div className="p-6">
                  <span className="font-sans text-[11px] text-ndfm-gold/80 mb-2 block">{n.date}</span>
                  <h3 className="font-serif font-bold text-white text-[18px] mb-3 leading-tight">{n.title}</h3>
                  <p className="font-serif text-white/55 text-[14px] leading-relaxed mb-5 line-clamp-3">
                    {n.excerpt || n.content}
                  </p>
                  <button className="flex items-center gap-1 font-sans text-[12px] font-semibold text-ndfm-gold hover:text-ndfm-gold-light transition-colors">
                    Leer más <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      {showForm && (
        <div className="fixed inset-0 z-[100] bg-[rgba(0,0,0,0.85)] flex items-center justify-center p-6 backdrop-blur-sm" onClick={() => setShowForm(false)}>
          <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.3)] rounded-3xl p-8 max-w-[500px] w-full shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-serif font-bold text-white text-[20px]">{formData.id ? "Editar Noticia" : "Nueva Noticia"}</h3>
              <button onClick={() => setShowForm(false)} className="p-2 rounded-full hover:bg-white/10 text-white/40"><X size={18} /></button>
            </div>
            <div className="space-y-4">
              <input value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} placeholder="Título *" className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] outline-none" />
              <input value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })} placeholder="Categoría (Ej: Eventos)" className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] outline-none" />
              <input value={formData.date} onChange={e => setFormData({ ...formData, date: e.target.value })} placeholder="Fecha visible (Ej: 15 Abr 2026)" className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] outline-none" />
              <textarea value={formData.excerpt} onChange={e => setFormData({ ...formData, excerpt: e.target.value })} placeholder="Resumen / Contenido" rows={3} className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] outline-none resize-none" />
              <input value={formData.image_url} onChange={e => setFormData({ ...formData, image_url: e.target.value })} placeholder="URL de la Imagen" className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] outline-none" />
              
              <button onClick={handleSave} disabled={saving || !formData.title} className="w-full py-3.5 mt-4 rounded-xl bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] hover:bg-ndfm-gold-light disabled:opacity-40 transition-all">
                Guardar Noticia
              </button>
            </div>
          </div>
        </div>
      )}
      <Footer />
    </div>
  );
}