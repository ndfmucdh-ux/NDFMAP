import React, { useState, useEffect } from "react";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { BookOpen, Copy, CheckCircle2, Star, Highlighter, ChevronDown, ChevronRight, Share2, Info, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

const VERSIONS = [
  { id: "rv1960", name: "Reina Valera 1960 (RV1960)", lang: "es" },
  { id: "nvi", name: "Nueva Versión Internacional (NVI)", lang: "es" },
  { id: "kjv", name: "King James Version (KJV)", lang: "en" },
  { id: "niv", name: "New International Version (NIV)", lang: "en" },
];

const BOOKS = [
  { id: "genesis", name: "Génesis", chapters: 50 },
  { id: "exodus", name: "Éxodo", chapters: 40 },
  { id: "psalms", name: "Salmos", chapters: 150 },
  { id: "proverbs", name: "Proverbios", chapters: 31 },
  { id: "isaiah", name: "Isaías", chapters: 66 },
  { id: "matthew", name: "Mateo", chapters: 28 },
  { id: "mark", name: "Marcos", chapters: 16 },
  { id: "luke", name: "Lucas", chapters: 24 },
  { id: "john", name: "Juan", chapters: 21 },
  { id: "acts", name: "Hechos", chapters: 28 },
  { id: "romans", name: "Romanos", chapters: 16 },
  { id: "ephesians", name: "Efesios", chapters: 6 },
  { id: "philippians", name: "Filipenses", chapters: 4 },
  { id: "revelation", name: "Apocalipsis", chapters: 22 },
];

// Fallback verses for demo since we don't have a reliable full bible API without auth
const DUMMY_VERSES = [
  { num: 1, text: "En el principio creó Dios los cielos y la tierra." },
  { num: 2, text: "Y la tierra estaba desordenada y vacía, y las tinieblas estaban sobre la faz del abismo, y el Espíritu de Dios se movía sobre la faz de las aguas." },
  { num: 3, text: "Y dijo Dios: Sea la luz; y fue la luz." },
  { num: 4, text: "Y vio Dios que la luz era buena; y separó Dios la luz de las tinieblas." },
  { num: 5, text: "Y llamó Dios a la luz Día, y a las tinieblas llamó Noche. Y fue la tarde y la mañana un día." },
  { num: 6, text: "Luego dijo Dios: Haya expansión en medio de las aguas, y separe las aguas de las aguas." },
  { num: 7, text: "E hizo Dios la expansión, y separó las aguas que estaban debajo de la expansión, de las aguas que estaban sobre la expansión. Y fue así." },
  { num: 8, text: "Y llamó Dios a la expansión Cielos. Y fue la tarde y la mañana el día segundo." },
  { num: 9, text: "Dijo también Dios: Júntense las aguas que están debajo de los cielos en un lugar, y descúbrase lo seco. Y fue así." },
  { num: 10, text: "Y llamó Dios a lo seco Tierra, y a la reunión de las aguas llamó Mares. Y vio Dios que era bueno." },
];

export default function BibliaPage() {
  const navigate = useNavigate();
  const [version, setVersion] = useState("rv1960");
  const [book, setBook] = useState(BOOKS[0]);
  const [chapter, setChapter] = useState(1);
  const [verses, setVerses] = useState(DUMMY_VERSES);
  
  const [showBooks, setShowBooks] = useState(false);
  const [showChapters, setShowChapters] = useState(false);
  
  const [highlighted, setHighlighted] = useState([]);
  const [copied, setCopied] = useState(null);

  // Load highlights from local storage
  useEffect(() => {
    const saved = localStorage.getItem("ndfm_bible_highlights");
    if (saved) setHighlighted(JSON.parse(saved));
  }, []);

  const saveHighlight = (id) => {
    const isHigh = highlighted.includes(id);
    const newH = isHigh ? highlighted.filter(h => h !== id) : [...highlighted, id];
    setHighlighted(newH);
    localStorage.setItem("ndfm_bible_highlights", JSON.stringify(newH));
  };

  const handleCopy = (verse) => {
    navigator.clipboard.writeText(`"${verse.text}" - ${book.name} ${chapter}:${verse.num} (${version.toUpperCase()})`);
    setCopied(verse.num);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="bg-[#FAF8F5] min-h-screen font-serif text-[#2E2A25]">
      <Nav />
      
      {/* Hero Header */}
      <div className="relative pt-32 pb-16 px-6 lg:px-20 text-center bg-ndfm-dark overflow-hidden">
        <div className="absolute inset-0">
          <img src="https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=1600&q=80" alt="Biblia" className="w-full h-full object-cover opacity-20 mix-blend-luminosity" />
          <div className="absolute inset-0 bg-gradient-to-b from-ndfm-dark/80 to-ndfm-dark" />
        </div>
        <div className="relative z-10 max-w-[800px] mx-auto">
          <div className="mb-6"><BackButton /></div>
          <span className="inline-flex items-center gap-2 bg-ndfm-gold/10 text-ndfm-gold border border-ndfm-gold/30 font-sans text-[10px] font-bold tracking-[3px] uppercase px-5 py-2.5 rounded-full mb-6 backdrop-blur-sm">
            <BookOpen size={14} /> La Palabra de Dios
          </span>
          <h1 className="font-serif font-black text-white mb-6" style={{ fontSize: "clamp(40px,7vw,64px)", lineHeight: 1 }}>
            Biblia Interactiva
          </h1>
          <p className="font-serif text-white/70 text-[18px] leading-relaxed max-w-[600px] mx-auto">
            Sumérgete en las escrituras, resalta lo que te hable, y lleva tus notas espirituales a otro nivel.
          </p>
        </div>
      </div>

      <div className="max-w-[1400px] mx-auto px-4 lg:px-8 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Sidebar - Controls */}
          <div className="lg:col-span-3 space-y-6">
            {/* Version Selector */}
            <div className="bg-white rounded-3xl p-6 shadow-[0_8px_30px_rgba(0,0,0,0.04)] border border-[#E0D6C2]/30">
              <label className="font-sans text-[11px] font-bold text-[#A6801C] uppercase tracking-wider mb-3 block">Traducción</label>
              <div className="relative">
                <select 
                  value={version} 
                  onChange={(e) => setVersion(e.target.value)}
                  className="w-full appearance-none bg-[#F5F0E6] border border-[#E0D6C2] text-[#2E2A25] font-serif font-bold text-[14px] px-4 py-3 rounded-xl focus:outline-none focus:border-[#A6801C] focus:ring-1 focus:ring-[#A6801C] transition-all cursor-pointer"
                >
                  {VERSIONS.map(v => <option key={v.id} value={v.id}>{v.name}</option>)}
                </select>
                <ChevronDown size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-[#A6801C] pointer-events-none" />
              </div>
            </div>

            {/* Navigation (Book/Chapter) */}
            <div className="bg-white rounded-3xl p-6 shadow-[0_8px_30px_rgba(0,0,0,0.04)] border border-[#E0D6C2]/30">
              <label className="font-sans text-[11px] font-bold text-[#A6801C] uppercase tracking-wider mb-3 block">Navegación</label>
              
              <button 
                onClick={() => setShowBooks(!showBooks)}
                className="w-full flex items-center justify-between bg-[#F5F0E6] border border-[#E0D6C2] hover:border-[#A6801C] text-[#2E2A25] font-serif font-bold text-[16px] px-4 py-3 rounded-xl transition-all mb-3"
              >
                {book.name}
                <ChevronRight size={18} className={`text-[#A6801C] transition-transform ${showBooks ? 'rotate-90' : ''}`} />
              </button>
              
              <AnimatePresence>
                {showBooks && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden mb-4">
                    <div className="max-h-[200px] overflow-y-auto pr-2 space-y-1 custom-scrollbar">
                      {BOOKS.map(b => (
                        <button 
                          key={b.id} 
                          onClick={() => { setBook(b); setChapter(1); setShowBooks(false); }}
                          className={`w-full text-left px-4 py-2 rounded-lg font-serif text-[14px] transition-colors ${book.id === b.id ? 'bg-[#D1AB5C] text-white font-bold' : 'hover:bg-[#F5F0E6] text-[#4A4641]'}`}
                        >
                          {b.name}
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <button 
                onClick={() => setShowChapters(!showChapters)}
                className="w-full flex items-center justify-between bg-[#F5F0E6] border border-[#E0D6C2] hover:border-[#A6801C] text-[#2E2A25] font-serif font-bold text-[16px] px-4 py-3 rounded-xl transition-all"
              >
                Capítulo {chapter}
                <ChevronRight size={18} className={`text-[#A6801C] transition-transform ${showChapters ? 'rotate-90' : ''}`} />
              </button>

              <AnimatePresence>
                {showChapters && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden mt-3">
                    <div className="grid grid-cols-4 gap-2 max-h-[180px] overflow-y-auto pr-2 custom-scrollbar">
                      {Array.from({ length: book.chapters }).map((_, i) => (
                        <button 
                          key={i} 
                          onClick={() => { setChapter(i + 1); setShowChapters(false); }}
                          className={`aspect-square flex items-center justify-center rounded-lg font-sans font-bold text-[14px] transition-colors ${chapter === i + 1 ? 'bg-[#D1AB5C] text-white shadow-md' : 'bg-[#F5F0E6] hover:bg-[#E0D6C2] text-[#4A4641]'}`}
                        >
                          {i + 1}
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Action Card */}
            <div className="bg-gradient-to-br from-ndfm-dark to-[#1A1714] rounded-3xl p-6 shadow-xl text-center relative overflow-hidden">
              <div className="absolute -right-4 -top-4 w-24 h-24 bg-ndfm-gold/20 rounded-full blur-2xl" />
              <Star className="text-ndfm-gold mx-auto mb-3" size={28} />
              <h3 className="font-serif font-bold text-white text-[18px] mb-2">Versículo del Día</h3>
              <p className="font-serif italic text-white/70 text-[14px] leading-relaxed mb-4">"Lámpara es a mis pies tu palabra, Y lumbrera a mi camino."</p>
              <p className="font-sans font-bold text-ndfm-gold text-[11px] uppercase tracking-wider mb-5">Salmos 119:105</p>
              
              <button onClick={() => navigate("/notas")} className="w-full flex items-center justify-center gap-2 bg-ndfm-gold text-ndfm-dark px-4 py-3 rounded-xl font-sans font-bold text-[13px] hover:bg-ndfm-gold-light transition-colors">
                Ir a mis Notas Espirituales <ArrowRight size={14} />
              </button>
            </div>
          </div>

          {/* Main Reading Area */}
          <div className="lg:col-span-9">
            <div className="bg-white rounded-[2.5rem] p-8 md:p-14 shadow-[0_15px_50px_rgba(0,0,0,0.05)] border border-[#E0D6C2]/50 min-h-[70vh]">
              
              <div className="text-center mb-12">
                <h2 className="font-serif font-black text-[#2E2A25] text-[40px] md:text-[56px] leading-none mb-4">{book.name} {chapter}</h2>
                <div className="w-16 h-1 bg-[#D1AB5C] mx-auto rounded-full" />
              </div>

              <div className="max-w-[800px] mx-auto space-y-2">
                {verses.map((v) => {
                  const id = `${book.id}-${chapter}-${v.num}`;
                  const isHigh = highlighted.includes(id);
                  
                  return (
                    <motion.div 
                      layout
                      key={v.num}
                      className={`relative group rounded-2xl p-4 md:px-6 transition-all duration-300 ${isHigh ? 'bg-[#FEF9E6] border border-[#F5E0AD]' : 'hover:bg-[#F9F7F2] border border-transparent'}`}
                    >
                      <div className="flex gap-4 items-start">
                        <span className={`font-sans font-bold text-[12px] pt-1.5 w-6 text-right shrink-0 ${isHigh ? 'text-[#A6801C]' : 'text-[#A09B92]'}`}>
                          {v.num}
                        </span>
                        <p className={`font-serif text-[18px] md:text-[21px] leading-[1.8] flex-1 ${isHigh ? 'text-[#5C4A26] font-medium' : 'text-[#4A4641]'}`}>
                          {v.text}
                        </p>
                      </div>

                      {/* Interactive Floating Menu */}
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity bg-white shadow-lg rounded-full px-2 py-1 border border-[#E0D6C2]">
                        <button 
                          onClick={() => saveHighlight(id)}
                          className={`p-2 rounded-full transition-colors ${isHigh ? 'text-[#D1AB5C] bg-[#FEF9E6]' : 'text-[#A09B92] hover:bg-[#F5F0E6] hover:text-[#A6801C]'}`}
                          title="Resaltar"
                        >
                          <Highlighter size={16} />
                        </button>
                        <button 
                          onClick={() => handleCopy(v)}
                          className="p-2 rounded-full text-[#A09B92] hover:bg-[#F5F0E6] hover:text-[#A6801C] transition-colors"
                          title="Copiar"
                        >
                          {copied === v.num ? <CheckCircle2 size={16} className="text-green-500" /> : <Copy size={16} />}
                        </button>
                        <button 
                          onClick={() => navigate("/notas")}
                          className="p-2 rounded-full text-[#A09B92] hover:bg-[#F5F0E6] hover:text-[#A6801C] transition-colors"
                          title="Añadir Nota"
                        >
                          <BookOpen size={16} />
                        </button>
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              {/* Navigation Footer */}
              <div className="mt-16 pt-8 border-t border-[#E0D6C2]/50 flex items-center justify-between max-w-[800px] mx-auto">
                <button 
                  disabled={chapter === 1}
                  onClick={() => { setChapter(c => Math.max(1, c - 1)); window.scrollTo({ top: 300, behavior: 'smooth' }); }}
                  className="font-sans font-bold text-[13px] text-[#A6801C] uppercase tracking-wider flex items-center gap-2 hover:opacity-70 disabled:opacity-30 transition-opacity"
                >
                  <ChevronRight size={18} className="rotate-180" /> Anterior
                </button>
                <div className="flex items-center gap-2 text-[#A09B92]">
                  <Info size={16} />
                  <span className="font-serif italic text-[14px]">Selecciona un versículo para interactuar</span>
                </div>
                <button 
                  disabled={chapter === book.chapters}
                  onClick={() => { setChapter(c => Math.min(book.chapters, c + 1)); window.scrollTo({ top: 300, behavior: 'smooth' }); }}
                  className="font-sans font-bold text-[13px] text-[#A6801C] uppercase tracking-wider flex items-center gap-2 hover:opacity-70 disabled:opacity-30 transition-opacity"
                >
                  Siguiente <ChevronRight size={18} />
                </button>
              </div>

            </div>
          </div>

        </div>
      </div>
      
      <Footer />
    </div>
  );
}