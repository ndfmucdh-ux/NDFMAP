import { useState, useMemo } from "react";
import { Search, Music, Plus, X } from "lucide-react";

// In-app song library — grows as users add songs through services
const DEFAULT_SONGS = [
  { title: "Reckless Love", author: "Cory Asbury", key: "C", bpm: "86", ccli: "7089641" },
  { title: "Way Maker", author: "Sinach", key: "E", bpm: "68", ccli: "7115744" },
  { title: "Goodness of God", author: "Bethel Music", key: "A", bpm: "63", ccli: "7117726" },
  { title: "What A Beautiful Name", author: "Hillsong Worship", key: "D", bpm: "68", ccli: "7068424" },
  { title: "Build My Life", author: "Housefires", key: "G", bpm: "68", ccli: "7070345" },
  { title: "King of Kings", author: "Hillsong Worship", key: "D", bpm: "66", ccli: "7127647" },
  { title: "Great Are You Lord", author: "All Sons & Daughters", key: "G", bpm: "54", ccli: "6460220" },
  { title: "Oceans", author: "Hillsong UNITED", key: "D", bpm: "66", ccli: "6428767" },
  { title: "10,000 Reasons", author: "Matt Redman", key: "G", bpm: "73", ccli: "6016351" },
  { title: "Holy Spirit", author: "Jesus Culture", key: "D", bpm: "58", ccli: "6087919" },
  { title: "How Great Is Our God", author: "Chris Tomlin", key: "C", bpm: "78", ccli: "4348399" },
  { title: "Revelation Song", author: "Jennie Lee Riddle", key: "D", bpm: "66", ccli: "4447960" },
  { title: "No Longer Slaves", author: "Bethel Music", key: "F", bpm: "62", ccli: "7030123" },
  { title: "Living Hope", author: "Phil Wickham", key: "C", bpm: "64", ccli: "7106807" },
  { title: "Here I Am To Worship", author: "Tim Hughes", key: "D", bpm: "76", ccli: "3266032" },
  { title: "Mighty To Save", author: "Hillsong Worship", key: "A", bpm: "69", ccli: "4591782" },
  { title: "En El Trono Está", author: "Miel San Marcos", key: "G", bpm: "70", ccli: "" },
  { title: "Como En El Cielo", author: "Miel San Marcos", key: "B", bpm: "76", ccli: "" },
  { title: "Tu Fidelidad", author: "Marcos Witt", key: "D", bpm: "65", ccli: "" },
  { title: "Dios Incomparable", author: "Generación 12", key: "A", bpm: "72", ccli: "" },
];

export default function SongLibrary({ onSelectSong, onClose }) {
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    if (!search) return DEFAULT_SONGS;
    const q = search.toLowerCase();
    return DEFAULT_SONGS.filter(s =>
      s.title.toLowerCase().includes(q) ||
      s.author.toLowerCase().includes(q) ||
      s.ccli.includes(q)
    );
  }, [search]);

  return (
    <div className="fixed inset-0 z-[210] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-ndfm-surface border border-ndfm-gold/20 rounded-3xl w-full max-w-[500px] max-h-[80vh] flex flex-col" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between p-4 border-b border-white/8">
          <h3 className="font-serif font-bold text-white text-[16px] flex items-center gap-2"><Music size={16} className="text-ndfm-gold" /> Biblioteca de Canciones</h3>
          <button onClick={onClose} className="text-white/40 hover:text-white"><X size={18} /></button>
        </div>

        <div className="p-4 pb-2">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar por título, artista o CCLI..."
              className="w-full bg-black/30 border border-white/10 rounded-xl py-2 pl-9 pr-4 text-white font-sans text-[12px] focus:border-ndfm-gold outline-none" autoFocus />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 pt-0 space-y-1">
          {filtered.map((song, i) => (
            <button key={i} onClick={() => { onSelectSong({ title: song.title, key: song.key, bpm: song.bpm }); onClose(); }}
              className="w-full text-left bg-white/3 border border-white/6 rounded-xl p-3 hover:border-ndfm-gold/30 transition-all flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-ndfm-gold/10 flex items-center justify-center shrink-0">
                <Music size={14} className="text-ndfm-gold" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-sans text-[12px] font-bold text-white truncate">{song.title}</p>
                <p className="font-sans text-[10px] text-white/40">{song.author}</p>
              </div>
              <div className="text-right shrink-0">
                {song.key && <span className="font-sans text-[10px] text-ndfm-gold bg-ndfm-gold/10 px-1.5 py-0.5 rounded">{song.key}</span>}
                {song.ccli && <p className="font-sans text-[8px] text-white/20 mt-0.5">CCLI: {song.ccli}</p>}
              </div>
              <Plus size={14} className="text-ndfm-gold shrink-0" />
            </button>
          ))}
          {filtered.length === 0 && (
            <p className="text-center text-white/30 font-sans text-[12px] py-8">No se encontraron canciones</p>
          )}
        </div>
      </div>
    </div>
  );
}