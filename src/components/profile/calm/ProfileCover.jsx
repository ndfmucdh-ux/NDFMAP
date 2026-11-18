import { useRef, useState } from 'react';
import { Camera, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import useTx from '@/components/conectar/useTx';
import PrivateImage from '@/components/shared/PrivateImage';

const MAX_BYTES = 10 * 1024 * 1024;
const btn = 'flex min-h-11 items-center gap-2 rounded-full bg-black/55 px-4 font-body text-xs font-semibold text-on-image backdrop-blur-sm hover:bg-black/70 disabled:opacity-60';

/** Wide cover photo at the top of the profile. Members can upload any photo or go back to the default. */
export default function ProfileCover() {
  const { user, checkAppState } = useAuth();
  const tx = useTx();
  const input = useRef(null);
  const [busy, setBusy] = useState(false);
  const cover = user.cover_uri;

  const saveCover = async (value, message) => {
    setBusy(true);
    try {
      await base44.auth.updateMe({ cover_uri: value });
      await checkAppState();
      toast.success(message);
    } catch { toast.error(tx('No se pudo guardar la portada.', 'Could not save the cover.')); }
    setBusy(false);
  };

  const pick = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) return toast.error(tx('Elige una imagen.', 'Please choose an image.'));
    if (file.size > MAX_BYTES) return toast.error(tx('La imagen pesa más de 10 MB.', 'The image is larger than 10 MB.'));
    setBusy(true);
    try {
      const { file_uri } = await base44.integrations.Core.UploadPrivateFile({ file });
      await saveCover(file_uri, tx('Portada actualizada.', 'Cover updated.'));
    } catch {
      toast.error(tx('No se pudo subir la imagen.', 'Could not upload the image.'));
      setBusy(false);
    }
  };

  return (
    <div className="absolute inset-0 overflow-hidden">
      {!cover && <div className="absolute inset-0 bg-gradient-to-br from-calm-sage/40 via-calm-sand to-calm-paper" aria-hidden="true" />}
      {cover && <PrivateImage src={cover} alt="" className="absolute inset-0 h-full w-full object-cover" />}
      {cover && <div className="absolute inset-0 bg-black/45" aria-hidden="true" />}
      <div className="absolute right-3 top-3 z-10 flex gap-2">
        <button type="button" onClick={() => input.current?.click()} disabled={busy} className={btn}>
          {busy ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" /> : <Camera size={15} />}
          {cover ? tx('Cambiar portada', 'Change cover') : tx('Añadir portada', 'Add cover')}
        </button>
        {cover && (
          <button type="button" onClick={() => saveCover(null, tx('Portada eliminada.', 'Cover removed.'))} disabled={busy} aria-label={tx('Quitar portada', 'Remove cover')} className={`${btn} px-3`}>
            <Trash2 size={15} />
          </button>
        )}
      </div>
      <input ref={input} type="file" accept="image/*" className="hidden" onChange={pick} />
    </div>
  );
}