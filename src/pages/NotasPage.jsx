import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { useState, useEffect } from "react";
import { Plus, Trash2, Save } from "lucide-react";

const STORAGE_KEY = "ndfm_notas";

export default function NotasPage() {
  const [notas, setNotas] = useState(() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"); } catch { return []; }
  });
  const [selected, setSelected] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editContent, setEditContent] = useState("");

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notas));
  }, [notas]);

  const newNota = () => {
    const n = { id: Date.now(), title: "Nueva nota", content: "", date: new Date().toLocaleDateString("es-MX") };
    setNotas(prev => [n, ...prev]);
    selectNota(n);
  };

  const selectNota = (n) => { setSelected(n.id); setEditTitle(n.title); setEditContent(n.content); };

  const save = () => {
    setNotas(prev => prev.map(n => n.id === selected ? { ...n, title: editTitle, content: editContent } : n));
  };

  const deleteNota = (id) => {
    setNotas(prev => prev.filter(n => n.id !== id));
    if (selected === id) { setSelected(null); setEditTitle(""); setEditContent(""); }
  };

  const currentNota = notas.find(n => n.id === selected);

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />
      <section className="relative py-20 pt-32 px-6 lg:px-20">
        <div className="max-w-[1200px] mx-auto">
          <BackButton />
          <div className="flex items-center justify-between mt-6 mb-8">
            <div>
              <span className="block font-sans text-[10px] font-bold tracking-[3px] text-ndfm-gold uppercase mb-1">MIS APUNTES</span>
              <h1 className="font-serif font-bold text-white" style={{ fontSize: "clamp(28px,4vw,44px)" }}>Notas de Fe</h1>
            </div>
            <button onClick={newNota} className="flex items-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] px-5 py-2.5 rounded-full shadow-gold hover:bg-ndfm-gold-light transition-all">
              <Plus size={15} /> Nueva Nota
            </button>
          </div>

          <div className="grid lg:grid-cols-[300px_1fr] gap-6 min-h-[500px]">
            {/* List */}
            <div className="space-y-2">
              {notas.length === 0 && (
                <div className="text-center py-12 border border-dashed border-white/10 rounded-2xl">
                  <p className="font-serif text-white/35 text-[15px]">No tienes notas aún.</p>
                  <button onClick={newNota} className="mt-3 font-sans text-[12px] text-ndfm-gold hover:underline">Crear primera nota →</button>
                </div>
              )}
              {notas.map(n => (
                <button key={n.id} onClick={() => selectNota(n)} className={`w-full text-left p-4 rounded-xl border transition-all duration-200 group ${selected === n.id ? "bg-ndfm-surface border-[rgba(209,171,92,0.5)]" : "bg-ndfm-surface border-white/5 hover:border-[rgba(209,171,92,0.25)]"}`}>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="font-serif font-bold text-white text-[14px] truncate">{n.title}</p>
                      <p className="font-sans text-[11px] text-white/35 mt-0.5">{n.date}</p>
                      <p className="font-serif text-[12px] text-white/45 mt-1 line-clamp-2">{n.content}</p>
                    </div>
                    <button onClick={e => { e.stopPropagation(); deleteNota(n.id); }} className="opacity-0 group-hover:opacity-100 p-1 hover:text-red-400 text-white/30 transition-all">
                      <Trash2 size={13} />
                    </button>
                  </div>
                </button>
              ))}
            </div>

            {/* Editor */}
            <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.12)] rounded-2xl p-6 flex flex-col">
              {!currentNota ? (
                <div className="flex-1 flex items-center justify-center">
                  <p className="font-serif text-white/25 text-[17px]">Selecciona o crea una nota</p>
                </div>
              ) : (
                <>
                  <input value={editTitle} onChange={e => setEditTitle(e.target.value)} className="font-serif font-bold text-white text-[22px] bg-transparent border-b border-white/10 focus:border-ndfm-gold outline-none pb-3 mb-4 transition-all" />
                  <textarea value={editContent} onChange={e => setEditContent(e.target.value)} placeholder="Escribe tus apuntes aquí..." className="flex-1 font-serif text-white/75 text-[15px] leading-relaxed bg-transparent outline-none resize-none min-h-[300px]" />
                  <div className="flex justify-end mt-4">
                    <button onClick={save} className="flex items-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] px-6 py-2.5 rounded-full shadow-gold hover:bg-ndfm-gold-light transition-all">
                      <Save size={13} /> Guardar
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
}