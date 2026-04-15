import { useState } from "react";
import { Download, CheckCircle2, Loader2, Wifi, WifiOff, Trash2 } from "lucide-react";

const DOWNLOADABLE_BOOKS = [
  { id: 1, name: "Génesis", chapters: 50 },
  { id: 19, name: "Salmos", chapters: 150 },
  { id: 20, name: "Proverbios", chapters: 31 },
  { id: 40, name: "Mateo", chapters: 28 },
  { id: 42, name: "Lucas", chapters: 24 },
  { id: 43, name: "Juan", chapters: 21 },
  { id: 44, name: "Hechos", chapters: 28 },
  { id: 45, name: "Romanos", chapters: 16 },
  { id: 49, name: "Efesios", chapters: 6 },
  { id: 66, name: "Apocalipsis", chapters: 22 },
];

function getStorageKey(version, bookId) {
  return `ndfm_bible_offline_${version}_${bookId}`;
}

function isBookDownloaded(version, bookId) {
  return !!localStorage.getItem(getStorageKey(version, bookId));
}

function getOfflineChapter(version, bookId, chapter) {
  const key = getStorageKey(version, bookId);
  const data = localStorage.getItem(key);
  if (!data) return null;
  const parsed = JSON.parse(data);
  return parsed[chapter] || null;
}

function deleteBook(version, bookId) {
  localStorage.removeItem(getStorageKey(version, bookId));
}

// Export utility for BibliaPage to check offline data
export { getOfflineChapter, isBookDownloaded };

export default function OfflineDownload({ version, isDark, bgCard }) {
  const [downloading, setDownloading] = useState(null);
  const [progress, setProgress] = useState(0);
  const [downloaded, setDownloaded] = useState(() => {
    const map = {};
    DOWNLOADABLE_BOOKS.forEach(b => { map[b.id] = isBookDownloaded(version, b.id); });
    return map;
  });

  const handleDownload = async (book) => {
    setDownloading(book.id);
    setProgress(0);
    const allChapters = {};

    for (let ch = 1; ch <= book.chapters; ch++) {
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
      setProgress(Math.round((ch / book.chapters) * 100));
    }

    const key = getStorageKey(version, book.id);
    localStorage.setItem(key, JSON.stringify(allChapters));
    setDownloaded(prev => ({ ...prev, [book.id]: true }));
    setDownloading(null);
    setProgress(0);
  };

  const handleDelete = (book) => {
    deleteBook(version, book.id);
    setDownloaded(prev => ({ ...prev, [book.id]: false }));
  };

  const totalDownloaded = Object.values(downloaded).filter(Boolean).length;

  return (
    <div className={`${bgCard} rounded-3xl p-5 shadow-sm border transition-colors`}>
      <div className="flex items-center gap-2 mb-4">
        <WifiOff size={16} className="text-ndfm-gold" />
        <h3 className="font-serif font-bold text-[15px]">Lectura Sin Conexión</h3>
      </div>
      <p className={`font-sans text-[11px] mb-4 ${isDark ? 'text-white/50' : 'text-gray-500'}`}>
        Descarga libros para leer sin internet. {totalDownloaded > 0 && <span className="text-ndfm-gold font-bold">{totalDownloaded} descargados</span>}
      </p>

      <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
        {DOWNLOADABLE_BOOKS.map(book => {
          const isDownloaded = downloaded[book.id];
          const isCurrentlyDownloading = downloading === book.id;

          return (
            <div key={book.id} className={`flex items-center justify-between py-2.5 px-3 rounded-xl ${isDark ? 'bg-white/[0.03]' : 'bg-gray-50'}`}>
              <div className="flex-1 min-w-0">
                <p className={`font-sans font-bold text-[13px] truncate ${isDark ? 'text-white/80' : 'text-gray-800'}`}>{book.name}</p>
                <p className={`font-sans text-[10px] ${isDark ? 'text-white/35' : 'text-gray-400'}`}>{book.chapters} capítulos</p>
              </div>

              {isCurrentlyDownloading ? (
                <div className="flex items-center gap-2">
                  <div className="w-16 h-1.5 bg-white/10 rounded-full overflow-hidden">
                    <div className="h-full bg-ndfm-gold rounded-full transition-all" style={{ width: `${progress}%` }} />
                  </div>
                  <Loader2 size={16} className="text-ndfm-gold animate-spin" />
                </div>
              ) : isDownloaded ? (
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 size={16} className="text-green-500" />
                  <button onClick={() => handleDelete(book)} className="p-1.5 rounded-full text-red-400/50 hover:text-red-400 hover:bg-red-500/10 transition-colors">
                    <Trash2 size={13} />
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => handleDownload(book)}
                  disabled={downloading !== null}
                  className="p-2 rounded-full text-ndfm-gold hover:bg-ndfm-gold/10 transition-colors disabled:opacity-30"
                >
                  <Download size={16} />
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}