import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Bookmark, BookmarkCheck } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";

export default function SermonBookmark({ sermonId, sermonTitle }) {
  const { user } = useAuth();
  const [saved, setSaved] = useState(false);

  const storageKey = user ? `ndfm_sermon_bookmarks_${user.email}` : null;

  useEffect(() => {
    if (!storageKey) return;
    const bookmarks = JSON.parse(localStorage.getItem(storageKey) || "[]");
    setSaved(bookmarks.some(b => b.id === sermonId));
  }, [sermonId, storageKey]);

  const toggle = () => {
    if (!storageKey) return;
    const bookmarks = JSON.parse(localStorage.getItem(storageKey) || "[]");
    if (saved) {
      const updated = bookmarks.filter(b => b.id !== sermonId);
      localStorage.setItem(storageKey, JSON.stringify(updated));
      setSaved(false);
    } else {
      bookmarks.push({ id: sermonId, title: sermonTitle, date: new Date().toISOString() });
      localStorage.setItem(storageKey, JSON.stringify(bookmarks));
      setSaved(true);
    }
  };

  if (!user) return null;

  return (
    <motion.button
      onClick={(e) => { e.stopPropagation(); toggle(); }}
      whileTap={{ scale: 0.85 }}
      className="p-1.5 rounded-lg hover:bg-white/10 transition-colors"
      title={saved ? "Quitar marcador" : "Guardar marcador"}
    >
      {saved ? (
        <BookmarkCheck size={16} className="text-ndfm-gold" />
      ) : (
        <Bookmark size={16} className="text-white/40 hover:text-white/60" />
      )}
    </motion.button>
  );
}