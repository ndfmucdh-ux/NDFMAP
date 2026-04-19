import React, { useState, useEffect, useRef } from "react";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import MobileHeader from "../components/MobileHeader";
import { BookOpen, Copy, CheckCircle2, Star, Highlighter, ChevronDown, ChevronRight, Info, ArrowRight, Loader2, List, QrCode, Bookmark, MessageSquare, Plus, X, Share2, Sun, Moon, ArrowLeftRight, Link2, Languages, Image } from "lucide-react";
import ReadingControls from "../components/bible/ReadingControls";
import VerseOfTheDay from "../components/bible/VerseOfTheDay";
import PersonalReadingPlan from "../components/bible/PersonalReadingPlan";
import VersionCompare from "../components/bible/VersionCompare";
// Select removed — version selector now uses custom buttons
import { useNavigate } from "react-router-dom";
import EditableHeader from "../components/EditableHeader";
import { base44 } from "@/api/base44Client";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import FavoriteVersesPanel from "../components/FavoriteVersesPanel";
import OfflineDownload, { getOfflineChapter } from "../components/bible/OfflineDownload";
import InsightTriggerButton from "../components/insights/InsightTriggerButton";
import BibleHeroVerse from "../components/bible/BibleHeroVerse";
import BibleReadingStreak from "../components/bible/BibleReadingStreak";
import BibleLifeTopics from "../components/bible/BibleLifeTopics";
import BibleGuidedPrayer from "../components/bible/BibleGuidedPrayer";
import BibleDailyChallenges from "../components/bible/BibleDailyChallenges";
import BibleFloatingCTA from "../components/bible/BibleFloatingCTA";
import BibleVerseExplainer from "../components/bible/BibleVerseExplainer";
import BibleVerseReactions from "../components/bible/BibleVerseReactions";
import BibleContinueReading, { saveLastRead } from "../components/bible/BibleContinueReading";
import BibleSearch from "../components/bible/BibleSearch";
import BibleChapterSummary from "../components/bible/BibleChapterSummary";
import BibleReadingProgress, { markChapterRead } from "../components/bible/BibleReadingProgress";
import BibleCrossReferences from "../components/bible/BibleCrossReferences";
import BibleAudioPlayer from "../components/bible/BibleAudioPlayer";
import BibleBookmarkCategories from "../components/bible/BibleBookmarkCategories";
import BibleWordStudy from "../components/bible/BibleWordStudy";
import BibleReadingTimer from "../components/bible/BibleReadingTimer";
import BibleVerseImageCreator from "../components/bible/BibleVerseImageCreator";
import BibleMoodSelector from "../components/bible/BibleMoodSelector";
import BibleGrowthDashboard from "../components/bible/BibleGrowthDashboard";
import BibleMapExplorer from "../components/bible/BibleMapExplorer";
import BibleSocialStudy from "../components/bible/BibleSocialStudy";
import BibleQuiz from "../components/bible/BibleQuiz";
import BibleVerseMemorizer from "../components/bible/BibleVerseMemorizer";
import BibleImmersiveMode from "../components/bible/BibleImmersiveMode";
import PrayerJournal from "../components/bible/PrayerJournal";
import BibleKeys from "../components/bible/BibleKeys";

const VERSIONS = [
  { id: "RV1960", name: "Reina Valera 1960 (RV1960)", lang: "es" },
  { id: "NVI", name: "Nueva Versión Int. (NVI)", lang: "es" },

  { id: "LBLA", name: "Biblia de las Américas", lang: "es" },
  { id: "PDT", name: "Palabra de Dios para Todos", lang: "es" },
  { id: "KJV", name: "King James Version (KJV)", lang: "en" },
  { id: "AMP", name: "Amplified Bible (AMP)", lang: "en" },
  { id: "NIV", name: "New International Version (NIV)", lang: "en" },
  { id: "ESV", name: "English Standard Version", lang: "en" },
  { id: "NASB", name: "New American Standard", lang: "en" },
  { id: "NLT", name: "New Living Translation", lang: "en" },
];

const BOOKS = [
  { id: 1, name: "Génesis", chapters: 50 },
  { id: 2, name: "Éxodo", chapters: 40 },
  { id: 3, name: "Levítico", chapters: 27 },
  { id: 4, name: "Números", chapters: 36 },
  { id: 5, name: "Deuteronomio", chapters: 34 },
  { id: 6, name: "Josué", chapters: 24 },
  { id: 7, name: "Jueces", chapters: 21 },
  { id: 8, name: "Rut", chapters: 4 },
  { id: 9, name: "1 Samuel", chapters: 31 },
  { id: 10, name: "2 Samuel", chapters: 24 },
  { id: 11, name: "1 Reyes", chapters: 22 },
  { id: 12, name: "2 Reyes", chapters: 25 },
  { id: 13, name: "1 Crónicas", chapters: 29 },
  { id: 14, name: "2 Crónicas", chapters: 36 },
  { id: 15, name: "Esdras", chapters: 10 },
  { id: 16, name: "Nehemías", chapters: 13 },
  { id: 17, name: "Ester", chapters: 10 },
  { id: 18, name: "Job", chapters: 42 },
  { id: 19, name: "Salmos", chapters: 150 },
  { id: 20, name: "Proverbios", chapters: 31 },
  { id: 21, name: "Eclesiastés", chapters: 12 },
  { id: 22, name: "Cantares", chapters: 8 },
  { id: 23, name: "Isaías", chapters: 66 },
  { id: 24, name: "Jeremías", chapters: 52 },
  { id: 25, name: "Lamentaciones", chapters: 5 },
  { id: 26, name: "Ezequiel", chapters: 48 },
  { id: 27, name: "Daniel", chapters: 12 },
  { id: 28, name: "Oseas", chapters: 14 },
  { id: 29, name: "Joel", chapters: 3 },
  { id: 30, name: "Amós", chapters: 9 },
  { id: 31, name: "Abdías", chapters: 1 },
  { id: 32, name: "Jonás", chapters: 4 },
  { id: 33, name: "Miqueas", chapters: 7 },
  { id: 34, name: "Nahúm", chapters: 3 },
  { id: 35, name: "Habacuc", chapters: 3 },
  { id: 36, name: "Sofonías", chapters: 3 },
  { id: 37, name: "Hageo", chapters: 2 },
  { id: 38, name: "Zacarías", chapters: 14 },
  { id: 39, name: "Malaquías", chapters: 4 },
  { id: 40, name: "Mateo", chapters: 28 },
  { id: 41, name: "Marcos", chapters: 16 },
  { id: 42, name: "Lucas", chapters: 24 },
  { id: 43, name: "Juan", chapters: 21 },
  { id: 44, name: "Hechos", chapters: 28 },
  { id: 45, name: "Romanos", chapters: 16 },
  { id: 46, name: "1 Corintios", chapters: 16 },
  { id: 47, name: "2 Corintios", chapters: 13 },
  { id: 48, name: "Gálatas", chapters: 6 },
  { id: 49, name: "Efesios", chapters: 6 },
  { id: 50, name: "Filipenses", chapters: 4 },
  { id: 51, name: "Colosenses", chapters: 4 },
  { id: 52, name: "1 Tesalonicenses", chapters: 5 },
  { id: 53, name: "2 Tesalonicenses", chapters: 3 },
  { id: 54, name: "1 Timoteo", chapters: 6 },
  { id: 55, name: "2 Timoteo", chapters: 4 },
  { id: 56, name: "Tito", chapters: 3 },
  { id: 57, name: "Filemón", chapters: 1 },
  { id: 58, name: "Hebreos", chapters: 13 },
  { id: 59, name: "Santiago", chapters: 5 },
  { id: 60, name: "1 Pedro", chapters: 5 },
  { id: 61, name: "2 Pedro", chapters: 3 },
  { id: 62, name: "1 Juan", chapters: 5 },
  { id: 63, name: "2 Juan", chapters: 1 },
  { id: 64, name: "3 Juan", chapters: 1 },
  { id: 65, name: "Judas", chapters: 1 },
  { id: 66, name: "Apocalipsis", chapters: 22 },
];

export default function BibliaPage() {
  const navigate = useNavigate();
  const [version, setVersion] = useState("RV1960");
  const [book, setBook] = useState(BOOKS[0]);
  const [chapter, setChapter] = useState(1);
  const [verses, setVerses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [themeMode, setThemeMode] = useState(() => localStorage.getItem("ndfm_bible_theme") || "light");
  const [fontSize, setFontSize] = useState(() => parseInt(localStorage.getItem("ndfm_bible_fontsize") || "20"));
  
  useEffect(() => {
    localStorage.setItem("ndfm_bible_theme", themeMode);
  }, [themeMode]);
  
  useEffect(() => {
    localStorage.setItem("ndfm_bible_fontsize", String(fontSize));
  }, [fontSize]);
  
  const [activeSidebarTab, setActiveSidebarTab] = useState("read"); // read, saved, notes
  
  const [showBooks, setShowBooks] = useState(false);
  const [showChapters, setShowChapters] = useState(false);
  const [showVersesSelector, setShowVersesSelector] = useState(false);
  
  const [highlighted, setHighlighted] = useState({});
  const [savedVerses, setSavedVerses] = useState([]); // List of bookmarked verses
  const [personalNotes, setPersonalNotes] = useState([]); // List of notes
  
  const [copied, setCopied] = useState(null);
  const [qrData, setQrData] = useState(null);
  
  // Note modal state
  const [noteForm, setNoteForm] = useState(null); // { verse: '1', text: '' }
  
  // Compare versions state
  const [compareVerse, setCompareVerse] = useState(null); // { verseNum }

  // AI Explainer state
  const [explainVerse, setExplainVerse] = useState(null); // { verseNum, text }

  // Cross-references state
  const [crossRefVerse, setCrossRefVerse] = useState(null); // { verseNum, text }

  // Word study state
  const [wordStudyVerse, setWordStudyVerse] = useState(null); // { verseNum, text }

  // Verse image creator state
  const [imageVerse, setImageVerse] = useState(null); // { verseNum, text }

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

    const loadData = async () => {
      try {
        const me = await base44.auth.me();
        if (me) {
          if (me.bible_highlights) setHighlighted(JSON.parse(me.bible_highlights));
          if (me.bible_saved) setSavedVerses(JSON.parse(me.bible_saved));
          
          // Load Notes
          const nts = await base44.entities.NotaBiblica.filter({ user_email: me.email }, "-date", 100);
          setPersonalNotes(nts);
        } else {
          const savedH = localStorage.getItem("ndfm_bible_highlights");
          if (savedH) setHighlighted(JSON.parse(savedH));
          const savedV = localStorage.getItem("ndfm_bible_saved");
          if (savedV) setSavedVerses(JSON.parse(savedV));
        }
      } catch(e) {}
    };
    loadData();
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

  const toggleSaveVerse = async (verseObj) => {
    const id = `${version}-${book.id}-${chapter}-${verseObj.verse}`;
    let newSaved = [...savedVerses];
    
    if (newSaved.find(s => s.id === id)) {
      newSaved = newSaved.filter(s => s.id !== id);
    } else {
      newSaved.push({ id, bookId: book.id, chapter, verseNum: verseObj.verse, text: verseObj.text, version, bookName: book.name });
    }
    
    setSavedVerses(newSaved);
    try {
      const me = await base44.auth.me();
      if (me) await base44.auth.updateMe({ bible_saved: JSON.stringify(newSaved) });
      else localStorage.setItem("ndfm_bible_saved", JSON.stringify(newSaved));
    } catch(e) {}
  };

  const handleSaveNote = async () => {
    if (!noteForm || !noteForm.text.trim()) return;
    try {
      const me = await base44.auth.me();
      if (!me) {
        alert("Debes iniciar sesión para guardar notas personales.");
        return;
      }
      
      const newNote = await base44.entities.NotaBiblica.create({
        user_email: me.email,
        book_id: book.id,
        chapter: chapter,
        verse: String(noteForm.verse),
        text: String(noteForm.text),
        date: new Date().toISOString()
      });
      
      setPersonalNotes([newNote, ...personalNotes]);
      setNoteForm(null);
    } catch(e) { alert("Error al guardar nota"); }
  };

  const deleteNote = async (id) => {
    if (!confirm("¿Eliminar esta nota?")) return;
    await base44.entities.NotaBiblica.delete(id);
    setPersonalNotes(personalNotes.filter(n => n.id !== id));
  };

  const handleShareModal = (startVerseObj, endVerseNum) => {
    const vStart = parseInt(startVerseObj.verse);
    const vEnd = parseInt(endVerseNum);
    if (isNaN(vStart) || isNaN(vEnd)) return;
    
    const minV = Math.min(vStart, vEnd);
    const maxV = Math.max(vStart, vEnd);
    
    const versesToShare = verses.filter(v => parseInt(v.verse) >= minV && parseInt(v.verse) <= maxV);
    const fullText = versesToShare.map(v => `${v.verse} ${v.text}`).join("\n");
    const reference = `${book.name} ${chapter}:${minV}${minV !== maxV ? `-${maxV}` : ""} (${version})`;
    
    setQrData({
      title: reference,
      text: fullText.length > 120 ? fullText.substring(0, 120) + '...' : fullText,
      fullText: fullText,
      url: `${window.location.origin}/biblia?book=${book.id}&chapter=${chapter}`
    });
    
    setShowCopyMenu(null);
    setCopyEndVerse(null);
  };

  const pressTimer = useRef(null);
  const handleTouchStart = (v) => {
    pressTimer.current = setTimeout(() => {
      handleShareModal(v, v.verse);
      if (window.navigator && window.navigator.vibrate) window.navigator.vibrate(50);
    }, 600);
  };
  const handleTouchEnd = () => {
    if (pressTimer.current) clearTimeout(pressTimer.current);
  };

  useEffect(() => {
    const fetchChapter = async () => {
      setLoading(true);
      try {
        // Try offline first
        const offlineData = getOfflineChapter(version, book.id, chapter);
        if (offlineData) {
          setVerses(offlineData);
          setLoading(false);
          return;
        }

        const response = await fetch(`https://bolls.life/get-text/${version}/${book.id}/${chapter}/`);
        if (response.ok) {
          const data = await response.json();
          const cleanedData = data.map(v => {
            let txt = v.text.replace(/<h[1-6][^>]*>.*?<\/h[1-6]>/gi, '').replace(/<[^>]+>/g, '').trim();
            const verseStr = String(v.verse);
            if (txt.startsWith(verseStr + ' ') || txt.startsWith(verseStr + '\u00a0')) {
              txt = txt.slice(verseStr.length).trim();
            }
            return { ...v, text: txt, verse: String(v.verse) };
          });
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
    // Save last read position
    saveLastRead(book.id, book.name, chapter, version);
  }, [version, book.id, chapter]);

  const scrollToVerse = (verseNum) => {
    setShowVersesSelector(false);
    const el = verseRefs.current[verseNum];
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };
  
  const isDark = themeMode === "dark";
  const bgMain = isDark ? "bg-[#171411]" : "bg-[#FAF8F5]";
  const textMain = isDark ? "text-[#E0D6C2]" : "text-[#2E2A25]";
  const bgCard = isDark ? "bg-[#211F1A] border-[#D1AB5C]/20" : "bg-white border-[#E0D6C2]/30";
  const bgInput = isDark ? "bg-[#1C1916] border-[#D1AB5C]/30 text-white" : "bg-[#F5F0E6] border-[#E0D6C2] text-[#2E2A25]";
  const verseHover = isDark ? "hover:bg-[#2A261F]" : "hover:bg-[#F9F7F2]";

  return (
    <div className={`${bgMain} min-h-screen font-serif ${textMain} transition-colors duration-500`}>
      <Nav />
      
      {/* Hero Header */}
      <MobileHeader title="Biblia Interactiva" />
      <div className="relative bg-ndfm-deeper py-20 pt-28 lg:py-28 lg:pt-36 px-6 text-center overflow-hidden">
        <div className="relative z-10 max-w-[680px] mx-auto hidden lg:block mb-4">
          <BackButton />
        </div>
        <EditableHeader 
          pageId="bibliapage"
          icon={BookOpen}
          defaultTag="Las Escrituras del Padre"
          defaultTitle="Biblia Interactiva"
          defaultSubtitle="Sumérgete en las escrituras, resalta lo que te hable, guarda tus favoritos y toma notas directamente sobre la Palabra."
          defaultImage="https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=1600&q=80"
        />
        <div className="relative z-10 max-w-[680px] mx-auto mt-6 flex justify-center gap-3">
          <button onClick={() => setThemeMode(isDark ? "light" : "dark")} className="flex items-center gap-2 bg-gradient-to-r from-white/10 to-white/5 backdrop-blur-md border border-ndfm-gold/30 px-5 py-2.5 rounded-full text-white font-sans text-[12px] font-bold hover:from-ndfm-gold/20 hover:to-amber-500/10 hover:border-ndfm-gold/50 transition-all shadow-[0_0_15px_rgba(209,171,92,0.15)]">
            {isDark ? <Sun size={14} className="text-ndfm-gold" /> : <Moon size={14} className="text-ndfm-gold" />}
            {isDark ? "Modo Claro" : "Modo Oscuro"}
          </button>
          <ReadingControls fontSize={fontSize} setFontSize={setFontSize} themeMode={themeMode} setThemeMode={setThemeMode} isDark={isDark} />
        </div>
      </div>

      <div className="max-w-[1400px] mx-auto px-4 lg:px-8 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Sidebar - Controls */}
          <div className="lg:col-span-3 space-y-6">
            <div className={`flex gap-1 p-1.5 rounded-2xl relative z-20 ${isDark ? 'bg-gradient-to-r from-[#1E1920] to-[#1C1916] border border-white/8' : 'bg-gray-100 border border-gray-200'}`}>
              <button onClick={() => setActiveSidebarTab("read")} className={`flex-1 py-2.5 font-sans font-bold text-[12px] rounded-xl transition-all ${activeSidebarTab === "read" ? "bg-gradient-to-r from-ndfm-gold to-amber-500 text-ndfm-dark shadow-gold" : isDark ? "text-white/50 hover:text-ndfm-gold hover:bg-white/5" : "text-gray-500 hover:text-ndfm-gold hover:bg-white"}`}>Lectura</button>
              <button onClick={() => setActiveSidebarTab("saved")} className={`flex-1 py-2.5 font-sans font-bold text-[12px] rounded-xl transition-all ${activeSidebarTab === "saved" ? "bg-gradient-to-r from-violet-500 to-purple-500 text-white shadow-lg" : isDark ? "text-white/50 hover:text-violet-400 hover:bg-white/5" : "text-gray-500 hover:text-violet-500 hover:bg-white"}`}>Guardados</button>
              <button onClick={() => setActiveSidebarTab("notes")} className={`flex-1 py-2.5 font-sans font-bold text-[12px] rounded-xl transition-all ${activeSidebarTab === "notes" ? "bg-gradient-to-r from-sky-500 to-blue-500 text-white shadow-lg" : isDark ? "text-white/50 hover:text-sky-400 hover:bg-white/5" : "text-gray-500 hover:text-sky-500 hover:bg-white"}`}>Notas</button>
            </div>

            {activeSidebarTab === "read" && (
              <>
                {/* Bible Search */}
                <BibleSearch
                  version={version}
                  isDark={isDark}
                  bgCard={bgCard}
                  onNavigate={(bId, ch) => {
                    const foundBook = BOOKS.find(b => b.id === bId);
                    if (foundBook) { setBook(foundBook); setChapter(ch); setVerses([]); }
                  }}
                />

                {/* BTX4 External Link */}
                <a href="https://btx4-juan.sociedadbiblicaiberoamericana.net/?standalone=1" target="_blank" rel="noopener noreferrer" className={`flex items-center justify-between w-full p-4 rounded-3xl border ${isDark ? 'bg-gradient-to-r from-ndfm-gold/20 to-transparent border-ndfm-gold/30' : 'bg-gradient-to-r from-[#F5E0AD]/50 to-white border-[#D1AB5C]/30'} hover:scale-[1.02] transition-transform mb-6`}>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-ndfm-gold text-ndfm-dark flex items-center justify-center font-serif font-black shadow-gold shrink-0">B</div>
                    <div className="text-left">
                      <p className={`font-serif font-bold text-[15px] ${isDark ? 'text-white' : 'text-[#2E2A25]'}`}>Biblia Textual (BTX4)</p>
                      <p className={`font-sans text-[11px] ${isDark ? 'text-white/50' : 'text-gray-500'}`}>Versión de Estudio Avanzada</p>
                    </div>
                  </div>
                  <ArrowRight size={18} className="text-ndfm-gold" />
                </a>

                {/* Version Selector */}
                <div className={`rounded-3xl p-6 shadow-[0_8px_30px_rgba(0,0,0,0.04)] border transition-colors ${isDark ? 'bg-gradient-to-br from-[#1E1920] to-[#1C1916] border-sky-500/15 shadow-[0_0_20px_rgba(14,165,233,0.05)]' : 'bg-white border-[#E0D6C2]/30'}`}>
                  <label className="font-sans text-[11px] font-bold text-[#A6801C] uppercase tracking-wider mb-3 block">Traducción</label>
                  <div className="flex flex-wrap gap-1.5">
                    {(() => {
                      const VER_COLORS = [
                        { bg: "from-ndfm-gold/20 to-amber-500/10", border: "border-ndfm-gold/30", text: "text-ndfm-gold" },
                        { bg: "from-sky-500/20 to-blue-500/10", border: "border-sky-400/30", text: "text-sky-400" },
                        { bg: "from-violet-500/20 to-purple-500/10", border: "border-violet-400/30", text: "text-violet-400" },
                        { bg: "from-emerald-500/20 to-teal-500/10", border: "border-emerald-400/30", text: "text-emerald-400" },
                        { bg: "from-rose-500/20 to-pink-500/10", border: "border-rose-400/30", text: "text-rose-400" },
                        { bg: "from-amber-500/20 to-yellow-500/10", border: "border-amber-400/30", text: "text-amber-400" },
                        { bg: "from-indigo-500/20 to-blue-500/10", border: "border-indigo-400/30", text: "text-indigo-400" },
                        { bg: "from-teal-500/20 to-cyan-500/10", border: "border-teal-400/30", text: "text-teal-400" },
                        { bg: "from-fuchsia-500/20 to-pink-500/10", border: "border-fuchsia-400/30", text: "text-fuchsia-400" },
                        { bg: "from-orange-500/20 to-red-500/10", border: "border-orange-400/30", text: "text-orange-400" },
                      ];
                      return VERSIONS.map((v, i) => {
                        const vc = VER_COLORS[i % VER_COLORS.length];
                        return (
                          <button key={v.id} onClick={() => { setVersion(v.id); setVerses([]); }}
                            className={`px-3 py-2 rounded-xl font-sans text-[10px] font-bold transition-all border bg-gradient-to-r ${vc.bg} ${vc.border} ${
                              version === v.id ? `${vc.text} shadow-md ring-1 ring-current/20` : `${vc.text} opacity-50 hover:opacity-100`
                            }`}>
                            {v.id}
                          </button>
                        );
                      });
                    })()}
                  </div>
                </div>

                {/* Navigation (Book/Chapter/Verse) */}
                <div className={`rounded-3xl p-6 shadow-[0_8px_30px_rgba(0,0,0,0.04)] border transition-colors relative z-10 ${isDark ? 'bg-gradient-to-br from-[#1E1920] to-[#1C1916] border-violet-500/15 shadow-[0_0_20px_rgba(139,92,246,0.06)]' : 'bg-white border-violet-200/40 shadow-lg'}`}>
                  <label className="font-sans text-[11px] font-bold text-violet-400 uppercase tracking-wider mb-3 block">Navegación</label>
                  
                  <button 
                    onClick={() => { setShowBooks(!showBooks); setShowChapters(false); setShowVersesSelector(false); }}
                    className={`w-full flex items-center justify-between ${bgInput} hover:border-[#A6801C] font-serif font-bold text-[15px] px-4 py-3 rounded-xl transition-all mb-3`}
                  >
                    {book.name}
                    <ChevronRight size={18} className={`text-violet-400 transition-transform ${showBooks ? 'rotate-90' : ''}`} />
                  </button>
                  
                  <AnimatePresence>
                    {showBooks && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden mb-4">
                        <div className="max-h-[200px] overflow-y-auto pr-2 space-y-1 custom-scrollbar">
                          {BOOKS.map((b, bIdx) => {
                            const BK_COLORS = ["from-violet-500/10 border-violet-500/15", "from-sky-500/10 border-sky-500/15", "from-emerald-500/10 border-emerald-500/15", "from-amber-500/10 border-amber-500/15", "from-rose-500/10 border-rose-500/15"];
                            const bkc = bIdx % BK_COLORS.length;
                            return (
                            <button 
                              key={b.id} 
                              onClick={() => { setBook(b); setChapter(1); setShowBooks(false); setVerses([]); }}
                              className={`w-full text-left px-4 py-2 rounded-lg font-serif text-[14px] transition-colors border ${book.id === b.id ? 'bg-gradient-to-r from-ndfm-gold to-amber-500 text-ndfm-dark font-bold border-ndfm-gold/50' : isDark ? `bg-gradient-to-r ${BK_COLORS[bkc]} to-transparent text-white/70 hover:text-white` : `bg-gradient-to-r ${BK_COLORS[bkc]} to-transparent text-[#4A4641]`}`}
                            >
                              {b.name}
                            </button>
                            );
                          })}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <button 
                    onClick={() => { setShowChapters(!showChapters); setShowBooks(false); setShowVersesSelector(false); }}
                    className={`w-full flex items-center justify-between ${bgInput} hover:border-[#A6801C] font-serif font-bold text-[15px] px-4 py-3 rounded-xl transition-all mb-3`}
                  >
                    Capítulo {chapter}
                    <ChevronRight size={18} className={`text-amber-400 transition-transform ${showChapters ? 'rotate-90' : ''}`} />
                  </button>

                  <AnimatePresence>
                    {showChapters && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden mb-4">
                        <div className="grid grid-cols-6 md:grid-cols-8 lg:grid-cols-5 gap-1.5 max-h-[180px] overflow-y-auto pr-2 custom-scrollbar">
                          {(() => {
                            const CH_COLORS = ["from-violet-500/10 border-violet-500/15", "from-sky-500/10 border-sky-500/15", "from-amber-500/10 border-amber-500/15", "from-emerald-500/10 border-emerald-500/15", "from-rose-500/10 border-rose-500/15", "from-indigo-500/10 border-indigo-500/15"];
                            return Array.from({ length: book.chapters }).map((_, i) => {
                              const cc = CH_COLORS[i % CH_COLORS.length];
                              return (
                                <button key={i} onClick={() => { setChapter(i + 1); setShowChapters(false); setVerses([]); }}
                                  className={`aspect-square flex items-center justify-center rounded-md font-sans font-bold text-[13px] transition-colors border ${chapter === i + 1 ? 'bg-gradient-to-r from-ndfm-gold to-amber-500 text-ndfm-dark shadow-md border-ndfm-gold/50' : isDark ? `bg-gradient-to-br ${cc} to-transparent hover:border-amber-400/30 text-white/80` : `bg-gradient-to-br ${cc} to-transparent text-[#4A4641]`}`}>
                                  {i + 1}
                                </button>
                              );
                            });
                          })()}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <button 
                    onClick={() => { setShowVersesSelector(!showVersesSelector); setShowBooks(false); setShowChapters(false); }}
                    className={`w-full flex items-center justify-between ${bgInput} hover:border-[#A6801C] font-serif font-bold text-[15px] px-4 py-3 rounded-xl transition-all`}
                    disabled={loading || verses.length === 0}
                  >
                    Ir a un Versículo
                    <List size={18} className={`text-sky-400 transition-transform ${showVersesSelector ? 'rotate-180' : ''}`} />
                  </button>

                  <AnimatePresence>
                    {showVersesSelector && !loading && verses.length > 0 && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden mt-3">
                        <div className="grid grid-cols-6 md:grid-cols-8 lg:grid-cols-5 gap-1.5 max-h-[180px] overflow-y-auto pr-2 custom-scrollbar">
                          {(() => {
                            const VS_COLORS = ["from-sky-500/10 border-sky-500/15", "from-teal-500/10 border-teal-500/15", "from-cyan-500/10 border-cyan-500/15", "from-blue-500/10 border-blue-500/15", "from-indigo-500/10 border-indigo-500/15"];
                            return verses.map((v, vi) => {
                              const vc = VS_COLORS[vi % VS_COLORS.length];
                              return (
                                <button key={v.verse} onClick={() => scrollToVerse(v.verse)}
                                  className={`aspect-square flex items-center justify-center rounded-md font-sans font-bold text-[13px] transition-colors border ${isDark ? `bg-gradient-to-br ${vc} to-transparent hover:bg-sky-500 hover:text-white text-white/80` : `bg-gradient-to-br ${vc} to-transparent hover:bg-sky-500 hover:text-white text-[#4A4641]`}`}>
                                  {v.verse}
                                </button>
                              );
                            });
                          })()}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                </div>
              </>
            )}

            {activeSidebarTab === "saved" && (
              <>
                <BibleBookmarkCategories
                  savedVerses={savedVerses}
                  isDark={isDark}
                  bgCard={bgCard}
                  onNavigate={(v) => {
                    const foundBook = BOOKS.find(b => b.id === v.bookId);
                    if (foundBook) { setBook(foundBook); setChapter(v.chapter); if (v.version) setVersion(v.version); setActiveSidebarTab("read"); }
                  }}
                  onRemove={(v) => toggleSaveVerse({ verse: v.verseNum, text: v.text })}
                />
                <FavoriteVersesPanel savedVerses={savedVerses} toggleSaveVerse={toggleSaveVerse} isDark={isDark} bgCard={bgCard} setBook={setBook} setChapter={setChapter} setVersion={setVersion} setActiveSidebarTab={setActiveSidebarTab} BOOKS={BOOKS} />
              </>
            )}

            {activeSidebarTab === "notes" && (
              <>
              <div className={`rounded-3xl p-6 shadow-sm border transition-colors max-h-[60vh] overflow-y-auto custom-scrollbar ${isDark ? 'bg-gradient-to-br from-[#1E1920] to-[#1C1916] border-sky-500/15 shadow-[0_0_20px_rgba(14,165,233,0.06)]' : 'bg-white border-sky-200/40 shadow-lg'}`}>
                <h3 className="font-serif font-bold text-[18px] mb-4 flex items-center gap-2"><MessageSquare size={18} className="text-sky-400"/> Notas Personales</h3>
                {personalNotes.length === 0 ? (
                  <p className="text-[13px] text-gray-500 font-sans">Añade notas en tus versículos mientras lees.</p>
                ) : (
                  <div className="space-y-4">
                    {personalNotes.map(n => {
                      const bName = BOOKS.find(x => x.id === n.book_id)?.name || "Libro";
                      return (
                        <div key={n.id} className={`p-4 rounded-xl border ${isDark ? 'bg-white/5 border-white/10' : 'bg-yellow-50 border-yellow-200'}`}>
                          <div className="flex justify-between items-start mb-2">
                            <span className="font-sans text-[11px] font-bold text-ndfm-gold uppercase tracking-wider">{bName} {n.chapter}:{n.verse}</span>
                            <button onClick={() => deleteNote(n.id)} className="text-red-400 hover:text-red-500"><X size={14}/></button>
                          </div>
                          <p className={`font-sans text-[13px] ${isDark ? 'text-white/80' : 'text-gray-800'}`}>{n.text}</p>
                          <span className="block mt-2 font-sans text-[9px] text-gray-400">{new Date(n.date).toLocaleDateString()}</span>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
              <div className={`rounded-3xl p-6 shadow-sm border transition-colors mt-6 ${isDark ? 'bg-gradient-to-br from-[#1E1920] to-[#1C1916] border-indigo-500/15 shadow-[0_0_20px_rgba(99,102,241,0.06)]' : 'bg-white border-indigo-200/40 shadow-lg'}`}>
                <h3 className="font-serif font-bold text-[15px] mb-3 flex items-center gap-2"><BookOpen size={16} className="text-indigo-400"/> Diccionarios y Concordancia</h3>
                <div className="flex flex-col gap-2.5">
                  <a href="https://www.biblia.es/diccionario-biblico/" target="_blank" rel="noopener noreferrer" className={`flex items-center gap-2 text-[12px] font-sans font-bold hover:text-ndfm-gold transition-colors ${isDark ? 'text-white/70' : 'text-gray-600'}`}>📖 Diccionario Bíblico (Español) →</a>
                  <a href="https://www.gotquestions.org/Espanol/" target="_blank" rel="noopener noreferrer" className={`flex items-center gap-2 text-[12px] font-sans font-bold hover:text-ndfm-gold transition-colors ${isDark ? 'text-white/70' : 'text-gray-600'}`}>❓ Preguntas Bíblicas (Español) →</a>
                  <a href="https://www.biblestudytools.com/dictionary/" target="_blank" rel="noopener noreferrer" className={`flex items-center gap-2 text-[12px] font-sans font-bold hover:text-ndfm-gold transition-colors ${isDark ? 'text-white/70' : 'text-gray-600'}`}>📘 Bible Dictionary (English) →</a>
                  <a href="https://biblesdk.com/docs" target="_blank" rel="noopener noreferrer" className={`flex items-center gap-2 text-[12px] font-sans font-bold hover:text-ndfm-gold transition-colors ${isDark ? 'text-white/70' : 'text-gray-600'}`}>🔍 Strong's Concordance (English) →</a>
                </div>
              </div>
              </>
            )}

            {/* Bible Map Explorer - Step 7 */}
            <BibleMapExplorer isDark={isDark} bgCard={bgCard} />

            {/* Reading Timer */}
            <BibleReadingTimer isDark={isDark} bgCard={bgCard} />

            {/* Daily Challenges */}
            <BibleDailyChallenges isDark={isDark} bgCard={bgCard} />

            {/* Guided Prayer */}
            <BibleGuidedPrayer isDark={isDark} bgCard={bgCard} />

            {/* Offline Download */}
            <OfflineDownload version={version} isDark={isDark} bgCard={bgCard} />

            {/* Verse of the Day */}
            <VerseOfTheDay isDark={isDark} bgCard={bgCard} />

            {/* Personal Reading Plan */}
            <PersonalReadingPlan
              isDark={isDark}
              bgCard={bgCard}
              bgInput={bgInput}
              BOOKS={BOOKS}
              onNavigate={(bk, ch) => { setBook(bk); setChapter(ch); setActiveSidebarTab("read"); }}
            />
          </div>

          {/* Main Reading Area */}
          <div className="lg:col-span-9">
            {/* Continue Reading Banner */}
            <BibleContinueReading
              currentBookId={book.id}
              currentChapter={chapter}
              isDark={isDark}
              bgCard={bgCard}
              onNavigate={(bId, ch, ver) => {
                const foundBook = BOOKS.find(b => b.id === bId);
                if (foundBook) { setBook(foundBook); setChapter(ch); if (ver) setVersion(ver); setVerses([]); }
              }}
            />

            {/* Hero Verse Carousel */}
            <BibleHeroVerse />

            {/* Reading Streak Stats */}
            <BibleReadingStreak isDark={isDark} bgCard={bgCard} />

            {/* Reading Progress */}
            <BibleReadingProgress isDark={isDark} bgCard={bgCard} />

            {/* How are you feeling today? */}
            <BibleMoodSelector isDark={isDark} bgCard={bgCard} />

            {/* AI Growth Dashboard */}
            <BibleGrowthDashboard isDark={isDark} bgCard={bgCard} />

            {/* Bible for Real Life — Youth Topics */}
            <BibleLifeTopics isDark={isDark} bgCard={bgCard} />

            <div className={`rounded-[2.5rem] p-6 md:p-14 shadow-2xl border min-h-[70vh] transition-colors relative ${isDark ? 'bg-gradient-to-br from-[#1E1920] via-[#1C1916] to-[#171411] border-ndfm-gold/15 shadow-[0_0_40px_rgba(209,171,92,0.06)]' : 'bg-white border-[#E0D6C2]/30 shadow-lg'}`}>
              
              <div className="text-center mb-10">
                <h2 className="font-serif font-black text-[36px] md:text-[56px] leading-none mb-4">{book.name} {chapter}</h2>
                <div className="w-16 h-1 bg-[#D1AB5C] mx-auto rounded-full" />
              </div>

              {/* Audio Player + AI Chapter Summary + Immersive Mode */}
              {!loading && verses.length > 0 && (
                <div className="flex flex-col items-center gap-3 mb-6">
                  <div className="flex gap-3 flex-wrap justify-center">
                    <BibleAudioPlayer bookName={book.name} chapter={chapter} verses={verses} isDark={isDark} />
                    <BibleImmersiveMode verses={verses} bookName={book.name} chapter={chapter} totalChapters={book.chapters} onChapterChange={(ch) => { setChapter(ch); setVerses([]); }} isDark={isDark} />
                  </div>
                  <BibleChapterSummary bookName={book.name} chapter={chapter} verses={verses} isDark={isDark} />
                </div>
              )}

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
                <div id="bible-reading-area" className="max-w-[800px] mx-auto space-y-2">
                  {verses.map((v) => {
                    const id = `${version}-${book.id}-${chapter}-${v.verse}`;
                    const hlColor = highlighted[id];
                    const isHigh = !!hlColor;
                    const isSaved = !!savedVerses.find(s => s.id === id);
                    const noteCount = personalNotes.filter(n => n.book_id === book.id && n.chapter === chapter && n.verse === v.verse).length;
                    
                    const colorStyles = isDark ? {
                      yellow: 'bg-yellow-900/30 border-yellow-500/30 text-yellow-100',
                      pink: 'bg-pink-900/30 border-pink-500/30 text-pink-100',
                      green: 'bg-green-900/30 border-green-500/30 text-green-100',
                      blue: 'bg-blue-900/30 border-blue-500/30 text-blue-100',
                    } : {
                      yellow: 'bg-[#FEF9E6] border-[#F5E0AD] text-[#5C4A26]',
                      pink: 'bg-pink-50 border-pink-200 text-pink-900',
                      green: 'bg-green-50 border-green-200 text-green-900',
                      blue: 'bg-blue-50 border-blue-200 text-blue-900',
                    };
                    
                    const currentStyle = isHigh ? colorStyles[hlColor] : `${verseHover} border-transparent ${textMain}`;
                    
                    return (
                      <motion.div 
                        layout
                        key={v.verse}
                        ref={el => verseRefs.current[v.verse] = el}
                        className={`relative group rounded-xl p-3 md:px-5 transition-all duration-300 border ${currentStyle} select-none`}
                        onTouchStart={() => handleTouchStart(v)}
                        onTouchEnd={handleTouchEnd}
                        onTouchMove={handleTouchEnd}
                      >
                        <div className="flex gap-3 md:gap-4 items-start">
                          <span className={`font-sans font-bold text-[12px] pt-[3px] md:pt-1 w-5 md:w-6 text-right shrink-0 ${isHigh ? '' : 'text-[#A09B92]'}`}>
                            {v.verse}
                          </span>
                          <div className="flex-1">
                            <p className={`font-serif leading-relaxed ${isHigh ? 'font-medium' : ''}`} style={{ fontSize: `${fontSize}px` }}>
                              {v.text}
                            </p>
                            
                            {/* Verse Reactions */}
                            <BibleVerseReactions verseKey={id} isDark={isDark} />

                            {/* In-line Mini Notes display */}
                            {noteCount > 0 && (
                              <div className="mt-3 flex gap-2 flex-wrap">
                                {personalNotes.filter(n => n.book_id === book.id && n.chapter === chapter && n.verse === v.verse).map((n, i) => (
                                  <div key={i} className="group/note relative">
                                    <button className={`p-1.5 rounded-full ${isDark ? 'bg-yellow-900/30 text-yellow-500' : 'bg-yellow-100 text-yellow-600'} hover:bg-yellow-500 hover:text-white transition-colors cursor-pointer`}>
                                      <MessageSquare size={14} />
                                    </button>
                                    <div className={`absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-[250px] p-3 rounded-xl opacity-0 invisible group-hover/note:opacity-100 group-hover/note:visible transition-all z-50 ${isDark ? 'bg-[#2A261F] border border-[#D1AB5C]/30 text-white/90 shadow-xl' : 'bg-white border border-gray-200 text-gray-800 shadow-lg'}`}>
                                      <p className="text-[13px] font-sans leading-relaxed whitespace-pre-wrap">{n.text}</p>
                                      <div className="absolute top-full left-1/2 -translate-x-1/2 border-8 border-transparent" style={{ borderTopColor: isDark ? '#2A261F' : '#ffffff' }}></div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Interactive Floating Menu */}
                        <div className={`absolute right-4 top-2 flex items-center gap-1 transition-opacity ${isDark ? 'bg-[#211F1A] border-[#D1AB5C]/30' : 'bg-white border-[#E0D6C2]'} shadow-lg rounded-full px-2 py-1 border ${showCopyMenu === v.verse ? 'opacity-100 z-50' : 'opacity-0 group-hover:opacity-100 focus-within:opacity-100 hover:opacity-100 z-10'}`}>
                          <div className="group/colors relative flex items-center">
                            <button onClick={() => saveHighlight(id, "yellow")} className="p-2 rounded-full transition-colors text-[#A09B92] hover:bg-ndfm-gold/10 hover:text-ndfm-gold" title="Resaltar">
                              <Highlighter size={16} />
                            </button>
                            <div className={`absolute bottom-full right-0 pb-2 hidden group-hover/colors:flex hover:flex flex-col items-end`}>
                              <div className={`flex gap-1 p-2 rounded-full shadow-xl border ${isDark ? 'bg-[#2A261F] border-[#D1AB5C]/30' : 'bg-white border-gray-100'}`}>
                                <button onClick={() => saveHighlight(id, "yellow")} className="w-5 h-5 rounded-full bg-yellow-300 hover:scale-110 transition-transform" />
                                <button onClick={() => saveHighlight(id, "pink")} className="w-5 h-5 rounded-full bg-pink-300 hover:scale-110 transition-transform" />
                                <button onClick={() => saveHighlight(id, "green")} className="w-5 h-5 rounded-full bg-green-300 hover:scale-110 transition-transform" />
                                <button onClick={() => saveHighlight(id, "blue")} className="w-5 h-5 rounded-full bg-blue-300 hover:scale-110 transition-transform" />
                              </div>
                            </div>
                          </div>
                          
                          <button onClick={() => toggleSaveVerse(v)} className={`p-2 rounded-full transition-colors ${isSaved ? 'text-ndfm-gold' : 'text-[#A09B92] hover:bg-ndfm-gold/10 hover:text-ndfm-gold'}`} title="Guardar a favoritos">
                            <Bookmark size={16} className={isSaved ? "fill-current" : ""} />
                          </button>
                          
                          <button onClick={() => setNoteForm(noteForm?.verse === v.verse ? null : {verse: v.verse, text: ''})} className={`p-2 rounded-full transition-colors text-[#A09B92] hover:bg-ndfm-gold/10 hover:text-ndfm-gold ${noteForm?.verse === v.verse ? 'bg-ndfm-gold/20 text-ndfm-gold' : ''}`} title="Añadir nota">
                             <MessageSquare size={16} />
                          </button>

                          <button onClick={() => setCompareVerse({ verseNum: v.verse })} className="p-2 rounded-full transition-colors text-[#A09B92] hover:bg-ndfm-gold/10 hover:text-ndfm-gold" title="Comparar versiones">
                            <ArrowLeftRight size={16} />
                          </button>

                          <button onClick={() => setExplainVerse({ verseNum: v.verse, text: v.text })} className="p-2 rounded-full transition-colors text-[#A09B92] hover:bg-purple-500/10 hover:text-purple-400" title="Explicación IA">
                            <Info size={16} />
                          </button>

                          <button onClick={() => setCrossRefVerse({ verseNum: v.verse, text: v.text })} className="p-2 rounded-full transition-colors text-[#A09B92] hover:bg-cyan-500/10 hover:text-cyan-400" title="Referencias cruzadas">
                            <Link2 size={16} />
                          </button>

                          <button onClick={() => setWordStudyVerse({ verseNum: v.verse, text: v.text })} className="p-2 rounded-full transition-colors text-[#A09B92] hover:bg-violet-500/10 hover:text-violet-400" title="Estudio de palabras">
                            <Languages size={16} />
                          </button>

                          <button onClick={() => setImageVerse({ verseNum: v.verse, text: v.text })} className="p-2 rounded-full transition-colors text-[#A09B92] hover:bg-fuchsia-500/10 hover:text-fuchsia-400" title="Crear imagen">
                            <Image size={16} />
                          </button>

                          <div className="relative">
                            <button onClick={() => setShowCopyMenu(showCopyMenu === v.verse ? null : v.verse)} className="p-2 rounded-full text-[#A09B92] hover:bg-ndfm-gold/10 hover:text-ndfm-gold transition-colors" title="Compartir/Copiar">
                              <Share2 size={16} />
                            </button>
                            {showCopyMenu === v.verse && (
                              <div className="absolute top-full right-0 pt-2 z-50">
                                <div className={`${isDark ? 'bg-[#2A261F] border-white/10' : 'bg-white border-gray-200'} rounded-xl shadow-2xl border p-3 min-w-[200px]`}>
                                  <p className="text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-2">Compartir o Copiar</p>
                                  <button onClick={() => handleShareModal(v, v.verse)} className={`w-full text-left px-3 py-2 text-[13px] font-sans rounded-lg transition-colors ${isDark ? 'text-white/80 hover:bg-white/10' : 'text-gray-700 hover:bg-gray-50'}`}>
                                    Solo el versículo {v.verse}
                                  </button>
                                  <div className={`mt-2 pt-2 border-t ${isDark ? 'border-white/10' : 'border-gray-100'}`}>
                                    <p className="text-[11px] text-gray-400 mb-2">Hasta el versículo:</p>
                                    <div className="flex gap-2">
                                      <select
                                        value={copyEndVerse || ''}
                                        onChange={e => setCopyEndVerse(e.target.value)}
                                        className={`flex-1 px-2 py-1.5 text-[13px] border rounded-lg ${isDark ? 'bg-black/50 border-white/20 text-white' : 'bg-white border-gray-200'}`}
                                      >
                                        <option value="">Versículo...</option>
                                        {verses
                                          .filter(vv => parseInt(vv.verse) >= parseInt(v.verse))
                                          .map(vv => (
                                            <option key={vv.verse} value={vv.verse} className={isDark ? 'bg-[#1C1916]' : ''}>
                                              v.{vv.verse}
                                            </option>
                                          ))}
                                      </select>
                                      <button onClick={() => handleShareModal(v, copyEndVerse)} disabled={!copyEndVerse} className="bg-ndfm-gold text-ndfm-dark px-3 py-1.5 rounded-lg font-bold text-[12px] disabled:opacity-50 hover:bg-ndfm-gold-light transition-colors">OK</button>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                        
                        {/* Note Input Inline */}
                        <AnimatePresence>
                          {noteForm?.verse === v.verse && (
                            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="mt-4 flex gap-2">
                              <input autoFocus value={noteForm.text} onChange={e => setNoteForm({...noteForm, text: e.target.value})} onKeyDown={e => e.key === 'Enter' && handleSaveNote()} placeholder="Escribe tu reflexión o nota aquí..." className={`flex-1 px-4 py-2 rounded-xl text-[13px] font-sans border outline-none ${isDark ? 'bg-black/40 border-white/20 text-white focus:border-ndfm-gold' : 'bg-white border-[#E0D6C2] focus:border-[#A6801C]'}`} />
                              <button onClick={handleSaveNote} disabled={!noteForm.text.trim()} className="bg-ndfm-gold text-white px-4 py-2 rounded-xl font-bold font-sans text-[12px] disabled:opacity-50">Guardar</button>
                            </motion.div>
                          )}
                        </AnimatePresence>
                        
                      </motion.div>
                    );
                  })}
                </div>
              )}

              {/* Quiz — Step 9 */}
              <BibleQuiz bookName={book.name} chapter={chapter} isDark={isDark} bgCard={bgCard} />

              {/* Verse Memorizer — Step 10 */}
              <BibleVerseMemorizer isDark={isDark} bgCard={bgCard} />

              {/* Prayer Journal — Step 11 */}
              <PrayerJournal isDark={isDark} bgCard={bgCard} />

              {/* Bible Keys — Topic-based verse collections */}
              <BibleKeys isDark={isDark} bgCard={bgCard} />

              {/* Social Bible Study */}
              <BibleSocialStudy bookName={book.name} chapter={chapter} isDark={isDark} bgCard={bgCard} />

              {/* Navigation Footer */}
              <div className={`mt-16 pt-8 border-t ${isDark ? 'border-white/10' : 'border-[#E0D6C2]/50'} flex items-center justify-between max-w-[800px] mx-auto flex-wrap gap-4`}>
                <button 
                  disabled={chapter === 1 || loading}
                  onClick={() => { setChapter(c => Math.max(1, c - 1)); setVerses([]); window.scrollTo({ top: 300, behavior: 'smooth' }); }}
                  className="font-sans font-bold text-[12px] md:text-[13px] text-[#A6801C] uppercase tracking-wider flex items-center gap-1.5 md:gap-2 hover:opacity-70 disabled:opacity-30 transition-opacity"
                >
                  <ChevronRight size={18} className="rotate-180" /> <span className="hidden sm:inline">Anterior</span>
                </button>
                
                <div className="flex flex-col items-center gap-2">
                  <button 
                    onClick={async () => {
                      try {
                        confetti({ particleCount: 200, spread: 100, origin: { y: 0.6 }, colors: ['#D1AB5C', '#F5E0AD', '#A6801C', '#ffffff'] });
                        const me = await base44.auth.me();
                        if (me) {
                          const newStreak = (me.bible_streak || 0) + 1;
                          const newChapters = (me.chapters_read || 0) + 1;
                          await base44.auth.updateMe({ 
                            points: (me.points || 0) + 5,
                            bible_streak: newStreak,
                            chapters_read: newChapters,
                            last_bible_read: new Date().toISOString()
                          });
                          markChapterRead(book.id, chapter);
                          alert(`¡Capítulo completado! +5 Puntos de Fe\n🔥 Racha: ${newStreak} días\n📖 Capítulos leídos: ${newChapters}`);
                        } else {
                          alert("¡Capítulo completado! Inicia sesión para ganar puntos de fe por tu lectura.");
                        }
                      } catch (e) {
                        alert("Error al registrar lectura.");
                      }
                    }}
                    className="font-sans font-bold text-[12px] uppercase tracking-wider bg-gradient-to-r from-ndfm-gold via-amber-500 to-orange-500 text-ndfm-dark px-7 py-3 rounded-full hover:shadow-gold-lg hover:scale-[1.05] active:scale-[0.95] transition-all flex items-center gap-2 shadow-gold animate-pulse"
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

      {/* Word Study Modal */}
      <AnimatePresence>
        {wordStudyVerse && (
          <BibleWordStudy
            bookName={book.name}
            chapter={chapter}
            verseNum={wordStudyVerse.verseNum}
            verseText={wordStudyVerse.text}
            isDark={isDark}
            onClose={() => setWordStudyVerse(null)}
          />
        )}
      </AnimatePresence>

      {/* Verse Image Creator Modal */}
      <AnimatePresence>
        {imageVerse && (
          <BibleVerseImageCreator
            bookName={book.name}
            chapter={chapter}
            verseNum={imageVerse.verseNum}
            verseText={imageVerse.text}
            isDark={isDark}
            onClose={() => setImageVerse(null)}
          />
        )}
      </AnimatePresence>

      {/* Cross References Modal */}
      <AnimatePresence>
        {crossRefVerse && (
          <BibleCrossReferences
            bookName={book.name}
            chapter={chapter}
            verseNum={crossRefVerse.verseNum}
            verseText={crossRefVerse.text}
            isDark={isDark}
            onClose={() => setCrossRefVerse(null)}
          />
        )}
      </AnimatePresence>

      {/* AI Verse Explainer Modal */}
      <AnimatePresence>
        {explainVerse && (
          <BibleVerseExplainer
            bookName={book.name}
            chapter={chapter}
            verseNum={explainVerse.verseNum}
            verseText={explainVerse.text}
            isDark={isDark}
            onClose={() => setExplainVerse(null)}
          />
        )}
      </AnimatePresence>

      {compareVerse && (
        <VersionCompare
          bookId={book.id}
          chapter={chapter}
          verseNum={compareVerse.verseNum}
          bookName={book.name}
          onClose={() => setCompareVerse(null)}
        />
      )}

      {qrData && (
        <div className="fixed inset-0 z-[200] bg-[rgba(0,0,0,0.85)] flex items-center justify-center p-6 backdrop-blur-sm" onClick={() => setQrData(null)}>
          <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.3)] rounded-3xl p-8 max-w-[400px] w-full text-center shadow-2xl overflow-hidden relative" onClick={e => e.stopPropagation()}>
            <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=600&q=80')] bg-cover opacity-10 mix-blend-overlay"></div>
            <h3 className="font-serif font-black text-ndfm-gold text-[22px] mb-2 relative z-10">{qrData.title}</h3>
            <p className="font-serif text-[16px] text-white/90 mb-6 italic relative z-10">"{qrData.text}"</p>
            <div className="bg-white p-4 rounded-2xl inline-block mx-auto mb-6 shadow-lg relative z-10">
              <div className="relative">
                <img src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(qrData.url)}&margin=1`} alt="QR" className="w-[180px] h-[180px] object-contain" />
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center p-1 shadow-lg border border-gray-100">
                    <img src="https://media.base44.com/images/public/69d3233a0a95b78e1102b256/d9585c218_IMG_1325.jpeg" className="w-full h-full object-cover rounded-full" alt="NDFM" />
                  </div>
                </div>
              </div>
            </div>
            <div className="flex flex-col gap-3 relative z-10">
              {navigator.share && (
                <button onClick={() => {
                  navigator.share({
                    title: qrData.title,
                    text: `"${qrData.fullText}"\n— ${qrData.title}`,
                    url: qrData.url
                  }).catch(() => {});
                }} className="w-full bg-[#25D366] text-white hover:bg-[#20b858] font-sans font-bold text-[13px] py-3 rounded-full transition-all shadow-md flex items-center justify-center gap-2">
                  <Share2 size={16} /> Compartir Versículo
                </button>
              )}
              <button onClick={() => { navigator.clipboard.writeText(`"${qrData.fullText}"\n— ${qrData.title}\n${qrData.url}`); alert("Texto y enlace copiado"); }} className="w-full bg-ndfm-gold text-ndfm-dark hover:bg-ndfm-gold-light font-sans font-bold text-[13px] py-3 rounded-full transition-all shadow-gold">
                Copiar Texto y Enlace
              </button>
              <button onClick={() => setQrData(null)} className="w-full text-white/40 hover:text-white font-sans text-[12px] py-2 transition-colors">
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
      
      <BibleFloatingCTA onClick={() => {
        const el = document.getElementById("bible-reading-area");
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      }} />
      <InsightTriggerButton contextType="bible_reading" contextData={`${book.name} ${chapter}`} />
      <Footer />
    </div>
  );
}