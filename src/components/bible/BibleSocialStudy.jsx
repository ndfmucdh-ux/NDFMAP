import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Users, Send, Heart, ChevronDown, MessageCircle } from "lucide-react";
import { base44 } from "@/api/base44Client";

const STORAGE_KEY = "ndfm_bible_social_notes";

export default function BibleSocialStudy({ bookName, chapter, isDark, bgCard }) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [notes, setNotes] = useState([]);
  const [user, setUser] = useState(null);

  useEffect(() => {
    base44.auth.me().then(me => setUser(me)).catch(() => {});
    // Load community notes from localStorage for now
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try { setNotes(JSON.parse(saved)); } catch {}
    }
  }, []);

  const handlePost = () => {
    if (!text.trim() || !user) return;
    const note = {
      id: Date.now(),
      user_name: user.full_name || "Anónimo",
      text: text.trim(),
      chapter_key: `${bookName}-${chapter}`,
      likes: 0,
      created: new Date().toISOString()
    };
    const updated = [note, ...notes];
    setNotes(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated.slice(0, 200)));
    setText("");
  };

  const handleLike = (id) => {
    const updated = notes.map(n => n.id === id ? { ...n, likes: n.likes + 1 } : n);
    setNotes(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  };

  const chapterKey = `${bookName}-${chapter}`;
  const chapterNotes = notes.filter(n => n.chapter_key === chapterKey);

  return (
    <div className={`rounded-3xl border overflow-hidden transition-colors mb-6 ${isDark ? 'bg-gradient-to-br from-[#1E1920] to-[#1C1916] border-pink-500/15 shadow-[0_0_25px_rgba(236,72,153,0.06)]' : 'bg-white border-pink-200/40 shadow-lg'}`}>
      <button onClick={() => setOpen(!open)} className="w-full flex items-center justify-between p-6">
        <div className="flex items-center gap-3">
          <motion.div
            animate={{ scale: [1, 1.08, 1] }}
            transition={{ repeat: Infinity, duration: 3 }}
            className="w-10 h-10 rounded-xl bg-gradient-to-br from-pink-500/25 to-rose-500/15 border border-pink-400/25 flex items-center justify-center"
          >
            <Users size={18} className="text-pink-400" />
          </motion.div>
          <div className="text-left">
            <p className={`font-serif font-bold text-[16px] ${isDark ? 'text-white' : 'text-gray-900'}`}>Estudio en Comunidad</p>
            <p className={`font-sans text-[11px] ${isDark ? 'text-white/45' : 'text-gray-500'}`}>Comparte lo que el Padre te habla en {bookName} {chapter}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {chapterNotes.length > 0 && (
            <span className="px-2 py-0.5 rounded-full bg-pink-500/15 font-sans text-[10px] font-bold text-pink-400">{chapterNotes.length}</span>
          )}
          <ChevronDown size={16} className={`text-pink-400 transition-transform ${open ? 'rotate-180' : ''}`} />
        </div>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            <div className="px-6 pb-6 space-y-4">
              {user ? (
                <div className="flex gap-2">
                  <input
                    value={text}
                    onChange={e => setText(e.target.value)}
                    onKeyDown={e => e.key === "Enter" && handlePost()}
                    placeholder={`¿Qué te habló de ${bookName} ${chapter}?`}
                    className={`flex-1 px-4 py-2.5 rounded-xl font-sans text-[13px] border outline-none ${isDark ? 'bg-black/30 border-white/10 text-white focus:border-pink-400' : 'bg-gray-50 border-gray-200 focus:border-pink-400'}`}
                  />
                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    onClick={handlePost}
                    disabled={!text.trim()}
                    className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-pink-500 to-rose-500 text-white font-sans font-bold text-[12px] disabled:opacity-40 shadow-lg"
                  >
                    <Send size={14} />
                  </motion.button>
                </div>
              ) : (
                <p className={`font-sans text-[12px] text-center py-2 ${isDark ? 'text-white/40' : 'text-gray-500'}`}>Inicia sesión para compartir reflexiones</p>
              )}

              {chapterNotes.length === 0 ? (
                <div className="text-center py-6">
                  <MessageCircle size={24} className={isDark ? 'text-white/15 mx-auto mb-2' : 'text-gray-300 mx-auto mb-2'} />
                  <p className={`font-sans text-[12px] ${isDark ? 'text-white/30' : 'text-gray-400'}`}>Sé el primero en compartir una reflexión sobre este capítulo</p>
                </div>
              ) : (
                <div className="space-y-2.5 max-h-[300px] overflow-y-auto">
                  {chapterNotes.map((n, i) => (
                    <motion.div
                      key={n.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className={`p-3 rounded-xl border ${isDark ? 'bg-white/[0.02] border-white/6' : 'bg-gray-50 border-gray-100'}`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className={`font-sans text-[11px] font-bold ${isDark ? 'text-pink-400' : 'text-pink-600'}`}>{n.user_name}</span>
                        <span className={`font-sans text-[9px] ${isDark ? 'text-white/25' : 'text-gray-400'}`}>
                          {new Date(n.created).toLocaleDateString()}
                        </span>
                      </div>
                      <p className={`font-sans text-[12px] leading-relaxed ${isDark ? 'text-white/70' : 'text-gray-700'}`}>{n.text}</p>
                      <button onClick={() => handleLike(n.id)} className="flex items-center gap-1 mt-2 text-rose-400 hover:text-rose-300 transition-colors">
                        <Heart size={12} className={n.likes > 0 ? "fill-current" : ""} />
                        <span className="font-sans text-[10px] font-bold">{n.likes || ""}</span>
                      </button>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}