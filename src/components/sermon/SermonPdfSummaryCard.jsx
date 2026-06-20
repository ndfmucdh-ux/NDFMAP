import { useState } from "react";
import { motion } from "framer-motion";
import { BookOpen, Loader2, Upload, Wand2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import SermonSummaryModal from "./SermonSummaryModal";

export default function SermonPdfSummaryCard({ sermon, isAdmin, onUpdated }) {
  const { user } = useAuth();
  const [showModal, setShowModal] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [uploading, setUploading] = useState(false);

  const hasSummary = !!sermon.ai_summary?.trim();
  const hasPdf = !!sermon.pdf_url;

  const handleUploadPdf = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    await base44.entities.Sermon.update(sermon.id, { pdf_url: file_url });
    const updatedSermon = { ...sermon, pdf_url: file_url };
    if (onUpdated) onUpdated(updatedSermon);
    setUploading(false);
    autoAnalyze(updatedSermon);
  };

  const autoAnalyze = async (s) => {
    setGenerating(true);
    const res = await base44.functions.invoke("regenerateSingleSermon", { sermonId: s.id });
    if (res.data?.success) {
      const updated = await base44.entities.Sermon.filter({ id: s.id }, "-created_date", 1);
      if (updated.length > 0 && onUpdated) onUpdated(updated[0]);
    }
    setGenerating(false);
  };

  if (!hasSummary && !isAdmin) return null;

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="rounded-[1.5rem] overflow-hidden border border-amber-500/20 bg-gradient-to-b from-amber-500/5 to-transparent"
      >
        {/* Header — opens modal */}
        <button
          onClick={() => hasSummary && setShowModal(true)}
          className="w-full flex items-center justify-between px-5 py-4 hover:bg-amber-500/5 transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-ndfm-gold/15 flex items-center justify-center">
              <BookOpen size={16} className="text-ndfm-gold" />
            </div>
            <div className="text-left">
              <span className="font-sans text-[13px] font-bold text-ndfm-gold block leading-tight">Resumen Devocional</span>
              <span className="font-sans text-[10px] text-white/35">
                {hasPdf ? "Generado desde PDF" : hasSummary ? "Toca para ver resumen" : "Sin resumen aún"}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {generating && <Loader2 size={14} className="animate-spin text-ndfm-gold" />}
            {hasSummary && (
              <span className="font-sans text-[9px] text-ndfm-gold/60 bg-ndfm-gold/10 px-2 py-0.5 rounded-full">Abrir</span>
            )}
          </div>
        </button>

        {/* Admin controls */}
        {isAdmin && (
          <div className="px-5 pb-4 flex flex-wrap gap-2">
            <label className="flex items-center justify-center gap-1.5 bg-ndfm-gold/10 border border-ndfm-gold/20 hover:bg-ndfm-gold/15 px-4 py-2 rounded-xl cursor-pointer transition-colors">
              {uploading ? <Loader2 size={13} className="animate-spin text-ndfm-gold" /> : <Upload size={13} className="text-ndfm-gold" />}
              <span className="font-sans text-[11px] font-bold text-ndfm-gold">{hasPdf ? "Resubir PDF" : "Subir PDF"}</span>
              <input type="file" className="hidden" accept=".pdf" onChange={handleUploadPdf} />
            </label>
            {hasPdf && (
              <button onClick={() => autoAnalyze(sermon)} disabled={generating} className="flex items-center gap-1.5 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[11px] px-4 py-2 rounded-xl shadow-gold hover:bg-ndfm-gold-light transition-all disabled:opacity-50">
                {generating ? <><Loader2 size={13} className="animate-spin" /> Analizando...</> : <><Wand2 size={13} /> {hasSummary ? "Regenerar IA" : "Generar Resumen"}</>}
              </button>
            )}
          </div>
        )}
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