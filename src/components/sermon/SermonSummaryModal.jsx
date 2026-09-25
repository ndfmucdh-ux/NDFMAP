import { useState, useEffect } from "react";

import {
  X, BookOpen, Play, Pause, FastForward, Share2, Upload, Wand2,
  Loader2, FileText, Bookmark, BookmarkCheck, Star, Mail, CheckCircle2, Flame, Sparkles
} from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import SummaryShareModal from "./SummaryShareModal";
import SummaryActionPoints from "./SummaryActionPoints";
import SermonListenButton from "../audio/SermonListenButton";

import { isAdminRole } from "@/lib/roles";
import ReadingDialog from '@/components/reading/ReadingDialog';
import SermonSummarySections from '@/components/sermon/SermonSummarySections';
import SermonSummaryAdminActions from '@/components/sermon/SermonSummaryAdminActions';
import '@/components/sermon/sermon-surfaces.css';

export default function SermonSummaryModal({ sermon, onUpdated, onClose }) {
  const { user } = useAuth();
  const isAdmin = isAdminRole(user);
  const [shareOpen, setShareOpen] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);
  const [pointsAwarded, setPointsAwarded] = useState(false);
  const [emailing, setEmailing] = useState(false);
  const [emailSent, setEmailSent] = useState(false);

  const hasSummary = !!sermon.ai_summary?.trim();


  useEffect(() => {
    if (!user || !hasSummary) return;
    base44.entities.DevocionalFavorito.filter({ user_email: user.email, devocional_id: `sermon-${sermon.id}` }, "-created_date", 1)
      .then(res => { if (res.length > 0) setBookmarked(true); })
      .catch(() => {});
  }, [user, sermon.id, hasSummary]);

  // Award points after 3s reading
  useEffect(() => {
    if (!hasSummary || !user || pointsAwarded) return;
    const timer = setTimeout(async () => {
      const currentUser = await base44.auth.me();
      const pts = (currentUser.faith_points || 0) + 15;
      await base44.auth.updateMe({ faith_points: pts });
      setPointsAwarded(true);
    }, 3000);
    return () => clearTimeout(timer);
  }, [hasSummary, user, pointsAwarded]);

  const handleBookmark = async () => {
    if (!user) return;
    if (bookmarked) {
      const existing = await base44.entities.DevocionalFavorito.filter({ user_email: user.email, devocional_id: `sermon-${sermon.id}` }, "-created_date", 1);
      if (existing.length > 0) await base44.entities.DevocionalFavorito.delete(existing[0].id);
      setBookmarked(false);
    } else {
      await base44.entities.DevocionalFavorito.create({ user_email: user.email, devocional_id: `sermon-${sermon.id}`, devocional_title: sermon.title });
      setBookmarked(true);
    }
  };

  const handleEmailSummary = async () => {
    if (!user || !hasSummary || emailing) return;
    setEmailing(true);
    await base44.integrations.Core.SendEmail({
      to: user.email,
      subject: `📖 Resumen: ${sermon.title} — ${sermon.speaker}`,
      body: `<div style="font-family:Georgia,serif;max-width:600px;margin:auto;padding:24px;background:#171411;color:#fff;border-radius:16px;border:1px solid rgba(209,171,92,0.3)">
        <h1 style="color:#D1AB5C;font-size:22px">${sermon.title}</h1>
        <p style="color:rgba(255,255,255,0.5);font-size:13px;margin-bottom:20px">${sermon.speaker} · ${sermon.date || ""}</p>
        <div style="line-height:1.8;font-size:14px;color:rgba(255,255,255,0.8)">${sermon.ai_summary}</div>
      </div>`,
    });
    setEmailing(false);
    setEmailSent(true);
    setTimeout(() => setEmailSent(false), 3000);
  };

  const cleanedSummary = (sermon.ai_summary || "")
    .replace(/^```html\s*/i, "").replace(/```\s*$/i, "").replace(/^\s*html\s*/i, "").trim();

  return (
    <ReadingDialog title={`Resumen Devocional — ${sermon.title}`} onClose={onClose} className="sermon-surface">
      <div className="flex min-h-0 flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/8 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-ndfm-gold/15 flex items-center justify-center">
              <BookOpen size={16} className="text-ndfm-gold" />
            </div>
            <div>
              <h3 className="font-sans text-[14px] font-bold text-ndfm-gold leading-tight">Resumen Devocional</h3>
              <p className="font-sans text-[10px] text-white/40">{sermon.title} — {sermon.speaker}</p>
            </div>
          </div>
          <button type="button" onClick={onClose} aria-label="Cerrar resumen devocional" className="h-11 w-11 shrink-0 rounded-full bg-calm-paper flex items-center justify-center text-calm-ink hover:bg-calm-sand transition-colors">
            <X size={16} />
          </button>
        </div>

        {/* Scrollable content */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5 sm:px-8 space-y-5">
          {/* Admin controls */}
          <SermonSummaryAdminActions sermon={sermon} onUpdated={onUpdated} />

          {hasSummary ? (
            <>
              {/* Toolbar */}
              <div className="flex items-center gap-2 flex-wrap">
                <SermonListenButton sermon={sermon} />
                <button onClick={handleBookmark}
                  className={`flex items-center gap-1.5 border px-3 py-1.5 rounded-full font-sans text-[10px] font-bold transition-all ${bookmarked ? "bg-ndfm-gold/15 border-ndfm-gold/40 text-ndfm-gold" : "bg-white/5 border-white/10 text-white/60 hover:border-ndfm-gold/30 hover:text-ndfm-gold"}`}>
                  {bookmarked ? <BookmarkCheck size={12} /> : <Bookmark size={12} />} {bookmarked ? "Guardado" : "Guardar"}
                </button>
                <button onClick={() => setShareOpen(true)} className="flex items-center gap-1.5 bg-white/5 border border-white/10 hover:border-ndfm-gold/30 text-white/60 hover:text-ndfm-gold px-3 py-1.5 rounded-full font-sans text-[10px] font-bold transition-all">
                  <Share2 size={12} /> Compartir
                </button>
                <button onClick={handleEmailSummary} disabled={emailing}
                  className={`flex items-center gap-1.5 border px-3 py-1.5 rounded-full font-sans text-[10px] font-bold transition-all ${emailSent ? "bg-green-500/15 border-green-500/30 text-green-400" : "bg-white/5 border-white/10 text-white/60 hover:border-ndfm-gold/30 hover:text-ndfm-gold"}`}>
                  {emailing ? <Loader2 size={12} className="animate-spin" /> : emailSent ? <><CheckCircle2 size={12} /> Enviado</> : <><Mail size={12} /> Email</>}
                </button>
                {sermon.pdf_url && (
                  <a href={sermon.pdf_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 bg-white/5 border border-white/10 hover:border-ndfm-gold/30 text-white/60 hover:text-ndfm-gold px-3 py-1.5 rounded-full font-sans text-[10px] font-bold transition-all">
                    <FileText size={12} /> PDF
                  </a>
                )}
              </div>

              <SermonSummarySections htmlContent={cleanedSummary} sermonId={sermon.id} />

              {sermon.key_takeaways?.length > 0 && (
                <details className="rounded-2xl border border-calm-line bg-calm-paper p-5">
                  <summary className="cursor-pointer font-heading text-lg text-calm-sage">Puntos de Acción · {sermon.key_takeaways.length}</summary>
                  <ol className="mt-4 grid gap-3 md:grid-cols-2">
                    {sermon.key_takeaways.map((text, i) => <li key={i} className="flex items-start gap-3 rounded-xl bg-calm-sand p-3 text-sm leading-relaxed text-calm-ink"><span className="shrink-0 font-semibold text-calm-sage">{i + 1}.</span><span>{text}</span></li>)}
                  </ol>
                </details>
              )}

              {/* Action Points */}
              <SummaryActionPoints sermon={sermon} />
            </>
          ) : (
            <div className="text-center py-10">
              <BookOpen size={32} className="text-white/15 mx-auto mb-3" />
              <p className="font-sans text-[13px] text-white/40">No hay resumen disponible aún.</p>
              {isAdmin && <p className="font-sans text-[11px] text-white/25 mt-1">Sube un PDF para generar el resumen con IA.</p>}
            </div>
          )}
        </div>
      </div>

      {shareOpen && <SummaryShareModal sermon={sermon} summaryHtml={cleanedSummary} onClose={() => setShareOpen(false)} />}
    </ReadingDialog>
  );
}