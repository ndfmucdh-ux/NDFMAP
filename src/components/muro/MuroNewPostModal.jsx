import { useState } from "react";
import PrivateImage from "@/components/shared/PrivateImage";
import { X, Send, Image } from "lucide-react";
import { base44 } from "@/api/base44Client";
import ConnectModal from "@/components/conectar/ConnectModal";
import ConnectChips from "@/components/conectar/ConnectChips";
import { calmInput, calmPrimary } from "@/components/conectar/connectStyles";
import useTx from "@/components/conectar/useTx";

const CATS = ["Agradecimiento", "Sanidad", "Provisión", "Familia", "General"];

export default function MuroNewPostModal({ onClose, onSubmit }) {
  const tx = useTx();
  const [texto, setTexto] = useState("");
  const [categoria, setCategoria] = useState("Agradecimiento");
  const [imageUrl, setImageUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleImage = async (file) => {
    setUploading(true);
    const { file_uri } = await base44.integrations.Core.UploadPrivateFile({ file });
    setImageUrl(file_uri);
    setUploading(false);
  };
  const handleSubmit = async () => {
    if (!texto.trim()) return;
    setSubmitting(true);
    await onSubmit({ texto, categoria, image_url: imageUrl });
    setSubmitting(false);
  };

  return (
    <ConnectModal title={tx("Compartir en el Muro", "Share on the Wall")} onClose={onClose}>
      <div className="space-y-4">
        <ConnectChips label={tx("Categoría", "Category")} value={categoria} onChange={setCategoria} options={CATS.map(c => ({ id: c, label: c }))} />
        <textarea value={texto} onChange={e => setTexto(e.target.value)} rows={4} className={`${calmInput} resize-none`} aria-label={tx("Publicación", "Post")}
          placeholder={tx("Da gracias, comparte un milagro…", "Give thanks, share a miracle…")} />
        {imageUrl ? (
          <div className="relative">
            <PrivateImage src={imageUrl} alt="" className="h-36 w-full rounded-xl object-cover" />
            <button type="button" onClick={() => setImageUrl("")} aria-label={tx("Quitar imagen", "Remove image")} className="absolute right-2 top-2 flex h-9 w-9 items-center justify-center rounded-full bg-calm-paper text-calm-ink"><X size={15} /></button>
          </div>
        ) : (
          <label className="flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-calm-line font-body text-sm text-calm-muted hover:border-calm-sage">
            {uploading ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-calm-line border-t-calm-sage" /> : <Image size={16} />}
            {uploading ? tx("Subiendo…", "Uploading…") : tx("Agregar imagen (opcional)", "Add image (optional)")}
            <input type="file" className="hidden" accept="image/*" onChange={e => e.target.files[0] && handleImage(e.target.files[0])} />
          </label>
        )}
        <p className="text-center font-body text-xs text-calm-muted">{tx("Tu publicación será revisada por el equipo pastoral antes de ser visible.", "Your post will be reviewed by the pastoral team before it appears.")}</p>
        <button type="button" onClick={handleSubmit} disabled={!texto.trim() || submitting} className={`${calmPrimary} w-full`}>
          <Send size={15} /> {submitting ? tx("Publicando…", "Posting…") : tx("Publicar", "Post")}
        </button>
      </div>
    </ConnectModal>
  );
}