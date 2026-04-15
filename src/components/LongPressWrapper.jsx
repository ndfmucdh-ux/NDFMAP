import { useState, useCallback } from "react";
import { useAuth } from "@/lib/AuthContext";
import useLongPress from "@/hooks/useLongPress";
import { AnimatePresence, motion } from "framer-motion";
import { Edit2, Eye, X } from "lucide-react";

/**
 * Wraps children with long-press detection.
 * - Admin: shows onAdminEdit callback
 * - User: shows a small preview tooltip
 */
export default function LongPressWrapper({ children, onAdminEdit, previewTitle, previewImage, className = "" }) {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const [showPreview, setShowPreview] = useState(false);

  const handleLongPress = useCallback(() => {
    if (isAdmin && onAdminEdit) {
      onAdminEdit();
    } else if (previewTitle) {
      setShowPreview(true);
    }
  }, [isAdmin, onAdminEdit, previewTitle]);

  const lp = useLongPress(handleLongPress, 500);

  return (
    <>
      <div {...lp} className={className} style={{ WebkitTapHighlightColor: "transparent" }}>
        {children}
      </div>

      {/* User preview modal */}
      <AnimatePresence>
        {showPreview && !isAdmin && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] bg-black/80 backdrop-blur-sm flex items-center justify-center p-6"
            onClick={() => setShowPreview(false)}
          >
            <motion.div
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.85, opacity: 0 }}
              className="bg-ndfm-surface border border-ndfm-gold/30 rounded-3xl p-6 max-w-[340px] w-full text-center shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              {previewImage && (
                <img src={previewImage} alt="" className="w-full h-32 object-cover rounded-2xl mb-4" />
              )}
              <div className="flex items-center justify-center gap-2 text-white/50 mb-2">
                <Eye size={14} /> <span className="font-sans text-[11px] font-bold uppercase tracking-wider">Vista Previa</span>
              </div>
              <h3 className="font-serif font-bold text-white text-[18px] mb-4">{previewTitle}</h3>
              <button
                onClick={() => setShowPreview(false)}
                className="w-full bg-white/10 text-white font-sans font-bold text-[13px] py-2.5 rounded-full hover:bg-white/20 transition-all"
              >
                Cerrar
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}