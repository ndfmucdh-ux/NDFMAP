import { useState } from "react";
import { motion } from "framer-motion";
import { BookOpen } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { isAdminRole } from '@/lib/roles';
import SermonSummaryModal from "./SermonSummaryModal";
import SermonSummaryAdminActions from '@/components/sermon/SermonSummaryAdminActions';
import DevotionalPdfButton from '@/components/sermon/DevotionalPdfButton';
import '@/components/sermon/sermon-surfaces.css';

export default function SermonPdfSummaryCard({ sermon, onUpdated }) {
  const { user } = useAuth();
  const isAdmin = isAdminRole(user);
  const [showModal, setShowModal] = useState(false);
  const hasSummary = !!sermon.ai_summary?.trim();

  if (!hasSummary && !isAdmin) return null;

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="sermon-surface overflow-hidden rounded-xl border border-[#D9B972]/30 bg-calm-sand/40"
      >
        {/* Header — opens modal */}
        <button
          onClick={() => hasSummary && setShowModal(true)}
          disabled={!hasSummary}
          className="w-full flex items-center justify-between gap-3 px-3 py-2.5 transition-colors disabled:cursor-default"
        >
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#D9B972]/15 flex items-center justify-center">
              <BookOpen size={15} style={{ color: '#D9B972' }} />
            </div>
            <div className="text-left">
              <span className="font-sans text-[13px] font-bold text-ndfm-gold block leading-tight">Resumen Devocional</span>
              <span className="font-body text-xs text-calm-muted">
                {hasSummary ? "Leer el devocional publicado" : "Sin resumen aún"}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">

            {hasSummary && (
              <span className="inline-flex min-h-9 items-center rounded-full bg-[#D9B972] px-4 font-body text-xs font-semibold text-[#1c1a18]">Abrir</span>
            )}
          </div>
        </button>

        {hasSummary && <div className="px-3 pb-3"><DevotionalPdfButton sermon={sermon} /></div>}
        {/* Admin controls */}
        {isAdmin && <div className="px-3 pb-3"><SermonSummaryAdminActions sermon={sermon} onUpdated={onUpdated} /></div>}
      </motion.div>

      {showModal && (
        <SermonSummaryModal
          sermon={sermon}
          isAdmin={isAdmin}
          onUpdated={onUpdated}
          onClose={() => setShowModal(false)}
        />
      )}
    </>
  );
}