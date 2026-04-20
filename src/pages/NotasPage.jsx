import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { useState } from "react";
import { Plus, Trash2, Save, Calendar as CalendarIcon, Edit3, QrCode, BookOpen, Tag, Search, FolderOpen } from "lucide-react";
import EditableHeader from "../components/EditableHeader";
import MobileHeader from "../components/MobileHeader";
import ReactQuill from "react-quill";
import MinistryDailyQuest from "../components/ministry/MinistryDailyQuest";
import "react-quill/dist/quill.snow.css";

const NOTE_CATEGORIES = ["Todas", "Sermón", "Devocional", "Estudio Bíblico", "Reflexión Personal", "Profecía", "Oración"];

export default function NotasPage() {
  const [notas, setNotas] = useState(() => {
    try { return JSON.parse(localStorage.getItem("ndfm_notas") || "[]"); } catch { return []; }
  });
  const [activa, setActiva] = useState(null);
  const [texto, setTexto] = useState("");
  const [titulo, setTitulo] = useState("");
  const [categoria, setCategoria] = useState("Reflexión Personal");
  const [versiculo, setVersiculo] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCat, setFilterCat] = useState("Todas");
  const [qrData, setQrData] = useState(null);

  const modules = {
    toolbar: [
      [{ 'header': [1, 2, 3, false] }],
      ['bold', 'italic', 'underline', 'strike', 'blockquote'],
      [{ 'list': 'ordered'}, { 'list': 'bullet' }],
      ['link', 'image'],
      ['clean']
    ],
  };

  const formats = [
    'header',
    'bold', 'italic', 'underline', 'strike', 'blockquote',
    'list', 'bullet',
    'link', 'image'
  ];

  const guardar = () => {
    if (!titulo && (!texto || texto === '<p><br></p>')) return;
    const nuevas = activa !== null
      ? notas.map((n, i) => i === activa ? { ...n, titulo, texto, categoria, versiculo, fecha: new Date().toLocaleDateString("es") } : n)
      : [{ titulo: titulo || "Sin título", texto, categoria, versiculo, fecha: new Date().toLocaleDateString("es") }, ...notas];
    setNotas(nuevas);
    localStorage.setItem("ndfm_notas", JSON.stringify(nuevas));
    setActiva(null); setTexto(""); setTitulo(""); setCategoria("Reflexión Personal"); setVersiculo("");
  };

  const eliminar = (i) => {
    const nuevas = notas.filter((_, idx) => idx !== i);
    setNotas(nuevas);
    localStorage.setItem("ndfm_notas", JSON.stringify(nuevas));
    if (activa === i) { setActiva(null); setTexto(""); setTitulo(""); }
  };

  const abrir = (n, i) => { setActiva(i); setTitulo(n.titulo); setTexto(n.texto); setCategoria(n.categoria || "Reflexión Personal"); setVersiculo(n.versiculo || ""); };

  const filteredNotas = notas.filter(n => {
    const matchCat = filterCat === "Todas" || (n.categoria || "Reflexión Personal") === filterCat;
    const matchSearch = !searchTerm || n.titulo?.toLowerCase().includes(searchTerm.toLowerCase()) || n.texto?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />
      <MobileHeader title="Notas" />
      <div className="relative bg-ndfm-deeper py-28 pt-36 px-6 text-center overflow-hidden">
        <div className="relative z-10 max-w-[680px] mx-auto hidden lg:block mb-4">
          <BackButton />
        </div>
        <EditableHeader 
          pageId="notas-estudio"
          icon={BookOpen}
          defaultTag="STUDIO"
          defaultTitle="Notas de Estudio"
          defaultSubtitle="Captura revelaciones, mensajes y apuntes personales en un solo lugar seguro."
          defaultImage="https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=1600&q=80"
        />
      </div>

      <div className="pt-8 px-6 lg:px-20 max-w-[1200px] mx-auto">
        <MinistryDailyQuest
          ministryId="notas"
          questTitle="Captura una Revelación"
          questDescription="Escribe una nota sobre lo que el Padre te está hablando hoy"
          xpReward={20}
        />
      </div>
      <div className="py-12 px-6 lg:px-20 max-w-[1200px] mx-auto">
        <div className="grid lg:grid-cols-12 gap-8">
          
          {/* Sidebar */}
          <div className="lg:col-span-4 flex flex-col h-[600px]">
            <button onClick={() => { setActiva(null); setTitulo(""); setTexto(""); setCategoria("Reflexión Personal"); setVersiculo(""); }} className="flex items-center justify-center gap-2 w-full bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] px-5 py-4 rounded-2xl shadow-gold hover:bg-ndfm-gold-light transition-all mb-4">
              <Plus size={18} /> Escribir Nueva Nota
            </button>

            {/* Search */}
            <div className="relative mb-3">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
              <input value={searchTerm} onChange={e => setSearchTerm(e.target.value)} placeholder="Buscar notas..." className="w-full pl-9 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white font-sans text-[12px] focus:outline-none focus:border-ndfm-gold transition-colors placeholder:text-white/25" />
            </div>

            {/* Category Filter */}
            <div className="flex gap-1.5 flex-wrap mb-4">
              {NOTE_CATEGORIES.map(cat => (
                <button key={cat} onClick={() => setFilterCat(cat)} className={`font-sans text-[9px] font-bold px-2.5 py-1 rounded-full border transition-all ${filterCat === cat ? 'bg-ndfm-gold text-ndfm-dark border-ndfm-gold' : 'text-white/40 border-white/10 hover:border-white/30'}`}>
                  {cat}
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto space-y-3 pr-2 scrollbar-hide">
              {notas.length === 0 && (
                <div className="text-center py-12 border border-white/5 border-dashed rounded-2xl">
                  <Edit3 size={32} className="text-white/20 mx-auto mb-3" />
                  <p className="font-serif text-white/40 text-[14px]">Tu libreta está vacía.</p>
                </div>
              )}
              {filteredNotas.length === 0 && notas.length > 0 && (
                <div className="text-center py-8">
                  <Search size={24} className="text-white/20 mx-auto mb-2" />
                  <p className="font-sans text-[12px] text-white/40">No hay notas que coincidan.</p>
                </div>
              )}
              {filteredNotas.map((n, i) => {
                const realIndex = notas.indexOf(n);
                return (
                <div key={realIndex} onClick={() => abrir(n, realIndex)} className={`group relative flex flex-col p-5 rounded-2xl border cursor-pointer transition-all duration-300 ${activa === realIndex ? "bg-[rgba(209,171,92,0.08)] border-[rgba(209,171,92,0.4)]" : "bg-ndfm-surface border-white/5 hover:border-white/20"}`}>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="font-sans text-[8px] font-bold text-ndfm-gold uppercase tracking-wider bg-ndfm-gold/10 px-2 py-0.5 rounded-full">{n.categoria || "Reflexión"}</span>
                    {n.versiculo && <span className="font-sans text-[8px] text-white/30 truncate">📖 {n.versiculo}</span>}
                  </div>
                  <h3 className={`font-serif font-bold text-[16px] mb-2 pr-6 truncate ${activa === realIndex ? "text-ndfm-gold" : "text-white"}`}>{n.titulo}</h3>
                  <div dangerouslySetInnerHTML={{ __html: n.texto }} className="font-sans text-[12px] text-white/40 line-clamp-2 mb-3 max-h-10 overflow-hidden" />
                  <div className="flex items-center gap-1.5 font-sans text-[10px] text-white/30 font-bold tracking-wider uppercase mt-auto">
                    <CalendarIcon size={12} /> {n.fecha}
                  </div>
                  <button onClick={e => { e.stopPropagation(); eliminar(realIndex); }} className="absolute top-4 right-4 p-2 text-white/20 hover:text-red-400 bg-black/20 hover:bg-black/40 rounded-full opacity-0 group-hover:opacity-100 transition-all"><Trash2 size={14} /></button>
                </div>
              );})}
            </div>
          </div>

          {/* Editor */}
          <div className="lg:col-span-8 bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-3xl p-6 lg:p-10 flex flex-col h-[600px] shadow-[0_20px_60px_-15px_rgba(209,171,92,0.1)] relative">
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-white/5">
              <input value={titulo} onChange={e => setTitulo(e.target.value)} placeholder="Título de tu revelación..." className="flex-1 font-serif font-black text-white text-[24px] lg:text-[36px] leading-tight bg-transparent border-0 focus:outline-none placeholder:text-white/10" />
              {activa !== null && (
                <button onClick={() => {
                  const url = `${window.location.origin}/notas?compartir=${encodeURIComponent(titulo)}`;
                  setQrData({ url, title: titulo });
                }} className="p-3 bg-ndfm-gold/10 text-ndfm-gold hover:bg-ndfm-gold hover:text-ndfm-dark rounded-full transition-all border border-ndfm-gold/30" title="Compartir QR">
                  <QrCode size={20} />
                </button>
              )}
            </div>
            {/* Category + verse row */}
            <div className="flex flex-wrap items-center gap-3 py-3 border-b border-white/5">
              <div className="flex items-center gap-2">
                <Tag size={12} className="text-white/30" />
                <select value={categoria} onChange={e => setCategoria(e.target.value)} className="bg-transparent border border-white/10 text-white font-sans text-[11px] px-3 py-1.5 rounded-lg focus:outline-none focus:border-ndfm-gold">
                  {NOTE_CATEGORIES.filter(c => c !== "Todas").map(c => <option key={c} value={c} className="bg-ndfm-dark">{c}</option>)}
                </select>
              </div>
              <div className="flex items-center gap-2 flex-1 min-w-[200px]">
                <BookOpen size={12} className="text-white/30 shrink-0" />
                <input value={versiculo} onChange={e => setVersiculo(e.target.value)} placeholder="Versículo (Ej: Juan 3:16)" className="flex-1 bg-transparent border border-white/10 text-white font-sans text-[11px] px-3 py-1.5 rounded-lg focus:outline-none focus:border-ndfm-gold placeholder:text-white/20" />
              </div>
            </div>
            <div className="flex-1 flex flex-col mt-6 min-h-0 bg-black/20 rounded-2xl overflow-hidden border border-white/5 relative z-10">
              <style dangerouslySetInnerHTML={{__html: `
                .ql-toolbar { background: rgba(209,171,92,0.05); border: none !important; border-bottom: 1px solid rgba(255,255,255,0.05) !important; padding: 14px 20px !important; }
                .ql-container { border: none !important; font-family: 'Playfair Display', serif !important; font-size: 17px !important; color: rgba(255,255,255,0.9); overflow-y: auto; }
                .ql-editor { padding: 30px !important; min-height: 100%; line-height: 1.8; }
                .ql-editor.ql-blank::before { color: rgba(255,255,255,0.15) !important; font-style: italic; }
                .ql-stroke { stroke: rgba(255,255,255,0.7) !important; }
                .ql-fill { fill: rgba(255,255,255,0.7) !important; }
                .ql-picker { color: rgba(255,255,255,0.7) !important; }
                .ql-picker-options { background-color: #211F1A !important; border: 1px solid rgba(255,255,255,0.1) !important; border-radius: 8px; padding: 4px 0 !important; box-shadow: 0 10px 30px rgba(0,0,0,0.5); }
                .ql-picker-item { color: rgba(255,255,255,0.8) !important; padding: 8px 16px !important; transition: all 0.2s; }
                .ql-picker-item:hover { background-color: rgba(209,171,92,0.1) !important; color: #D1AB5C !important; }
                button.ql-active .ql-stroke { stroke: #D1AB5C !important; }
                button.ql-active .ql-fill { fill: #D1AB5C !important; }
                .ql-editor h1, .ql-editor h2, .ql-editor h3 { font-family: 'Playfair Display', serif; font-weight: 900; color: #D1AB5C; margin-bottom: 16px; margin-top: 24px; letter-spacing: -0.5px; }
                .ql-editor p { margin-bottom: 14px; }
                .ql-editor blockquote { border-left: 3px solid #D1AB5C; padding-left: 20px; font-style: italic; color: rgba(255,255,255,0.6); background: rgba(209,171,92,0.05); border-radius: 0 8px 8px 0; padding: 16px 20px; margin: 16px 0; }
                .ql-editor img { border-radius: 12px; border: 1px solid rgba(255,255,255,0.1); max-width: 100%; margin: 16px 0; }
              `}} />
              <ReactQuill theme="snow" value={texto} onChange={setTexto} placeholder="Plasma aquí la Palabra del Padre y tus reflexiones..." modules={modules} formats={formats} className="h-full flex flex-col" />
            </div>
            <div className="flex justify-end pt-6 mt-auto border-t border-white/5">
              <button onClick={guardar} disabled={!titulo && (!texto || texto === '<p><br></p>')} className="flex items-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] px-10 py-3.5 rounded-full shadow-[0_4px_20px_rgba(209,171,92,0.3)] hover:bg-ndfm-gold-light transition-all disabled:opacity-30 disabled:shadow-none">
                <Save size={18} /> Guardar Nota
              </button>
            </div>
          </div>
          
        </div>
      </div>
      {qrData && (
        <div className="fixed inset-0 z-[200] bg-[rgba(0,0,0,0.85)] flex items-center justify-center p-6 backdrop-blur-sm" onClick={() => setQrData(null)}>
          <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.3)] rounded-3xl p-8 max-w-[320px] w-full text-center shadow-2xl" onClick={e => e.stopPropagation()}>
            <h3 className="font-serif font-bold text-white text-[18px] mb-2">{qrData.title}</h3>
            <p className="font-sans text-[12px] text-white/50 mb-6">Comparte el acceso a tus notas</p>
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