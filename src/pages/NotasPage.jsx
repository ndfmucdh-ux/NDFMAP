import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { useState } from "react";
import { Plus, Trash2, Save } from "lucide-react";

export default function NotasPage() {
  const [notas, setNotas] = useState(() => {
    try { return JSON.parse(localStorage.getItem("ndfm_notas") || "[]"); } catch { return []; }
  });
  const [activa, setActiva] = useState(null);
  const [texto, setTexto] = useState("");
  const [titulo, setTitulo] = useState("");

  const guardar = () => {
    if (!titulo && !texto) return;
    const nuevas = activa !== null
      ? notas.map((n, i) => i === activa ? { ...n, titulo, texto, fecha: new Date().toLocaleDateString("es") } : n)
      : [...notas, { titulo: titulo || "Sin título", texto, fecha: new Date().toLocaleDateString("es") }];
    setNotas(nuevas);
    localStorage.setItem("ndfm_notas", JSON.stringify(nuevas));
    setActiva(null); setTexto(""); setTitulo("");
  };

  const eliminar = (i) => {
    const nuevas = notas.filter((_, idx) => idx !== i);
    setNotas(nuevas);
    localStorage.setItem("ndfm_notas", JSON.stringify(nuevas));
    if (activa === i) { setActiva(null); setTexto(""); setTitulo(""); }
  };

  const abrir = (n, i) => { setActiva(i); setTitulo(n.titulo); setTexto(n.texto); };

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />
      <div className="relative bg-ndfm-deeper py-28 pt-36 px-6 text-center">
        <div className="max-w-[680px] mx-auto">
          <BackButton />
          <div className="mt-8">
            <span className="inline-block bg-ndfm-gold text-ndfm-dark font-sans text-[10px] font-bold tracking-[3px] uppercase px-4 py-2 rounded-full mb-5">NOTAS</span>
            <h1 className="font-serif font-black text-white mb-4" style={{ fontSize: "clamp(32px,5vw,52px)" }}>Mis Notas</h1>
            <div className="w-8 h-0.5 bg-ndfm-gold mx-auto mb-5" />
            <p className="font-serif text-white/65 text-[17px]">Guarda tus apuntes de mensajes, devocionales y estudios bíblicos.</p>
          </div>
        </div>
      </div>

      <div className="py-12 px-6 lg:px-20 max-w-[1100px] mx-auto">
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1">
            <button onClick={() => { setActiva(null); setTitulo(""); setTexto(""); }} className="flex items-center gap-2 w-full bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] px-5 py-3 rounded-xl shadow-gold hover:bg-ndfm-gold-light transition-all mb-4">
              <Plus size={16} /> Nueva Nota
            </button>
            <div className="space-y-2">
              {notas.length === 0 && <p className="font-serif text-white/30 text-[13px] text-center py-6">No hay notas aún.</p>}
              {notas.map((n, i) => (
                <div key={i} onClick={() => abrir(n, i)} className={`flex items-start justify-between p-4 rounded-xl border cursor-pointer transition-all ${activa === i ? "bg-ndfm-surface border-ndfm-gold" : "border-white/10 hover:border-white/25"}`}>
                  <div>
                    <p className="font-serif font-bold text-white text-[14px]">{n.titulo}</p>
                    <p className="font-sans text-[11px] text-white/40">{n.fecha}</p>
                  </div>
                  <button onClick={e => { e.stopPropagation(); eliminar(i); }} className="p-1.5 text-white/25 hover:text-red-400 transition-colors"><Trash2 size={14} /></button>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-2 bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-2xl p-6">
            <input value={titulo} onChange={e => setTitulo(e.target.value)} placeholder="Título de la nota..." className="w-full font-serif font-bold text-white text-[20px] bg-transparent border-0 border-b border-white/10 pb-3 mb-4 focus:outline-none focus:border-ndfm-gold transition-colors placeholder:text-white/25" />
            <textarea value={texto} onChange={e => setTexto(e.target.value)} placeholder="Escribe aquí tus apuntes..." rows={14} className="w-full font-serif text-white/80 text-[15px] bg-transparent focus:outline-none resize-none leading-relaxed placeholder:text-white/20" />
            <div className="flex justify-end pt-4 border-t border-white/10">
              <button onClick={guardar} disabled={!titulo && !texto} className="flex items-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] px-6 py-2.5 rounded-full shadow-gold hover:bg-ndfm-gold-light transition-all disabled:opacity-40">
                <Save size={14} /> Guardar
              </button>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}