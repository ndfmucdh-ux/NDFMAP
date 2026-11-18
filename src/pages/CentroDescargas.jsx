import React, { useState, useEffect } from "react";
import NativeSelect from "@/components/ui/NativeSelect";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { Download, FileText, Upload, X, Search, BookOpen, Music } from "lucide-react";
import EditableHeader from "../components/EditableHeader";
import MobileHeader from "../components/MobileHeader";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import MinistryDailyQuest from "../components/ministry/MinistryDailyQuest";

export default function CentroDescargas() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [resources, setResources] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("Todos");
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  
  const [formData, setFormData] = useState({ title: "", description: "", category: "General" });
  const [file, setFile] = useState(null);

  const loadData = () => {
    base44.entities.RecursoDescargable.list("-created_date", 100)
      .then(setResources).finally(() => setLoading(false));
  };

  useEffect(() => { loadData(); }, []);

  const handleUpload = async () => {
    if (!file || !formData.title) return;
    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      await base44.entities.RecursoDescargable.create({
        ...formData,
        file_url,
        file_type: file.type || "Archivo",
        file_size: (file.size / 1024 / 1024).toFixed(2) + " MB",
        uploader: user.email
      });
      setShowForm(false);
      setFormData({ title: "", description: "", category: "General" });
      setFile(null);
      loadData();
    } catch(e) {
      alert("Error subiendo el archivo.");
    }
    setUploading(false);
  };

  const filtered = resources.filter(r => 
    (category === "Todos" || r.category === category) &&
    (r.title.toLowerCase().includes(search.toLowerCase()) || r.description?.toLowerCase().includes(search.toLowerCase()))
  );

  const categories = ["Todos", "Estudio", "Discipulado", "Adoración", "Devocional", "Infantil", "Servicio", "General"];

  const getIcon = (cat) => {
    if(cat === "Adoración") return <Music size={18} className="text-calm-sage" />;
    if(cat === "Estudio" || cat === "Devocional") return <BookOpen size={18} className="text-calm-sage" />;
    return <FileText size={18} className="text-calm-sage" />;
  };

  return (
    <div className="bg-calm-bg text-calm-ink min-h-screen">
      <Nav />
      <MobileHeader title="Descargas" />
      <div className="relative bg-ndfm-deeper py-28 pt-36 px-6 text-center overflow-hidden">
        <div className="relative z-10 max-w-[680px] mx-auto hidden lg:block mb-4">
          <BackButton />
        </div>
        <EditableHeader 
          pageId="centro-descargas"
          icon={FileText}
          defaultTag="RECURSOS"
          defaultTitle="Centro de Descargas"
          defaultSubtitle="Materiales, guías y recursos para tu crecimiento espiritual y el de tu familia."
          defaultImage="https://images.unsplash.com/photo-1609220136736-443140cffec6?w=1600&q=80"
        />
        <div className="relative z-10 max-w-[680px] mx-auto mt-6">
            {isAdmin && (
              <button onClick={() => setShowForm(true)} className="inline-flex items-center justify-center gap-2 bg-calm-sage text-calm-paper font-sans font-bold text-[13px] px-6 py-2.5 rounded-full shadow-gold hover:bg-calm-ink transition-all">
                <Upload size={14} /> Subir Recurso
              </button>
            )}
        </div>
      </div>
      
      <div className="pt-8 px-6 lg:px-20 max-w-[1000px] mx-auto">
        <MinistryDailyQuest
          ministryId="descargas"
          questTitle="Recurso del Día"
          questDescription="Descarga un material y compártelo con tu grupo pequeño"
          xpReward={15}
        />
      </div>
      <div className="py-12 px-6 lg:px-20 max-w-[1000px] mx-auto">
        <div className="flex flex-col gap-4 mb-8">
          <div className="relative w-full">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-calm-muted" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar recursos..." className="w-full pl-10 pr-4 py-3 bg-calm-paper border border-calm-line rounded-xl text-calm-ink font-sans text-[13px] focus:outline-none focus:border-calm-sage" />
          </div>
          <div className="flex gap-2 overflow-x-auto pb-2 custom-scrollbar -mx-1 px-1">
            {categories.map(c => (
              <button key={c} onClick={() => setCategory(c)} className={`shrink-0 whitespace-nowrap px-4 py-2 rounded-full font-sans text-[12px] border transition-colors ${category === c ? 'bg-calm-sage text-calm-paper border-calm-sage font-bold' : 'text-calm-muted border-calm-line hover:border-calm-sage'}`}>
                {c}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="text-center py-20"><div className="w-8 h-8 border-4 border-calm-sage border-t-transparent rounded-full animate-spin mx-auto" /></div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 bg-calm-paper border border-calm-line rounded-3xl">
            <FileText size={40} className="text-calm-muted mx-auto mb-4" />
            <p className="font-serif text-calm-muted text-[18px]">No se encontraron recursos.</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {filtered.map(r => (
              <div key={r.id} className="bg-calm-paper border border-calm-line rounded-2xl p-5 flex items-start gap-4 group hover:border-calm-sage transition-all duration-300">
                <div className="w-12 h-12 rounded-xl bg-calm-sage/10 flex items-center justify-center flex-shrink-0">
                  {getIcon(r.category)}
                </div>
                <div className="flex-1 overflow-hidden">
                  <h3 className="font-serif font-bold text-calm-ink text-[15px] mb-1 leading-tight truncate">{r.title}</h3>
                  <p className="font-sans text-[11px] text-calm-muted mb-3 truncate">{r.file_type} · {r.file_size} · <span className="text-calm-sage/60">{r.category}</span></p>
                  <a href={r.file_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 font-sans text-[12px] font-semibold text-calm-sage hover:text-calm-ink transition-colors">
                    <Download size={13} /> Descargar Archivo
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showForm && (
        <div className="fixed inset-0 z-[100] bg-black/70 flex items-center justify-center p-6 backdrop-blur-sm" onClick={() => setShowForm(false)}>
          <div className="bg-calm-paper border border-calm-line rounded-3xl p-8 max-w-[500px] w-full shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-serif font-bold text-calm-ink text-[20px]">Subir Recurso</h3>
              <button onClick={() => setShowForm(false)} className="p-2 rounded-full hover:bg-calm-sand text-calm-muted"><X size={18}/></button>
            </div>
            <div className="space-y-4">
              <input value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} placeholder="Título del documento *" className="w-full px-4 py-3 font-serif text-[14px] bg-calm-sand/60 border border-calm-line rounded-xl focus:border-calm-sage text-calm-ink" />
              <NativeSelect value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} className="w-full px-4 py-3 font-sans text-[13px] bg-calm-paper border border-calm-line rounded-xl focus:border-calm-sage text-calm-ink">
                {categories.filter(c => c !== "Todos").map(c => <option key={c} value={c}>{c}</option>)}
              </NativeSelect>
              <textarea value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} placeholder="Descripción breve" rows={3} className="w-full px-4 py-3 font-serif text-[14px] bg-calm-sand/60 border border-calm-line rounded-xl focus:border-calm-sage text-calm-ink resize-none" />
              
              <div className="pt-2">
                <input type="file" onChange={e => setFile(e.target.files[0])} className="w-full text-[13px] text-calm-muted file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-[12px] file:font-sans file:font-bold file:bg-calm-sage/20 file:text-calm-sage hover:file:bg-calm-sage/30 cursor-pointer" />
              </div>

              <button onClick={handleUpload} disabled={uploading || !formData.title || !file} className="w-full py-3 mt-4 rounded-full bg-calm-sage text-calm-paper font-sans font-bold text-[13px] shadow-gold hover:bg-calm-ink disabled:opacity-40 flex items-center justify-center gap-2">
                {uploading ? <div className="w-4 h-4 border-2 border-calm-paper border-t-transparent rounded-full animate-spin"/> : "Publicar Recurso"}
              </button>
            </div>
          </div>
        </div>
      )}
      <Footer />
    </div>
  );
}