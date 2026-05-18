import { useState, useRef, useCallback, useEffect } from "react";
import { Download, CheckCircle2, Loader2, WifiOff, Trash2, DownloadCloud, X } from "lucide-react";

const ALL_BOOKS = [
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

function getStorageKey(version, bookId) { return `ndfm_bible_offline_${version}_${bookId}`; }
function isBookDownloaded(version, bookId) { return !!localStorage.getItem(getStorageKey(version, bookId)); }
function getOfflineChapter(version, bookId, chapter) {
  const data = localStorage.getItem(getStorageKey(version, bookId));
  if (!data) return null;
  return JSON.parse(data)[chapter] || null;
}
function deleteBook(version, bookId) { localStorage.removeItem(getStorageKey(version, bookId)); }

export { getOfflineChapter, isBookDownloaded };

const MAX_CONCURRENT = 3;

export default function OfflineDownload({ version, isDark, bgCard }) {
  const [downloading, setDownloading] = useState({}); // {bookId: progress%}
  const [downloaded, setDownloaded] = useState(() => {
    const map = {};
    ALL_BOOKS.forEach(b => { map[b.id] = isBookDownloaded(version, b.id); });
    return map;
  });

  // Refresh downloaded state when version changes
  useEffect(() => {
    const map = {};
    ALL_BOOKS.forEach(b => { map[b.id] = isBookDownloaded(version, b.id); });
    setDownloaded(map);
  }, [version]);
  const [queue, setQueue] = useState([]);
  const [search, setSearch] = useState("");
  const activeRef = useRef(0);
  const cancelRef = useRef(false);

  const downloadBook = useCallback(async (book) => {
    setDownloading(prev => ({ ...prev, [book.id]: 0 }));
    const allChapters = {};
    for (let ch = 1; ch <= book.chapters; ch++) {
      if (cancelRef.current) break;
      try {
        const res = await fetch(`https://bolls.life/get-text/${version}/${book.id}/${ch}/`);
        if (res.ok) {
          const data = await res.json();
          allChapters[ch] = data.map(v => ({
            verse: String(v.verse),
            text: v.text.replace(/<h[1-6][^>]*>.*?<\/h[1-6]>/gi, '').replace(/<[^>]+>/g, '').trim()
          }));
        }
      } catch {}
      setDownloading(prev => ({ ...prev, [book.id]: Math.round((ch / book.chapters) * 100) }));
    }
    localStorage.setItem(getStorageKey(version, book.id), JSON.stringify(allChapters));
    setDownloaded(prev => ({ ...prev, [book.id]: true }));
    setDownloading(prev => { const n = { ...prev }; delete n[book.id]; return n; });
  }, [version]);

  const processQueue = useCallback(async (books) => {
    cancelRef.current = false;
    for (const book of books) {
      if (cancelRef.current) break;
      while (activeRef.current >= MAX_CONCURRENT) {
        await new Promise(r => setTimeout(r, 200));
      }
      if (cancelRef.current) break;
      activeRef.current++;
      downloadBook(book).finally(() => { activeRef.current--; });
    }
  }, [downloadBook]);

  const handleDownload = (book) => {
    if (downloading[book.id] !== undefined) return;
    processQueue([book]);
  };

  const handleDownloadAll = () => {
    const pending = ALL_BOOKS.filter(b => !downloaded[b.id] && downloading[b.id] === undefined);
    if (pending.length === 0) return;
    setQueue(pending.map(b => b.id));
    processQueue(pending);
  };

  const handleCancelAll = () => {
    cancelRef.current = true;
    setQueue([]);
  };

  const handleDelete = (book) => {
    deleteBook(version, book.id);
    setDownloaded(prev => ({ ...prev, [book.id]: false }));
  };

  const totalDownloaded = Object.values(downloaded).filter(Boolean).length;
  const isDownloading = Object.keys(downloading).length > 0;
  const filtered = search ? ALL_BOOKS.filter(b => b.name.toLowerCase().includes(search.toLowerCase())) : ALL_BOOKS;

  return (
    <div className={`rounded-3xl p-5 shadow-sm border transition-colors ${isDark ? 'bg-gradient-to-br from-[#1E1920] to-[#1C1916] border-indigo-500/15 shadow-[0_0_20px_rgba(99,102,241,0.06)]' : 'bg-white border-indigo-200/40 shadow-lg'}`}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <WifiOff size={16} className="text-indigo-400" />
          <h3 className="font-serif font-bold text-[15px]">Lectura Sin Conexión</h3>
        </div>
        <span className="font-sans text-[10px] text-ndfm-gold font-bold">{totalDownloaded}/66</span>
      </div>
      <p className={`font-sans text-[11px] mb-3 ${isDark ? 'text-white/50' : 'text-gray-500'}`}>
        Descarga todos los 66 libros. Se descargan {MAX_CONCURRENT} simultáneamente.
      </p>

      {/* Batch actions */}
      <div className="flex gap-2 mb-3">
        {!isDownloading ? (
          <button onClick={handleDownloadAll} disabled={totalDownloaded === 66} className="flex-1 flex items-center justify-center gap-2 bg-ndfm-gold/15 text-ndfm-gold border border-ndfm-gold/30 font-sans font-bold text-[11px] py-2.5 rounded-xl hover:bg-ndfm-gold hover:text-ndfm-dark transition-all disabled:opacity-30">
            <DownloadCloud size={14} /> Descargar Todos
          </button>
        ) : (
          <button onClick={handleCancelAll} className="flex-1 flex items-center justify-center gap-2 bg-red-500/15 text-red-400 border border-red-500/30 font-sans font-bold text-[11px] py-2.5 rounded-xl hover:bg-red-500 hover:text-white transition-all">
            <X size={14} /> Cancelar
          </button>
        )}
      </div>

      {/* Search */}
      <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar libro..." className={`w-full px-3 py-2 rounded-lg font-sans text-[12px] mb-3 outline-none ${isDark ? "bg-white/5 border border-white/10 text-white focus:border-ndfm-gold" : "bg-gray-100 border border-gray-200 text-gray-800"}`} />

      {/* Overall progress bar */}
      {isDownloading && (
        <div className="mb-3">
          <p className={`font-sans text-[10px] mb-1 ${isDark ? "text-white/40" : "text-gray-500"}`}>
            Descargando {Object.keys(downloading).length} libro(s)...
          </p>
          <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
            <div className="h-full bg-ndfm-gold rounded-full transition-all" style={{ width: `${Math.round(totalDownloaded / 66 * 100)}%` }} />
          </div>
        </div>
      )}

      <div className="space-y-1.5 max-h-[300px] overflow-y-auto pr-1">
        {filtered.map(book => {
          const isDl = downloaded[book.id];
          const progress = downloading[book.id];
          const isActive = progress !== undefined;

          const BOOK_COLORS = ["from-violet-500/10 to-purple-500/5 border-violet-500/15", "from-sky-500/10 to-blue-500/5 border-sky-500/15", "from-emerald-500/10 to-teal-500/5 border-emerald-500/15", "from-amber-500/10 to-yellow-500/5 border-amber-500/15", "from-rose-500/10 to-pink-500/5 border-rose-500/15", "from-indigo-500/10 to-blue-500/5 border-indigo-500/15", "from-teal-500/10 to-cyan-500/5 border-teal-500/15", "from-orange-500/10 to-red-500/5 border-orange-500/15"];
          const bci = book.id % BOOK_COLORS.length;
          return (
            <div key={book.id} className={`flex items-center justify-between py-2 px-3 rounded-xl border bg-gradient-to-r ${BOOK_COLORS[bci]}`}>
              <div className="flex-1 min-w-0">
                <p className={`font-sans font-bold text-[12px] truncate ${isDark ? 'text-white/80' : 'text-gray-800'}`}>{book.name}</p>
                <p className={`font-sans text-[9px] ${isDark ? 'text-white/35' : 'text-gray-400'}`}>{book.chapters} cap.</p>
              </div>
              {isActive ? (
                <div className="flex items-center gap-2">
                  <div className="w-14 h-1.5 bg-white/10 rounded-full overflow-hidden">
                    <div className="h-full bg-ndfm-gold rounded-full transition-all" style={{ width: `${progress}%` }} />
                  </div>
                  <Loader2 size={14} className="text-ndfm-gold animate-spin" />
                </div>
              ) : isDl ? (
                <div className="flex items-center gap-1">
                  <CheckCircle2 size={14} className="text-green-500" />
                  <button onClick={() => handleDelete(book)} className="p-1 rounded-full text-red-400/40 hover:text-red-400"><Trash2 size={12} /></button>
                </div>
              ) : (
                <button onClick={() => handleDownload(book)} className="p-1.5 rounded-full text-ndfm-gold hover:bg-ndfm-gold/10">
                  <Download size={14} />
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}