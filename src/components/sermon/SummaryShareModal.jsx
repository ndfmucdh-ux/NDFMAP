import { useState, useRef } from "react";
import { X, QrCode, FileDown, Share2, Copy, Check } from "lucide-react";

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

  const handleExportPDF = () => {
    const win = window.open("", "_blank");
    if (!win) return;
    win.document.write(`
      <!DOCTYPE html>
      <html lang="es">
      <head>
        <meta charset="UTF-8">
        <title>${shareTitle}</title>
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700;900&family=DM+Sans:wght@400;600;700&display=swap');
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { font-family: 'Playfair Display', Georgia, serif; color: #2E2A25; padding: 48px 40px; max-width: 700px; margin: 0 auto; }
          .header { text-align: center; margin-bottom: 32px; padding-bottom: 24px; border-bottom: 2px solid #D1AB5C; }
          .header h1 { font-size: 24px; font-weight: 900; color: #171411; margin-bottom: 6px; }
          .header p { font-family: 'DM Sans', sans-serif; font-size: 13px; color: #706B61; }
          .brand { font-family: 'DM Sans', sans-serif; font-weight: 800; font-size: 10px; letter-spacing: 3px; color: #D1AB5C; text-transform: uppercase; margin-bottom: 12px; }
          h3 { font-size: 18px; font-weight: 900; color: #D1AB5C; margin-top: 28px; margin-bottom: 12px; }
          p { font-size: 15px; line-height: 1.85; margin-bottom: 16px; color: #3a3530; }
          blockquote { background: #FAF5EB; border-left: 4px solid #D1AB5C; padding: 16px 20px; margin: 16px 0; border-radius: 0 12px 12px 0; font-style: italic; }
          ul { list-style: none; padding: 0; }
          li { padding: 10px 16px; margin-bottom: 8px; background: #FAF5EB; border-radius: 10px; font-size: 14px; font-family: 'DM Sans', sans-serif; }
          li::before { content: '✓ '; color: #D1AB5C; font-weight: 700; }
          .footer { margin-top: 40px; padding-top: 20px; border-top: 1px solid #E0D6C2; text-align: center; font-family: 'DM Sans', sans-serif; font-size: 11px; color: #706B61; }
          @media print { body { padding: 24px; } }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="brand">Nación de Fe Michigan</div>
          <h1>${sermon.title}</h1>
          <p>${sermon.speaker}${sermon.series ? ` · ${sermon.series}` : ""}${sermon.date ? ` · ${sermon.date}` : ""}</p>
        </div>
        ${summaryHtml}
        <div class="footer">
          Nación de Fe Michigan — UCDH Casa Apostólica de Avivamiento<br/>
          ${sermonUrl}
        </div>
        <script>window.onload = function() { window.print(); }</script>
      </body>
      </html>
    `);
    win.document.close();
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
          <button onClick={handleExportPDF} className="w-full flex items-center gap-3 bg-white/5 border border-white/10 text-white font-sans font-bold text-[13px] px-5 py-3.5 rounded-xl hover:border-ndfm-gold/30 hover:text-ndfm-gold transition-all">
            <FileDown size={16} /> Exportar a PDF
          </button>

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