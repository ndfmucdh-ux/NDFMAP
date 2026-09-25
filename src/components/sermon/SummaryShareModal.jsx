import { useState, useRef } from "react";
import { X, QrCode, Share2, Copy, Check } from "lucide-react";
import DevotionalPdfButton from '@/components/sermon/DevotionalPdfButton';

export default function SummaryShareModal({ sermon, summaryHtml, onClose }) {
  const [copied, setCopied] = useState(false);
  const [showQr, setShowQr] = useState(false);

  const sermonUrl = `${window.location.origin}/blog-predicaciones?sermon=${sermon.id}`;
  const plainText = new DOMParser().parseFromString(summaryHtml || "", "text/html").body.textContent || "";
  const shareTitle = `${sermon.title} — Resumen Devocional`;

  const handleNativeShare = async () => {
    if (navigator.share) {
      await navigator.share({
        title: shareTitle,
        text: plainText.substring(0, 300) + "...",
        url: sermonUrl,
      });
    } else {
      handleCopy();
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(`${shareTitle}\n\n${plainText}\n\n${sermonUrl}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-[200] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.3)] rounded-3xl p-6 max-w-[380px] w-full shadow-2xl" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-serif font-bold text-white text-[18px]">Compartir Resumen</h3>
          <button onClick={onClose} className="text-white/40 hover:text-white"><X size={18} /></button>
        </div>

        <p className="font-sans text-[12px] text-white/50 mb-5 line-clamp-2">{sermon.title} — {sermon.speaker}</p>

        <div className="space-y-3">
          {/* Native share */}
          <button onClick={handleNativeShare} className="w-full flex items-center gap-3 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] px-5 py-3.5 rounded-xl shadow-gold hover:bg-ndfm-gold-light transition-all">
            <Share2 size={16} /> Compartir
          </button>

          {/* PDF export */}
          <DevotionalPdfButton sermon={sermon} className="w-full flex min-h-11 items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-5 py-3.5 font-sans text-[13px] font-bold text-white hover:border-ndfm-gold/30 hover:text-ndfm-gold" />

          {/* Copy text */}
          <button onClick={handleCopy} className="w-full flex items-center gap-3 bg-white/5 border border-white/10 text-white font-sans font-bold text-[13px] px-5 py-3.5 rounded-xl hover:border-ndfm-gold/30 hover:text-ndfm-gold transition-all">
            {copied ? <Check size={16} className="text-green-400" /> : <Copy size={16} />}
            {copied ? "Copiado" : "Copiar Texto"}
          </button>

          {/* QR Code toggle */}
          <button onClick={() => setShowQr(!showQr)} className="w-full flex items-center gap-3 bg-white/5 border border-white/10 text-white font-sans font-bold text-[13px] px-5 py-3.5 rounded-xl hover:border-ndfm-gold/30 hover:text-ndfm-gold transition-all">
            <QrCode size={16} /> Código QR
          </button>

          {showQr && (
            <div className="flex justify-center py-4">
              <div className="bg-white p-3 rounded-2xl shadow-lg">
                <img src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(sermonUrl)}`} alt="QR" className="w-[160px] h-[160px]" />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}