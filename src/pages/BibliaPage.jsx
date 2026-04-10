import React, { useState, useEffect, useRef } from "react";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { BookOpen, Copy, CheckCircle2, Star, Highlighter, ChevronDown, ChevronRight, Info, ArrowRight, Loader2, List, QrCode } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";

const VERSIONS = [
  { id: "RV1960", name: "Reina Valera 1960 (RV1960)", lang: "es" },
  { id: "NVI", name: "Nueva Versión Int. (NVI)", lang: "es" },
  { id: "KJV", name: "King James Version (KJV)", lang: "en" },
  { id: "NIV", name: "New International Version (NIV)", lang: "en" },
];

const BOOKS = [
  { id: 1, name: "Génesis", chapters: 50 },
  { id: 2, name: "Éxodo", chapters: 40 },
  { id: 19, name: "Salmos", chapters: 150 },
  { id: 20, name: "Proverbios", chapters: 31 },
  { id: 23, name: "Isaías", chapters: 66 },
  { id: 40, name: "Mateo", chapters: 28 },
  { id: 41, name: "Marcos", chapters: 16 },
  { id: 42, name: "Lucas", chapters: 24 },
  { id: 43, name: "Juan", chapters: 21 },
  { id: 44, name: "Hechos", chapters: 28 },
  { id: 45, name: "Romanos", chapters: 16 },
  { id: 49, name: "Efesios", chapters: 6 },
  { id: 50, name: "Filipenses", chapters: 4 },
  { id: 66, name: "Apocalipsis", chapters: 22 },
];

export default function BibliaPage() {
  const navigate = useNavigate();
  const [version, setVersion] = useState("RV1960");
  const [book, setBook] = useState(BOOKS[0]);
  const [chapter, setChapter] = useState(1);
  const [verses, setVerses] = useState([]);
  const [loading, setLoading] = useState(false);
  
  const [showBooks, setShowBooks] = useState(false);
  const [showChapters, setShowChapters] = useState(false);
  const [showVersesSelector, setShowVersesSelector] = useState(false);
  
  const [highlighted, setHighlighted] = useState({});
  const [copied, setCopied] = useState(null);
  const [qrData, setQrData] = useState(null);
  
  // Multi-verse copy state
  const [showCopyMenu, setShowCopyMenu] = useState(null);
  const [copyEndVerse, setCopyEndVerse] = useState(null);

  const verseRefs = useRef({});

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const bId = params.get('book');
    const ch = params.get('chapter');
    if (bId && ch) {
      const foundBook = BOOKS.find(x => x.id === parseInt(bId));
      if (foundBook) {
        setBook(foundBook);
        setChapter(parseInt(ch));
      }
    }

    const loadHighlights = async () => {
      try {
        const me = await base44.auth.me();
        if (me && me.bible_highlights) {
          setHighlighted(JSON.parse(me.bible_highlights));
        } else {
          const saved = localStorage.getItem("ndfm_bible_highlights");
          if (saved) setHighlighted(JSON.parse(saved));
        }
      } catch(e) {}
    };
    loadHighlights();
  }, []);

  const saveHighlight = async (id, color = "yellow") => {
    const newH = { ...highlighted };
    if (newH[id] && newH[id] === color) {
      delete newH[id];
    } else {
      newH[id] = color;
    }
    setHighlighted(newH);
    try {
      const me = await base44.auth.me();
      if (me) {
        await base44.auth.updateMe({ bible_highlights: JSON.stringify(newH) });
      } else {
        localStorage.setItem("ndfm_bible_highlights", JSON.stringify(newH));
      }
    } catch(e) {}
  };

  const handleCopyMultiple = (startVerseObj, endVerseNum) => {
    const vStart = parseInt(startVerseObj.verse);
    const vEnd = parseInt(endVerseNum);
    if (isNaN(vStart) || isNaN(vEnd)) return;
    
    const minV = Math.min(vStart, vEnd);
    const maxV = Math.max(vStart, vEnd);
    
    const versesToCopy = verses.filter(v => parseInt(v.verse) >= minV && parseInt(v.verse) <= maxV);
    const textToCopy = versesToCopy.map(v => `${v.verse} ${v.text}`).join("\n");
    const reference = `${book.name} ${chapter}:${minV}${minV !== maxV ? `-${maxV}` : ""} (${version})`;
    
    navigator.clipboard.writeText(`"${textToCopy}"\n— ${reference}`);
    setCopied(startVerseObj.verse);
    setShowCopyMenu(null);
    setCopyEndVerse(null);
    setTimeout(() => setCopied(null), 2000);
  };

  useEffect(() => {
    const fetchChapter = async () => {
      setLoading(true);
      try {
        const response = await fetch(`https://bolls.life/get-text/${version}/${book.id}/${chapter}/`);
        if (response.ok) {
          const data = await response.json();
          const cleanedData = data.map(v => ({
            ...v,
            text: v.text.replace(/<[^>]+>/g, '').trim()
          }));
          setVerses(cleanedData);
        } else {
          setVerses([]);
        }
      } catch (error) {
        console.error("Error fetching verses", error);
        setVerses([]);
      }
      setLoading(false);
    };
    fetchChapter();
  }, [version, book.id, chapter]);

  const scrollToVerse = (verseNum) => {
    setShowVersesSelector(false);
    const el = verseRefs.current[verseNum];
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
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
                  onChange={(e) => { setVersion(e.target.value); setVerses([]); }}
                  className="w-full appearance-none bg-[#F5F0E6] border border-[#E0D6C2] text-[#2E2A25] font-serif font-bold text-[14px] px-4 py-3 rounded-xl focus:outline-none focus:border-[#A6801C] focus:ring-1 focus:ring-[#A6801C] transition-all cursor-pointer"
                >
                  {VERSIONS.map(v => <option key={v.id} value={v.id}>{v.name}</option>)}
                </select>
                <ChevronDown size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-[#A6801C] pointer-events-none" />
              </div>
            </div>

            {/* Navigation (Book/Chapter/Verse) */}
            <div className="bg-white rounded-3xl p-6 shadow-[0_8px_30px_rgba(0,0,0,0.04)] border border-[#E0D6C2]/30">
              <label className="font-sans text-[11px] font-bold text-[#A6801C] uppercase tracking-wider mb-3 block">Navegación</label>
              
              <button 
                onClick={() => { setShowBooks(!showBooks); setShowChapters(false); setShowVersesSelector(false); }}
                className="w-full flex items-center justify-between bg-[#F5F0E6] border border-[#E0D6C2] hover:border-[#A6801C] text-[#2E2A25] font-serif font-bold text-[15px] px-4 py-3 rounded-xl transition-all mb-3"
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
                          onClick={() => { setBook(b); setChapter(1); setShowBooks(false); setVerses([]); }}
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
                onClick={() => { setShowChapters(!showChapters); setShowBooks(false); setShowVersesSelector(false); }}
                className="w-full flex items-center justify-between bg-[#F5F0E6] border border-[#E0D6C2] hover:border-[#A6801C] text-[#2E2A25] font-serif font-bold text-[15px] px-4 py-3 rounded-xl transition-all mb-3"
              >
                Capítulo {chapter}
                <ChevronRight size={18} className={`text-[#A6801C] transition-transform ${showChapters ? 'rotate-90' : ''}`} />
              </button>

              <AnimatePresence>
                {showChapters && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden mb-4">
                    <div className="grid grid-cols-6 md:grid-cols-8 lg:grid-cols-5 gap-1.5 max-h-[180px] overflow-y-auto pr-2 custom-scrollbar">
                      {Array.from({ length: book.chapters }).map((_, i) => (
                        <button 
                          key={i} 
                          onClick={() => { setChapter(i + 1); setShowChapters(false); setVerses([]); }}
                          className={`aspect-square flex items-center justify-center rounded-md font-sans font-bold text-[13px] transition-colors ${chapter === i + 1 ? 'bg-[#D1AB5C] text-white shadow-md' : 'bg-[#F5F0E6] hover:bg-[#E0D6C2] text-[#4A4641]'}`}
                        >
                          {i + 1}
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <button 
                onClick={() => { setShowVersesSelector(!showVersesSelector); setShowBooks(false); setShowChapters(false); }}
                className="w-full flex items-center justify-between bg-[#F5F0E6] border border-[#E0D6C2] hover:border-[#A6801C] text-[#2E2A25] font-serif font-bold text-[15px] px-4 py-3 rounded-xl transition-all"
                disabled={loading || verses.length === 0}
              >
                Ir a un Versículo
                <List size={18} className={`text-[#A6801C] transition-transform ${showVersesSelector ? 'rotate-180' : ''}`} />
              </button>

              <AnimatePresence>
                {showVersesSelector && !loading && verses.length > 0 && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden mt-3">
                    <div className="grid grid-cols-6 md:grid-cols-8 lg:grid-cols-5 gap-1.5 max-h-[180px] overflow-y-auto pr-2 custom-scrollbar">
                      {verses.map(v => (
                        <button 
                          key={v.verse} 
                          onClick={() => scrollToVerse(v.verse)}
                          className="aspect-square flex items-center justify-center rounded-md font-sans font-bold text-[13px] transition-colors bg-[#F5F0E6] hover:bg-[#D1AB5C] hover:text-white text-[#4A4641]"
                        >
                          {v.verse}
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
            <div className="bg-white rounded-[2.5rem] p-6 md:p-14 shadow-[0_15px_50px_rgba(0,0,0,0.05)] border border-[#E0D6C2]/50 min-h-[70vh]">
              
              <div className="text-center mb-10">
                <h2 className="font-serif font-black text-[#2E2A25] text-[36px] md:text-[56px] leading-none mb-4">{book.name} {chapter}</h2>
                <div className="w-16 h-1 bg-[#D1AB5C] mx-auto rounded-full" />
              </div>

              {loading ? (
                <div className="flex flex-col items-center justify-center py-20 text-[#A6801C]">
                  <Loader2 size={40} className="animate-spin mb-4" />
                  <p className="font-sans text-[13px] font-bold tracking-wider uppercase">Cargando Escrituras...</p>
                </div>
              ) : verses.length === 0 ? (
                <div className="text-center py-20 text-[#A09B92]">
                  <BookOpen size={48} className="mx-auto mb-4 opacity-50" />
                  <p className="font-serif text-[18px]">No se pudo cargar este capítulo. Intenta con otra versión o verifica tu conexión.</p>
                </div>
              ) : (
                <div className="max-w-[800px] mx-auto space-y-0">
                  {verses.map((v) => {
                    const id = `${version}-${book.id}-${chapter}-${v.verse}`;
                    const hlColor = highlighted[id];
                    const isHigh = !!hlColor;
                    
                    const colorStyles = {
                      yellow: 'bg-[#FEF9E6] border-[#F5E0AD] text-[#5C4A26]',
                      pink: 'bg-pink-50 border-pink-200 text-pink-900',
                      green: 'bg-green-50 border-green-200 text-green-900',
                      blue: 'bg-blue-50 border-blue-200 text-blue-900',
                    };
                    
                    const currentStyle = isHigh ? colorStyles[hlColor] : 'hover:bg-[#F9F7F2] border-transparent text-[#4A4641]';
                    
                    return (
                      <motion.div 
                        layout
                        key={v.verse}
                        ref={el => verseRefs.current[v.verse] = el}
                        className={`relative group rounded-xl p-2 md:px-4 transition-all duration-300 border ${currentStyle}`}
                      >
                        <div className="flex gap-3 md:gap-4 items-start">
                          <span className={`font-sans font-bold text-[12px] pt-[3px] md:pt-1 w-5 md:w-6 text-right shrink-0 ${isHigh ? '' : 'text-[#A09B92]'}`}>
                            {v.verse}
                          </span>
                          <p className={`font-serif text-[17px] md:text-[20px] leading-relaxed flex-1 ${isHigh ? 'font-medium' : ''}`}>
                            {v.text}
                          </p>
                        </div>

                        {/* Interactive Floating Menu */}
                        <div className={`absolute right-2 md:right-4 top-1/2 -translate-y-1/2 flex items-center gap-1 transition-opacity bg-white shadow-lg rounded-full px-2 py-1 border border-[#E0D6C2] ${showCopyMenu === v.verse ? 'opacity-100 z-50' : 'opacity-0 group-hover:opacity-100 focus-within:opacity-100 hover:opacity-100 z-10'}`}>
                          <div className="group/colors relative flex items-center">
                            <button 
                              onClick={() => saveHighlight(id, "yellow")}
                              className={`p-2 rounded-full transition-colors text-[#A09B92] hover:bg-[#F5F0E6] hover:text-[#A6801C]`}
                              title="Resaltar"
                            >
                              <Highlighter size={16} />
                            </button>
                            <div className="absolute bottom-full right-0 pb-2 hidden group-hover/colors:flex hover:flex flex-col items-end">
                              <div className="flex gap-1 bg-white p-2 rounded-full shadow-xl border border-gray-100">
                                <button onClick={() => saveHighlight(id, "yellow")} className="w-5 h-5 rounded-full bg-yellow-300 hover:scale-110 transition-transform" />
                                <button onClick={() => saveHighlight(id, "pink")} className="w-5 h-5 rounded-full bg-pink-300 hover:scale-110 transition-transform" />
                                <button onClick={() => saveHighlight(id, "green")} className="w-5 h-5 rounded-full bg-green-300 hover:scale-110 transition-transform" />
                                <button onClick={() => saveHighlight(id, "blue")} className="w-5 h-5 rounded-full bg-blue-300 hover:scale-110 transition-transform" />
                              </div>
                            </div>
                          </div>
                          
                          <button 
                            onClick={() => {
                              const url = `${window.location.origin}/biblia?book=${book.id}&chapter=${chapter}&verse=${v.verse}`;
                              setQrData({ url, title: `${book.name} ${chapter}:${v.verse}`, text: v.text });
                            }}
                            className="p-2 rounded-full text-[#A09B92] hover:bg-[#F5F0E6] hover:text-[#A6801C] transition-colors"
                            title="Compartir QR"
                          >
                            <QrCode size={16} />
                          </button>
                          <div className="relative">
                            <button 
                              onClick={() => setShowCopyMenu(showCopyMenu === v.verse ? null : v.verse)}
                              className="p-2 rounded-full text-[#A09B92] hover:bg-[#F5F0E6] hover:text-[#A6801C] transition-colors"
                              title="Copiar"
                            >
                              {copied === v.verse ? <CheckCircle2 size={16} className="text-green-500" /> : <Copy size={16} />}
                            </button>
                            {showCopyMenu === v.verse && (
                              <div className="absolute top-full right-0 pt-2 z-50">
                                <div className="bg-white rounded-xl shadow-2xl border border-gray-200 p-3 min-w-[200px]">
                                  <p className="text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-2">Copiar Versículos</p>
                                  <button onClick={() => handleCopyMultiple(v, v.verse)} className="w-full text-left px-3 py-2 text-[13px] font-sans text-gray-700 hover:bg-gray-50 rounded-lg transition-colors">
                                    Solo el versículo {v.verse}
                                  </button>
                                  <div className="mt-2 pt-2 border-t border-gray-100">
                                    <p className="text-[11px] text-gray-400 mb-2">Copiar desde el {v.verse} hasta:</p>
                                    <div className="flex gap-2">
                                      <input type="number" min={v.verse} max={verses.length} value={copyEndVerse || ''} onChange={e => setCopyEndVerse(e.target.value)} placeholder="Versículo" className="flex-1 px-2 py-1 text-[13px] border rounded" />
                                      <button onClick={() => handleCopyMultiple(v, copyEndVerse)} disabled={!copyEndVerse} className="bg-ndfm-gold text-white px-3 py-1 rounded font-bold text-[12px] disabled:opacity-50">OK</button>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )}

              {/* Navigation Footer */}
              <div className="mt-16 pt-8 border-t border-[#E0D6C2]/50 flex items-center justify-between max-w-[800px] mx-auto flex-wrap gap-4">
                <button 
                  disabled={chapter === 1 || loading}
                  onClick={() => { setChapter(c => Math.max(1, c - 1)); setVerses([]); window.scrollTo({ top: 300, behavior: 'smooth' }); }}
                  className="font-sans font-bold text-[12px] md:text-[13px] text-[#A6801C] uppercase tracking-wider flex items-center gap-1.5 md:gap-2 hover:opacity-70 disabled:opacity-30 transition-opacity"
                >
                  <ChevronRight size={18} className="rotate-180" /> <span className="hidden sm:inline">Anterior</span>
                </button>
                
                <div className="flex flex-col items-center gap-2">
                  <div className="flex items-center gap-2 text-[#A09B92] mb-1">
                    <Info size={16} />
                    <span className="font-serif italic text-[12px] md:text-[14px]">Selecciona un versículo para interactuar</span>
                  </div>
                  <button 
                    onClick={async () => {
                      try {
                        confetti({ particleCount: 150, spread: 80, origin: { y: 0.6 }, colors: ['#D1AB5C', '#ffffff', '#A6801C'] });
                        const me = await base44.auth.me();
                        if (me) {
                          await base44.auth.updateMe({ points: (me.points || 0) + 5 });
                          alert("¡Capítulo completado! Has ganado 5 Puntos de Fe. 🌱");
                        } else {
                          alert("¡Capítulo completado! Inicia sesión para ganar puntos de fe por tu lectura.");
                        }
                      } catch (e) {
                        alert("Error al registrar lectura.");
                      }
                    }}
                    className="font-sans font-bold text-[11px] uppercase tracking-wider bg-[#D1AB5C]/10 text-[#A6801C] border border-[#D1AB5C]/30 px-5 py-2.5 rounded-full hover:bg-[#D1AB5C] hover:text-white transition-colors flex items-center gap-2"
                  >
                    <CheckCircle2 size={16} /> Marcar como Leído (+5 Pts)
                  </button>
                </div>

                <button 
                  disabled={chapter === book.chapters || loading}
                  onClick={() => { setChapter(c => Math.min(book.chapters, c + 1)); setVerses([]); window.scrollTo({ top: 300, behavior: 'smooth' }); }}
                  className="font-sans font-bold text-[12px] md:text-[13px] text-[#A6801C] uppercase tracking-wider flex items-center gap-1.5 md:gap-2 hover:opacity-70 disabled:opacity-30 transition-opacity"
                >
                  <span className="hidden sm:inline">Siguiente</span> <ChevronRight size={18} />
                </button>
              </div>

            </div>
          </div>

        </div>
      </div>

      {qrData && (
        <div className="fixed inset-0 z-[200] bg-[rgba(0,0,0,0.85)] flex items-center justify-center p-6 backdrop-blur-sm" onClick={() => setQrData(null)}>
          <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.3)] rounded-3xl p-8 max-w-[400px] w-full text-center shadow-2xl overflow-hidden relative" onClick={e => e.stopPropagation()}>
            <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=600&q=80')] bg-cover opacity-10 mix-blend-overlay"></div>
            <h3 className="font-serif font-black text-ndfm-gold text-[22px] mb-2 relative z-10">{qrData.title}</h3>
            <p className="font-serif text-[16px] text-white/90 mb-6 italic relative z-10">"{qrData.text}"</p>
            <div className="bg-white p-4 rounded-2xl inline-block mx-auto mb-6 shadow-lg relative z-10">
              <img src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(qrData.url)}`} alt="QR" className="w-[180px] h-[180px] object-contain" />
            </div>
            <div className="flex flex-col gap-3 relative z-10">
              <button onClick={() => { navigator.clipboard.writeText(qrData.url); alert("Enlace copiado al portapapeles"); }} className="w-full bg-ndfm-gold text-ndfm-dark hover:bg-ndfm-gold-light font-sans font-bold text-[13px] py-3 rounded-full transition-all shadow-gold">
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