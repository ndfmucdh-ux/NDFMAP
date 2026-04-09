import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { BookOpen, Plus, X, Trash2, Upload, QrCode } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";

export default function Devocionales() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [devocionales, setDevocionales] = useState([]);
  const [selected, setSelected] = useState(null);
  
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ title: "", subtitulo: "", dia: "", fecha: "", versiculo: "", texto: "", reflexion: "", aplicacion: "", categoria: "General", published: true });
  const [saving, setSaving] = useState(false);
  const [qrData, setQrData] = useState(null);

  const loadData = () => {
    base44.entities.Devocional.filter(isAdmin ? {} : { published: true }, "-created_date", 50).then(data => {
      setDevocionales(data);
      if (data.length > 0) setSelected(data[0]);
    }).catch(() => {});
  };

  useEffect(() => { loadData(); }, []);

  const handleSave = async () => {
    if(!formData.title || !formData.reflexion) return;
    setSaving(true);
    try {
      await base44.entities.Devocional.create(formData);
      setShowForm(false);
      setFormData({ title: "", subtitulo: "", dia: "", fecha: "", versiculo: "", texto: "", reflexion: "", aplicacion: "", categoria: "General", published: true });
      loadData();
    } catch(e) {}
    setSaving(false);
  };

  const handleJsonUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const json = JSON.parse(event.target.result);
        const array = Array.isArray(json) ? json : [json];
        setSaving(true);
        for (const item of array) {
          await base44.entities.Devocional.create({
            title: String(item.title || item.titulo || item.nombre || ""),
            subtitulo: String(item.subtitulo || item.subtitle || ""),
            dia: String(item.dia || item.day || ""),
            fecha: String(item.fecha || item.date || ""),
            versiculo: String(item.versiculo || item.verse || ""),
            texto: String(item.texto || item.text || item.biblia || ""),
            reflexion: typeof item.reflexion === 'object' ? JSON.stringify(item.reflexion) : String(item.reflexion || item.reflection || item.description || item.contenido || ""),
            aplicacion: typeof item.aplicacion === 'object' ? JSON.stringify(item.aplicacion) : String(item.aplicacion || item.application || item.aplicacion_practica || ""),
            categoria: String(item.categoria || item.category || "General"),
            published: true,
            image_url: String(item.image_url || item.image || item.imagen || "")
          });
        }
        alert("Devocionales cargados exitosamente desde el archivo.");
        setShowForm(false);
        loadData();
      } catch (err) {
        alert("Error al leer el archivo JSON. Verifica el formato.");
        console.error(err);
      }
      setSaving(false);
      e.target.value = null;
    };
    reader.readAsText(file);
  };

  const handleDelete = async (id) => {
    if(!confirm("¿Eliminar este devocional?")) return;
    await base44.entities.Devocional.delete(id);
    setSelected(null);
    loadData();
  };

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />
      <div className="relative bg-ndfm-deeper py-28 pt-36 px-6 text-center">
        <div className="max-w-[680px] mx-auto">
          <BackButton />
          <div className="mt-8">
            <span className="inline-block bg-ndfm-gold text-ndfm-dark font-sans text-[10px] font-bold tracking-[3px] uppercase px-4 py-2 rounded-full mb-5">DEVOCIONAL</span>
            <h1 className="font-serif font-black text-white mb-4" style={{ fontSize: "clamp(32px,5vw,52px)" }}>Devocionales</h1>
            <div className="w-8 h-0.5 bg-ndfm-gold mx-auto mb-5" />
            <p className="font-serif text-white/65 text-[17px] leading-relaxed">Reflexiones diarias para acercarte al corazón del Padre.</p>
            {isAdmin && (
              <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
                <button onClick={() => setShowForm(true)} className="flex items-center justify-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] px-6 py-2.5 rounded-full shadow-gold hover:bg-ndfm-gold-light transition-all">
                  <Plus size={14} /> Añadir Devocional
                </button>
                <label className="flex items-center justify-center gap-2 bg-white/10 text-white border border-white/20 hover:border-ndfm-gold font-sans font-bold text-[13px] px-6 py-2.5 rounded-full cursor-pointer transition-all">
                  {saving ? "Cargando..." : <><Upload size={14} /> Subir JSON (Bulk)</>}
                  <input type="file" accept=".json" className="hidden" onChange={handleJsonUpload} disabled={saving} />
                </label>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="py-16 px-6 lg:px-20 max-w-[1100px] mx-auto">
        {devocionales.length === 0 ? (
          <div className="text-center py-20">
            <BookOpen size={48} className="text-white/20 mx-auto mb-4" />
            <p className="font-serif text-white/40 text-[18px]">Los devocionales estarán disponibles pronto.</p>
          </div>
        ) : (
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1 space-y-3">
              {devocionales.map(d => (
                <div key={d.id} className="relative group">
                  <button onClick={() => {
                    setSelected(d);
                    setTimeout(() => document.getElementById('devocional-detalle')?.scrollIntoView({ behavior: 'smooth' }), 150);
                  }} className={`w-full text-left p-4 rounded-xl border transition-all ${selected?.id === d.id ? "bg-ndfm-surface border-ndfm-gold" : "bg-white/5 border-white/10 hover:border-white/25 hover:bg-white/10"}`}>
                    <span className="block font-sans text-[10px] font-bold text-ndfm-gold uppercase tracking-wider mb-1">{d.fecha || d.dia || "Diario"}</span>
                    <span className="block font-serif font-bold text-white text-[15px] mb-2">{d.title || "Devocional Especial"}</span>
                    <span className="block font-sans text-[12px] text-white/50 line-clamp-2 leading-relaxed">
                      {d.reflexion || d.texto || d.subtitulo || "Haz clic para leer la reflexión completa de este devocional y conectarte con la palabra."}
                    </span>
                  </button>
                  {isAdmin && (
                    <button onClick={() => handleDelete(d.id)} className="absolute top-4 right-4 text-red-500 hover:bg-red-500/20 p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              ))}
            </div>
            {selected && (
              <div id="devocional-detalle" className="lg:col-span-2 bg-ndfm-surface border border-[rgba(209,171,92,0.2)] rounded-2xl p-8 relative scroll-mt-24">
                <span className="block font-sans text-[10px] font-bold text-ndfm-gold uppercase tracking-wider mb-2">{selected.fecha || selected.dia}</span>
                <div className="flex items-center justify-between mb-1">
                  <h2 className="font-serif font-black text-white text-[28px]">{selected.title}</h2>
                  <button onClick={() => {
                    const url = `${window.location.origin}/devocionales?id=${selected.id}`;
                    setQrData({ url, title: selected.title });
                  }} className="p-2 bg-ndfm-gold/10 text-ndfm-gold hover:bg-ndfm-gold hover:text-ndfm-dark rounded-full transition-colors">
                    <QrCode size={18} />
                  </button>
                </div>
                {selected.subtitulo && <h3 className="font-serif text-white/60 text-[17px] mb-4">{selected.subtitulo}</h3>}
                {selected.versiculo && <p className="font-sans text-[13px] font-bold text-ndfm-gold mb-1">{selected.versiculo}</p>}
                {selected.texto && <blockquote className="font-serif italic text-white/70 text-[15px] border-l-2 border-ndfm-gold pl-4 mb-6">{selected.texto}</blockquote>}
                {selected.reflexion && <p className="font-serif text-white/80 text-[15px] leading-relaxed mb-4">{selected.reflexion}</p>}
                {selected.aplicacion && (
                  <div className="bg-ndfm-gold/10 border border-ndfm-gold/30 rounded-xl p-4 mt-4">
                    <span className="block font-sans text-[10px] font-bold text-ndfm-gold uppercase tracking-wider mb-2">APLICACIÓN</span>
                    <p className="font-serif text-white/80 text-[14px] leading-relaxed">{selected.aplicacion}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {showForm && (
        <div className="fixed inset-0 z-[100] bg-[rgba(0,0,0,0.85)] flex items-center justify-center p-6" onClick={() => setShowForm(false)}>
          <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.3)] rounded-3xl p-8 max-w-[600px] w-full shadow-2xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-serif font-bold text-white text-[20px]">Añadir Devocional</h3>
              <button onClick={() => setShowForm(false)} className="p-2 rounded-full hover:bg-white/10 text-white/40"><X size={18}/></button>
            </div>
            <div className="space-y-4">
              <input value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} placeholder="Título *" className="w-full px-4 py-3 font-serif text-[14px] bg-white/5 border border-white/10 rounded-xl focus:border-ndfm-gold text-white" />
              <input value={formData.subtitulo} onChange={e => setFormData({...formData, subtitulo: e.target.value})} placeholder="Subtítulo" className="w-full px-4 py-3 font-serif text-[14px] bg-white/5 border border-white/10 rounded-xl focus:border-ndfm-gold text-white" />
              <div className="flex gap-4">
                <input value={formData.dia} onChange={e => setFormData({...formData, dia: e.target.value})} placeholder="Día (ej: Día 1)" className="w-full px-4 py-3 font-sans text-[13px] bg-white/5 border border-white/10 rounded-xl focus:border-ndfm-gold text-white" />
                <input value={formData.fecha} onChange={e => setFormData({...formData, fecha: e.target.value})} placeholder="Fecha (ej: 8 ABR)" className="w-full px-4 py-3 font-sans text-[13px] bg-white/5 border border-white/10 rounded-xl focus:border-ndfm-gold text-white" />
              </div>
              <input value={formData.versiculo} onChange={e => setFormData({...formData, versiculo: e.target.value})} placeholder="Versículo referencia (ej: Juan 3:16)" className="w-full px-4 py-3 font-sans text-[13px] bg-white/5 border border-white/10 rounded-xl focus:border-ndfm-gold text-white" />
              <textarea value={formData.texto} onChange={e => setFormData({...formData, texto: e.target.value})} placeholder="Texto bíblico completo" rows={3} className="w-full px-4 py-3 font-serif text-[14px] bg-white/5 border border-white/10 rounded-xl focus:border-ndfm-gold text-white resize-none" />
              <textarea value={formData.reflexion} onChange={e => setFormData({...formData, reflexion: e.target.value})} placeholder="Reflexión *" rows={6} className="w-full px-4 py-3 font-serif text-[14px] bg-white/5 border border-white/10 rounded-xl focus:border-ndfm-gold text-white resize-none" />
              <textarea value={formData.aplicacion} onChange={e => setFormData({...formData, aplicacion: e.target.value})} placeholder="Aplicación práctica" rows={3} className="w-full px-4 py-3 font-serif text-[14px] bg-white/5 border border-white/10 rounded-xl focus:border-ndfm-gold text-white resize-none" />
              
              <button onClick={handleSave} disabled={saving || !formData.title || !formData.reflexion} className="w-full py-3 mt-4 rounded-full bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] shadow-gold hover:bg-ndfm-gold-light disabled:opacity-40">
                {saving ? "Guardando..." : "Publicar Devocional"}
              </button>
            </div>
          </div>
        </div>
      )}

      {qrData && (
        <div className="fixed inset-0 z-[200] bg-[rgba(0,0,0,0.85)] flex items-center justify-center p-6 backdrop-blur-sm" onClick={() => setQrData(null)}>
          <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.3)] rounded-3xl p-8 max-w-[320px] w-full text-center shadow-2xl" onClick={e => e.stopPropagation()}>
            <h3 className="font-serif font-bold text-white text-[18px] mb-2">{qrData.title}</h3>
            <p className="font-sans text-[12px] text-white/50 mb-6">Escanea o comparte este código</p>
            <div className="bg-white p-4 rounded-2xl inline-block mx-auto mb-6 shadow-lg">
              <img src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(qrData.url)}`} alt="QR" className="w-[180px] h-[180px] object-contain" />
            </div>
            <div className="flex flex-col gap-3">
              <button onClick={() => { navigator.clipboard.writeText(qrData.url); alert("Enlace copiado al portapapeles"); }} className="w-full bg-ndfm-gold/10 text-ndfm-gold border border-ndfm-gold/30 hover:bg-ndfm-gold hover:text-ndfm-dark font-sans font-bold text-[13px] py-2.5 rounded-full transition-all">
                Copiar Enlace
              </button>
              <button onClick={() => setQrData(null)} className="w-full text-white/40 hover:text-white font-sans text-[12px] py-2 transition-colors">
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}