import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Image, Loader2, X, Download, Share2, Sparkles } from "lucide-react";
import { base44 } from "@/api/base44Client";

const STYLES = [
  { id: "nature", label: "🌿 Naturaleza", prompt: "serene nature landscape, soft golden light, mountains and lake" },
  { id: "galaxy", label: "🌌 Galaxia", prompt: "stunning galaxy and stars, deep space nebula, purple and gold" },
  { id: "cross", label: "✝️ Cruz", prompt: "beautiful cross silhouette against sunset sky, golden rays, dramatic clouds" },
  { id: "abstract", label: "🎨 Abstracto", prompt: "elegant abstract gold and dark art, flowing shapes, luxury dark background" },
];

export default function BibleVerseImageCreator({ bookName, chapter, verseNum, verseText, isDark, onClose }) {
  const [selectedStyle, setSelectedStyle] = useState("nature");
  const [imageUrl, setImageUrl] = useState(null);
  const [loading, setLoading] = useState(false);

  const generate = async () => {
    setLoading(true);
    setImageUrl(null);
    const style = STYLES.find(s => s.id === selectedStyle);
    const shortVerse = verseText.length > 80 ? verseText.substring(0, 80) + "..." : verseText;

    const { url } = await base44.integrations.Core.GenerateImage({
      prompt: `Create a beautiful, inspirational Bible verse image. Background: ${style.prompt}. Overlay text in elegant white serif font: "${shortVerse}" — ${bookName} ${chapter}:${verseNum}. The text should be prominent, centered, and legible. High quality, 4K resolution, Instagram-ready. Church social media style. Include a subtle cross or dove element.`
    });
    setImageUrl(url);
    setLoading(false);
  };

  const handleShare = async () => {
    if (!imageUrl) return;
    if (navigator.share) {
      try {
        const res = await fetch(imageUrl);
        const blob = await res.blob();
        const file = new File([blob], "versiculo-ndfm.png", { type: "image/png" });
        await navigator.share({ files: [file], title: `${bookName} ${chapter}:${verseNum}`, text: `"${verseText}" — ${bookName} ${chapter}:${verseNum}` });
      } catch {
        window.open(imageUrl, "_blank");
      }
    } else {
      window.open(imageUrl, "_blank");
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[200] bg-black/85 backdrop-blur-sm flex items-end sm:items-center justify-center"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 50, opacity: 0 }}
        onClick={e => e.stopPropagation()}
        className="w-full sm:max-w-[460px] max-h-[85vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl shadow-2xl bg-gradient-to-br from-[#1E1920] via-[#1A1714] to-[#171411] border border-fuchsia-500/15"
      >
        <div className="p-5 border-b border-white/8">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-fuchsia-500/30 to-pink-600/20 flex items-center justify-center shadow-[0_0_12px_rgba(217,70,239,0.15)]">
                <Image size={16} className="text-fuchsia-400" />
              </div>
              <span className="font-sans text-[10px] font-black text-fuchsia-400 uppercase tracking-[2px]">Crear Imagen</span>
            </div>
            <button onClick={onClose} className="p-2 rounded-full hover:bg-white/10 text-white/40"><X size={18} /></button>
          </div>
          <p className="font-serif text-[13px] italic text-white/50 mt-3">"{verseText.length > 100 ? verseText.substring(0, 100) + '...' : verseText}"</p>
          <p className="font-sans text-[10px] font-bold text-ndfm-gold mt-1">— {bookName} {chapter}:{verseNum}</p>
        </div>

        <div className="p-5 space-y-4">
          {/* Style selector */}
          <div>
            <p className="font-sans text-[10px] font-bold text-white/30 uppercase tracking-wider mb-2">Estilo de Fondo</p>
            <div className="grid grid-cols-2 gap-2">
              {STYLES.map(s => (
                <button
                  key={s.id}
                  onClick={() => setSelectedStyle(s.id)}
                  className={`px-4 py-3 rounded-xl font-sans text-[12px] font-bold transition-all border ${
                    selectedStyle === s.id
                      ? 'bg-fuchsia-500/15 border-fuchsia-500/30 text-fuchsia-300 shadow-[0_0_15px_rgba(217,70,239,0.1)] scale-[1.02]'
                      : 'bg-white/[0.03] border-white/8 text-white/50 hover:border-white/15'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* Generate button */}
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={generate}
            disabled={loading}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-fuchsia-500 to-pink-500 text-white font-sans font-bold text-[14px] shadow-[0_0_25px_rgba(217,70,239,0.25)] disabled:opacity-50 flex items-center justify-center gap-2 transition-all hover:shadow-[0_0_35px_rgba(217,70,239,0.35)]"
          >
            {loading ? <><Loader2 size={16} className="animate-spin" /> Generando...</> : <><Sparkles size={16} /> Generar Imagen</>}
          </motion.button>

          {/* Result */}
          <AnimatePresence>
            {imageUrl && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="space-y-3"
              >
                <div className="rounded-2xl overflow-hidden border border-white/10 shadow-2xl">
                  <img src={imageUrl} alt="Verse" className="w-full aspect-square object-cover" />
                </div>
                <div className="flex gap-2">
                  <a
                    href={imageUrl}
                    download="versiculo-ndfm.png"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 py-3 rounded-xl bg-gradient-to-r from-ndfm-gold to-amber-500 text-ndfm-dark font-sans font-bold text-[12px] flex items-center justify-center gap-2 shadow-gold hover:shadow-gold-lg transition-all"
                  >
                    <Download size={14} /> Descargar
                  </a>
                  <button
                    onClick={handleShare}
                    className="flex-1 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-sans font-bold text-[12px] flex items-center justify-center gap-2 shadow-lg transition-all hover:shadow-[0_0_20px_rgba(16,185,129,0.3)]"
                  >
                    <Share2 size={14} /> Compartir
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </motion.div>
  );
}