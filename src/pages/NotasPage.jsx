import { useState, useEffect, useRef } from "react";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { Plus, Search, Trash2, Tag, BookOpen, Star, StarOff, X, Edit3, CheckSquare, Square, Image, Type } from "lucide-react";
import { base44 } from "@/api/base44Client";

const CATEGORIES = ["Todas", "Sermón", "Devocional", "Oración", "Estudio Bíblico", "Personal", "Versículos"];
const COLORS = ["#D1AB5C", "#6B9FD4", "#7BC49B", "#D47B7B", "#9B7BC4", "#D4A17B"];
const FONTS = [
  { key: "font-serif", label: "Serif" },
  { key: "font-sans", label: "Sans" },
  { key: "font-mono", label: "Mono" },
];

const defaultNotes = [
  {
    id: 1,
    title: "Identidad en el Reino",
    body: "El Padre nos diseñó para gobernar, no para sobrevivir. Génesis 1:26 — Nuestra identidad no viene del mundo sino del trono del Padre. Puntos clave:\n- Diseñados con propósito\n- Hijos adoptados, no esclavos\n- Autoridad delegada por el Padre",
    category: "Sermón",
    color: "#D1AB5C",
    starred: true,
    date: "30 Mar 2026",
    tags: ["identidad", "reino"],
    checklist: [],
  },
  {
    id: 2,
    title: "Versículo Favorito — Filipenses 4:7",
    body: '"Y la paz del Padre, que sobrepasa todo entendimiento, guardará vuestros corazones y vuestros pensamientos en Cristo Jesús."\n\nReflexión: Esta paz no depende de las circunstancias externas sino de la confianza en el carácter del Padre.',
    category: "Versículos",
    color: "#7BC49B",
    starred: false,
    date: "28 Mar 2026",
    tags: ["paz", "filipenses"],
    checklist: [],
  },
  {
    id: 3,
    title: "Plan de Oración Semana",
    body: "Lista de intercesión para esta semana:",
    category: "Oración",
    color: "#6B9FD4",
    starred: false,
    date: "25 Mar 2026",
    tags: ["oración", "plan"],
    checklist: [
      { id: 1, text: "Familia Rodríguez — restauración matrimonial", done: true },
      { id: 2, text: "Carlos M. — diagnóstico médico", done: false },
      { id: 3, text: "Casas de Vida — multiplicación", done: false },
      { id: 4, text: "Jóvenes de YouthVerse", done: true },
    ],
  },
];

export default function NotasPage() {
  const [notes, setNotes] = useState(() => {
    try {
      const saved = localStorage.getItem("ndfm_notes");
      return saved ? JSON.parse(saved) : defaultNotes;
    } catch { return defaultNotes; }
  });
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("Todas");
  const [showStarred, setShowStarred] = useState(false);
  const [selectedNote, setSelectedNote] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [newNote, setNewNote] = useState({ title: "", body: "", category: "Personal", color: "#D1AB5C", tags: "", checklist: [], font: "font-serif" });
  const [uploadingImage, setUploadingImage] = useState(false);
  const fileInputRef = useRef(null);
  const [newCheckItem, setNewCheckItem] = useState("");
  const textareaRef = useRef(null);

  useEffect(() => {
    localStorage.setItem("ndfm_notes", JSON.stringify(notes));
  }, [notes]);

  useEffect(() => {
    if (isEditing && textareaRef.current) textareaRef.current.focus();
  }, [isEditing]);

  const filtered = notes.filter((n) => {
    const matchCat = activeCategory === "Todas" || n.category === activeCategory;
    const matchSearch = n.title.toLowerCase().includes(search.toLowerCase()) || n.body.toLowerCase().includes(search.toLowerCase());
    const matchStar = !showStarred || n.starred;
    return matchCat && matchSearch && matchStar;
  });

  const starred = notes.filter((n) => n.starred);

  const handleImageUpload = async (file, noteId) => {
    if (!file) return;
    setUploadingImage(true);
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    if (noteId) {
      const note = notes.find(n => n.id === noteId);
      const newBody = (note?.body || "") + `\n\n![imagen](${file_url})`;
      updateNote(noteId, { body: newBody });
    }
    setUploadingImage(false);
  };

  const createNote = () => {
    if (!newNote.title.trim()) return;
    const note = {
      id: Date.now(),
      title: newNote.title,
      body: newNote.body,
      category: newNote.category,
      color: newNote.color,
      starred: false,
      date: new Date().toLocaleDateString("es-MX", { day: "numeric", month: "short", year: "numeric" }),
      tags: newNote.tags.split(",").map((t) => t.trim()).filter(Boolean),
      checklist: newNote.checklist,
      font: newNote.font || "font-serif",
    };
    setNotes([note, ...notes]);
    setNewNote({ title: "", body: "", category: "Personal", color: "#D1AB5C", tags: "", checklist: [] });
    setShowNew(false);
    setSelectedNote(note);
  };

  const updateNote = (id, updates) => {
    const updated = notes.map((n) => n.id === id ? { ...n, ...updates } : n);
    setNotes(updated);
    if (selectedNote?.id === id) setSelectedNote({ ...selectedNote, ...updates });
  };

  const deleteNote = (id) => {
    setNotes(notes.filter((n) => n.id !== id));
    if (selectedNote?.id === id) setSelectedNote(null);
  };

  const toggleCheck = (noteId, checkId) => {
    const note = notes.find((n) => n.id === noteId);
    if (!note) return;
    const checklist = note.checklist.map((c) => c.id === checkId ? { ...c, done: !c.done } : c);
    updateNote(noteId, { checklist });
  };

  const addCheckItem = (noteId) => {
    if (!newCheckItem.trim()) return;
    const note = notes.find((n) => n.id === noteId);
    if (!note) return;
    const checklist = [...note.checklist, { id: Date.now(), text: newCheckItem, done: false }];
    updateNote(noteId, { checklist });
    setNewCheckItem("");
  };

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />

      {/* Header */}
      <section className="relative py-20 pt-28 px-6 lg:px-20 overflow-hidden bg-ndfm-deeper border-b border-white/5">
        <div className="max-w-[1400px] mx-auto">
          <BackButton />
          <div className="flex items-end justify-between mt-6 flex-wrap gap-4">
            <div>
              <span className="block font-sans text-[10px] font-bold tracking-[3px] text-ndfm-gold uppercase mb-2">MIS APUNTES</span>
              <h1 className="font-serif font-bold text-white" style={{ fontSize: "clamp(28px,4vw,44px)" }}>Notas de Fe</h1>
            </div>
            <button onClick={() => setShowNew(true)} className="flex items-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] px-5 py-2.5 rounded-full shadow-gold hover:bg-ndfm-gold-light hover:scale-[1.02] transition-all duration-200">
              <Plus size={16} /> Nueva Nota
            </button>
          </div>

          {/* Stats */}
          <div className="flex gap-6 mt-6 flex-wrap">
            {[
              { label: "Total", value: notes.length },
              { label: "Destacadas", value: starred.length },
              { label: "Sermones", value: notes.filter((n) => n.category === "Sermón").length },
              { label: "Versículos", value: notes.filter((n) => n.category === "Versículos").length },
            ].map((s) => (
              <div key={s.label} className="flex items-center gap-2">
                <span className="font-sans font-black text-ndfm-gold text-[22px]">{s.value}</span>
                <span className="font-sans text-[11px] text-white/40 uppercase tracking-wide">{s.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="max-w-[1400px] mx-auto px-6 lg:px-20 py-8">
        {/* Search & filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar notas..." className="w-full pl-10 pr-4 py-2.5 font-sans text-[13px] text-white bg-ndfm-surface border border-white/10 rounded-full focus:outline-none focus:border-ndfm-gold transition-all" />
          </div>
          <button onClick={() => setShowStarred(!showStarred)} className={`flex items-center gap-2 font-sans text-[12px] font-semibold px-4 py-2.5 rounded-full border transition-all ${showStarred ? "bg-ndfm-gold text-ndfm-dark border-ndfm-gold" : "bg-transparent text-white/50 border-white/15 hover:border-white/35"}`}>
            <Star size={13} /> Destacadas
          </button>
        </div>

        {/* Category pills */}
        <div className="flex gap-2 flex-wrap mb-8">
          {CATEGORIES.map((cat) => (
            <button key={cat} onClick={() => setActiveCategory(cat)} className={`font-sans text-[11px] font-semibold px-4 py-1.5 rounded-full border transition-all ${activeCategory === cat ? "bg-ndfm-gold text-ndfm-dark border-ndfm-gold" : "bg-transparent text-white/45 border-white/10 hover:border-white/30"}`}>
              {cat}
            </button>
          ))}
        </div>

        <div className="grid lg:grid-cols-[320px_1fr] gap-6 items-start">
          {/* Notes List */}
          <div className="space-y-3">
            {filtered.length === 0 && (
              <div className="text-center py-12">
                <BookOpen size={40} className="text-white/20 mx-auto mb-3" />
                <p className="font-serif text-white/40 text-[15px]">No hay notas aquí.</p>
                <button onClick={() => setShowNew(true)} className="mt-3 font-sans text-[13px] font-semibold text-ndfm-gold hover:text-ndfm-gold-light">Crear primera nota →</button>
              </div>
            )}
            {filtered.map((note) => (
              <div
                key={note.id}
                onClick={() => { setSelectedNote(note); setIsEditing(false); }}
                className={`p-4 rounded-2xl border cursor-pointer transition-all duration-200 group ${selectedNote?.id === note.id ? "border-[rgba(209,171,92,0.6)] bg-ndfm-surface shadow-[0_0_20px_rgba(209,171,92,0.1)]" : "border-[rgba(209,171,92,0.1)] bg-ndfm-surface hover:border-[rgba(209,171,92,0.35)]"}`}
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: note.color }} />
                    <h4 className="font-serif font-bold text-white text-[14px] leading-tight line-clamp-1">{note.title}</h4>
                  </div>
                  <button onClick={(e) => { e.stopPropagation(); updateNote(note.id, { starred: !note.starred }); }} className="opacity-0 group-hover:opacity-100 transition-opacity">
                    {note.starred ? <Star size={13} className="text-ndfm-gold fill-ndfm-gold" /> : <StarOff size={13} className="text-white/30 hover:text-ndfm-gold" />}
                  </button>
                </div>
                <p className="font-serif text-white/50 text-[12px] leading-relaxed line-clamp-2 mb-2">{note.body}</p>
                <div className="flex items-center justify-between">
                  <span className="font-sans text-[9px] font-bold text-ndfm-gold bg-[rgba(209,171,92,0.1)] px-2 py-0.5 rounded-full">{note.category}</span>
                  <span className="font-sans text-[10px] text-white/25">{note.date}</span>
                </div>
                {note.checklist?.length > 0 && (
                  <div className="mt-2 font-sans text-[10px] text-white/35">
                    ✓ {note.checklist.filter((c) => c.done).length}/{note.checklist.length} completados
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Note Detail */}
          <div className="sticky top-[90px]">
            {selectedNote ? (
              <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.2)] rounded-3xl overflow-hidden">
                {/* Top bar */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-white/5">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: selectedNote.color }} />
                    <span className="font-sans text-[10px] font-bold text-ndfm-gold uppercase tracking-wider">{selectedNote.category}</span>
                    <span className="font-sans text-[11px] text-white/30">{selectedNote.date}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => updateNote(selectedNote.id, { starred: !selectedNote.starred })} className="p-2 rounded-full hover:bg-white/5 transition-colors">
                      {selectedNote.starred ? <Star size={15} className="text-ndfm-gold fill-ndfm-gold" /> : <Star size={15} className="text-white/30 hover:text-ndfm-gold" />}
                    </button>
                    <button onClick={() => setIsEditing(!isEditing)} className={`p-2 rounded-full transition-colors ${isEditing ? "bg-ndfm-gold/20 text-ndfm-gold" : "hover:bg-white/5 text-white/40 hover:text-white"}`}>
                      <Edit3 size={15} />
                    </button>
                    <button onClick={() => deleteNote(selectedNote.id)} className="p-2 rounded-full hover:bg-red-900/30 text-white/30 hover:text-red-400 transition-colors">
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>

                <div className="p-6">
                  {isEditing ? (
                    <input
                      value={selectedNote.title}
                      onChange={(e) => updateNote(selectedNote.id, { title: e.target.value })}
                      className="w-full font-serif font-bold text-white text-[22px] bg-transparent border-b border-[rgba(209,171,92,0.3)] pb-2 mb-4 focus:outline-none focus:border-ndfm-gold"
                    />
                  ) : (
                    <h2 className="font-serif font-bold text-white text-[22px] mb-4">{selectedNote.title}</h2>
                  )}

                {/* Font selector in edit mode */}
                  {isEditing && (
                    <div className="flex items-center gap-2 mb-3">
                      <Type size={12} className="text-white/30" />
                      {FONTS.map(f => (
                        <button key={f.key} onClick={() => updateNote(selectedNote.id, { font: f.key })} className={`font-sans text-[11px] px-3 py-1 rounded-full border transition-all ${(selectedNote.font || "font-serif") === f.key ? "bg-ndfm-gold text-ndfm-dark border-ndfm-gold" : "border-white/15 text-white/45 hover:border-white/30"}`}>{f.label}</button>
                      ))}
                      <button onClick={() => fileInputRef.current?.click()} disabled={uploadingImage} className="ml-auto flex items-center gap-1.5 font-sans text-[11px] text-white/40 hover:text-ndfm-gold transition-colors border border-white/10 hover:border-ndfm-gold/40 px-3 py-1 rounded-full">
                        <Image size={11} />{uploadingImage ? "Subiendo..." : "Foto"}
                      </button>
                      <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={e => e.target.files?.[0] && handleImageUpload(e.target.files[0], selectedNote.id)} />
                    </div>
                  )}

                  {isEditing ? (
                    <textarea
                      ref={textareaRef}
                      value={selectedNote.body}
                      onChange={(e) => updateNote(selectedNote.id, { body: e.target.value })}
                      rows={10}
                      className={`w-full text-white/80 text-[15px] leading-[1.85] bg-white/5 border border-white/10 rounded-xl p-4 focus:outline-none focus:border-ndfm-gold transition-all resize-none ${selectedNote.font || "font-serif"}`}
                    />
                  ) : (
                    <div className={`text-white/70 text-[15px] leading-[1.85] mb-6 min-h-[80px] ${selectedNote.font || "font-serif"}`}>
                      {selectedNote.body ? selectedNote.body.split('\n').map((line, i) => {
                        const imgMatch = line.match(/!\[.*?\]\((.*?)\)/);
                        if (imgMatch) return <img key={i} src={imgMatch[1]} alt="nota" className="max-w-full rounded-xl my-2 border border-white/10" />;
                        return <span key={i} className="block">{line || '\u00A0'}</span>;
                      }) : <span className="text-white/25 italic">Sin contenido...</span>}
                    </div>
                  )}

                  {/* Checklist */}
                  {(selectedNote.checklist?.length > 0 || isEditing) && (
                    <div className="mt-4 border-t border-white/5 pt-4">
                      <p className="font-sans text-[10px] font-bold text-ndfm-gold uppercase tracking-wider mb-3">LISTA DE TAREAS</p>
                      <div className="space-y-2 mb-3">
                        {selectedNote.checklist?.map((item) => (
                          <button key={item.id} onClick={() => toggleCheck(selectedNote.id, item.id)} className="flex items-center gap-3 w-full text-left group">
                            {item.done ? <CheckSquare size={16} className="text-ndfm-gold flex-shrink-0" /> : <Square size={16} className="text-white/30 group-hover:text-white/60 flex-shrink-0" />}
                            <span className={`font-serif text-[14px] ${item.done ? "line-through text-white/30" : "text-white/70"}`}>{item.text}</span>
                          </button>
                        ))}
                      </div>
                      {isEditing && (
                        <div className="flex gap-2">
                          <input value={newCheckItem} onChange={(e) => setNewCheckItem(e.target.value)} onKeyDown={(e) => e.key === "Enter" && addCheckItem(selectedNote.id)} placeholder="Agregar elemento..." className="flex-1 px-3 py-2 font-sans text-[12px] text-white bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:border-ndfm-gold transition-all" />
                          <button onClick={() => addCheckItem(selectedNote.id)} className="px-3 py-2 bg-ndfm-gold/20 text-ndfm-gold rounded-lg hover:bg-ndfm-gold/30 transition-colors font-sans text-[12px] font-bold">+</button>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Tags */}
                  {selectedNote.tags?.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {selectedNote.tags.map((tag) => (
                        <span key={tag} className="font-sans text-[10px] font-semibold text-ndfm-gold/70 border border-[rgba(209,171,92,0.2)] px-2.5 py-0.5 rounded-full">#{tag}</span>
                      ))}
                    </div>
                  )}

                  {/* Color picker (edit mode) */}
                  {isEditing && (
                    <div className="mt-4 pt-4 border-t border-white/5">
                      <p className="font-sans text-[10px] font-bold text-white/40 uppercase tracking-wider mb-2">Color</p>
                      <div className="flex gap-2">
                        {COLORS.map((c) => (
                          <button key={c} onClick={() => updateNote(selectedNote.id, { color: c })} className="w-7 h-7 rounded-full border-2 transition-all" style={{ backgroundColor: c, borderColor: selectedNote.color === c ? "white" : "transparent" }} />
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.1)] rounded-3xl p-12 text-center">
                <BookOpen size={48} className="text-white/15 mx-auto mb-4" />
                <p className="font-serif text-white/35 text-[16px] mb-2">Selecciona una nota para verla</p>
                <button onClick={() => setShowNew(true)} className="font-sans text-[13px] font-semibold text-ndfm-gold hover:text-ndfm-gold-light transition-colors">o crea una nueva →</button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* New Note Modal */}
      {showNew && (
        <div className="fixed inset-0 z-[100] bg-[rgba(0,0,0,0.85)] flex items-center justify-center p-6" onClick={() => setShowNew(false)}>
          <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.3)] rounded-3xl p-8 max-w-[540px] w-full shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-serif font-bold text-white text-[22px]">Nueva Nota</h3>
              <button onClick={() => setShowNew(false)} className="p-2 rounded-full hover:bg-white/10 text-white/40 transition-colors"><X size={18} /></button>
            </div>
            <div className="space-y-4">
              <input
                autoFocus
                value={newNote.title}
                onChange={(e) => setNewNote({ ...newNote, title: e.target.value })}
                placeholder="Título de la nota"
                className="w-full px-4 py-3 font-serif font-bold text-white text-[17px] bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-ndfm-gold transition-all"
              />
              <div className="flex gap-3">
                <select value={newNote.category} onChange={(e) => setNewNote({ ...newNote, category: e.target.value })} className="flex-1 px-4 py-2.5 font-sans text-[13px] text-white bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-ndfm-gold transition-all">
                  {CATEGORIES.filter((c) => c !== "Todas").map((c) => <option key={c} value={c} className="bg-ndfm-dark">{c}</option>)}
                </select>
                <div className="flex gap-1.5 items-center">
                  {COLORS.map((c) => (
                    <button key={c} onClick={() => setNewNote({ ...newNote, color: c })} className="w-7 h-7 rounded-full border-2 transition-all" style={{ backgroundColor: c, borderColor: newNote.color === c ? "white" : "transparent" }} />
                  ))}
                </div>
              </div>
              <textarea
                value={newNote.body}
                onChange={(e) => setNewNote({ ...newNote, body: e.target.value })}
                placeholder="Escribe aquí tu nota... (versículos, reflexiones, apuntes)"
                rows={6}
                className="w-full px-4 py-3 font-serif text-[14px] text-white bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-ndfm-gold transition-all resize-none"
              />
              <input
                value={newNote.tags}
                onChange={(e) => setNewNote({ ...newNote, tags: e.target.value })}
                placeholder="Etiquetas (separadas por coma: fe, oración, identidad)"
                className="w-full px-4 py-3 font-sans text-[13px] text-white bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-ndfm-gold transition-all"
              />
              <div className="flex gap-3">
                <button onClick={() => setShowNew(false)} className="flex-1 py-3 rounded-full border border-white/15 font-sans font-bold text-[13px] text-white/55 hover:border-white/30 transition-all">Cancelar</button>
                <button onClick={createNote} disabled={!newNote.title.trim()} className="flex-1 py-3 rounded-full bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] shadow-gold hover:bg-ndfm-gold-light transition-all disabled:opacity-40 disabled:cursor-not-allowed">Crear Nota</button>
              </div>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}