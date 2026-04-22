import { useState } from "react";
import { Bookmark, Share2, Mail, FileText, Copy, QrCode, Check, Loader2, ExternalLink } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";

export default function ContentActionBar({
  title = "",
  shareUrl = "",
  textContent = "",
  pdfUrl = "",
  emailSubject = "",
  compact = false,
}) {
  const { user } = useAuth();
  const [copied, setCopied] = useState(false);
  const [emailing, setEmailing] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [showQR, setShowQR] = useState(false);
  const [saved, setSaved] = useState(false);

  const url = shareUrl || window.location.href;

  const handleShare = async () => {
    if (navigator.share) {
      navigator.share({ title, url });
    } else {
      navigator.clipboard.writeText(url);
      toast.success("¡Enlace copiado!");
    }
  };

  const handleCopy = () => {
    const text = textContent || title;
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success("Texto copiado");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleEmail = async () => {
    if (!user?.email) { toast.error("Inicia sesión primero"); return; }
    setEmailing(true);
    const body = `
<div style="font-family:Georgia,serif;max-width:600px;margin:auto;padding:32px;background:#171411;color:#fff;border-radius:20px;border:1px solid rgba(209,171,92,0.3)">
  <div style="text-align:center;margin-bottom:24px">
    <img src="https://media.base44.com/images/public/69d3233a0a95b78e1102b256/d9585c218_IMG_1325.jpeg" style="width:56px;height:56px;border-radius:50%;object-fit:cover" />
    <p style="color:#D1AB5C;font-size:10px;font-weight:800;letter-spacing:3px;margin-top:8px">NACIÓN DE FE MICHIGAN</p>
  </div>
  <h1 style="color:#D1AB5C;font-size:22px;text-align:center;margin-bottom:8px">${title}</h1>
  <div style="width:40px;height:3px;background:#D1AB5C;margin:12px auto 20px;border-radius:99px"></div>
  <div style="line-height:1.9;font-size:15px;color:rgba(255,255,255,0.8)">${textContent || title}</div>
  ${pdfUrl ? `<div style="text-align:center;margin-top:24px"><a href="${pdfUrl}" style="display:inline-block;background:#D1AB5C;color:#171411;padding:12px 32px;border-radius:12px;font-weight:800;font-size:13px;text-decoration:none">📄 Ver PDF Completo</a></div>` : ""}
  <hr style="border-color:rgba(209,171,92,0.15);margin:28px 0"/>
  <p style="text-align:center;color:rgba(255,255,255,0.25);font-size:10px">Nación de Fe Michigan — UCDH Casa Apostólica de Avivamiento</p>
</div>`;

    await base44.integrations.Core.SendEmail({
      to: user.email,
      subject: emailSubject || `NDFM — ${title}`,
      body,
    });
    setEmailing(false);
    setEmailSent(true);
    toast.success("Email enviado a " + user.email);
    setTimeout(() => setEmailSent(false), 3000);
  };

  const handleSave = () => {
    setSaved(true);
    toast.success("Guardado en tu perfil");
    setTimeout(() => setSaved(false), 2500);
  };

  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(url)}&bgcolor=171411&color=D1AB5C`;
  const logoUrl = "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/d9585c218_IMG_1325.jpeg";

  const btnBase = compact
    ? "flex items-center gap-1 px-2.5 py-1.5 rounded-lg font-sans text-[9px] font-bold transition-all duration-200"
    : "flex items-center gap-1.5 px-3 py-2 rounded-xl font-sans text-[10px] font-bold transition-all duration-200";

  const btnDefault = `${btnBase} bg-white/[0.04] border border-white/[0.08] text-white/50 hover:bg-ndfm-gold/10 hover:border-ndfm-gold/30 hover:text-ndfm-gold`;
  const btnActive = `${btnBase} bg-ndfm-gold/15 border border-ndfm-gold/40 text-ndfm-gold`;

  return (
    <div className="flex items-center gap-1.5 flex-wrap relative" onClick={e => { e.preventDefault(); e.stopPropagation(); }}>
      {/* Save */}
      <motion.button whileTap={{ scale: 0.9 }} onClick={(e) => { e.stopPropagation(); handleSave(); }} className={saved ? btnActive : btnDefault}>
        {saved ? <><Check size={compact ? 10 : 12} /> Guardado</> : <><Bookmark size={compact ? 10 : 12} /> Guardar</>}
      </motion.button>

      {/* Share */}
      <motion.button whileTap={{ scale: 0.9 }} onClick={(e) => { e.stopPropagation(); handleShare(); }} className={btnDefault}>
        <Share2 size={compact ? 10 : 12} /> Compartir
      </motion.button>

      {/* Email */}
      <motion.button
        whileTap={{ scale: 0.9 }}
        onClick={(e) => { e.stopPropagation(); handleEmail(); }}
        disabled={emailing}
        className={emailSent ? btnActive : btnDefault}
      >
        {emailing ? <Loader2 size={compact ? 10 : 12} className="animate-spin" /> : emailSent ? <><Check size={compact ? 10 : 12} /> Enviado</> : <><Mail size={compact ? 10 : 12} /> Email</>}
      </motion.button>

      {/* PDF */}
      {pdfUrl && (
        <a href={pdfUrl} target="_blank" rel="noopener noreferrer" className={btnDefault} onClick={e => e.stopPropagation()}>
          <FileText size={compact ? 10 : 12} /> PDF
        </a>
      )}

      {/* Copy Text */}
      <motion.button whileTap={{ scale: 0.9 }} onClick={(e) => { e.stopPropagation(); handleCopy(); }} className={copied ? btnActive : btnDefault}>
        {copied ? <><Check size={compact ? 10 : 12} /> Copiado</> : <><Copy size={compact ? 10 : 12} /> Copiar</>}
      </motion.button>

      {/* QR */}
      <motion.button whileTap={{ scale: 0.9 }} onClick={(e) => { e.stopPropagation(); setShowQR(!showQR); }} className={showQR ? btnActive : btnDefault}>
        <QrCode size={compact ? 10 : 12} /> QR
      </motion.button>

      {/* QR Popup */}
      <AnimatePresence>
        {showQR && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="fixed z-[200] bg-ndfm-surface border border-ndfm-gold/30 rounded-2xl p-4 shadow-2xl"
            style={{ top: "50%", left: "50%", transform: "translate(-50%, -50%)" }}
            onClick={e => e.stopPropagation()}
          >
            <p className="font-sans text-[9px] text-ndfm-gold font-bold uppercase tracking-wider mb-2 text-center">Escanea para compartir</p>
            <div className="relative w-[160px] h-[160px] mx-auto">
              <img src={qrUrl} alt="QR" className="w-full h-full rounded-xl" />
              <div className="absolute inset-0 flex items-center justify-center">
                <img src={logoUrl} alt="NDFM" className="w-9 h-9 rounded-full border-2 border-ndfm-gold/50 object-cover shadow-lg" />
              </div>
            </div>
            <p className="font-sans text-[8px] text-white/30 text-center mt-2 max-w-[180px] truncate">{url}</p>
            <button onClick={(e) => { e.stopPropagation(); setShowQR(false); }} className="mt-3 w-full py-2 bg-white/10 rounded-xl font-sans text-[11px] text-white/60 font-bold hover:bg-white/20 transition-colors">Cerrar</button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}