import { useState } from 'react';
import { User, Camera, Pencil, Check, Mail, Share2 } from 'lucide-react';
import { toast } from 'sonner';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import useTx from '@/components/conectar/useTx';
import AvatarCropper from '@/components/profile/avatar/AvatarCropper';

const ROLE_LABELS = {
  master_admin: ['Master Admin', 'Master Admin'], super_admin: ['Super Admin', 'Super Admin'], admin: ['Administrador', 'Administrator'],
  pastor: ['Pastor', 'Pastor'], group_leader: ['Líder de Grupo', 'Group Leader'], casa_vida_leader: ['Líder Casa de Vida', 'Life House Leader'],
  mentor: ['Mentor', 'Mentor'], pastoral_care: ['Cuidado Pastoral', 'Pastoral Care'],
};

/** Large centered avatar that overlaps the cover, with name, email, role and share. */
export default function ProfileIdentity() {
  const { user, checkAppState } = useAuth();
  const tx = useTx();
  const [uploading, setUploading] = useState(false);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user.profile_name || user.full_name || '');
  const [pickedFile, setPickedFile] = useState(null);
  const onPhoto = !!user.cover_uri;
  const role = ROLE_LABELS[user.role] || ['Miembro', 'Member'];

  const pickAvatar = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (file) setPickedFile(file);
  };

  const uploadAvatar = async (file) => {
    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      await base44.auth.updateMe({ avatar_url: file_url });
      await checkAppState();
      setPickedFile(null);
    } catch { toast.error(tx('No se pudo subir la foto.', 'Could not upload the photo.')); }
    setUploading(false);
  };

  const saveName = async () => {
    if (!name.trim()) return;
    try {
      await base44.auth.updateMe({ profile_name: name.trim() });
      await checkAppState();
      setEditing(false);
      toast.success(tx('Nombre actualizado.', 'Name updated.'));
    } catch { toast.error(tx('No se pudo actualizar el nombre.', 'Could not update the name.')); }
  };

  const share = () => {
    if (navigator.share) navigator.share({ title: user.full_name, url: window.location.href });
    else { navigator.clipboard.writeText(window.location.href); toast.success(tx('¡Enlace copiado!', 'Link copied!')); }
  };

  return (
    <section className="relative z-10 px-6 pb-6 pt-16 text-center">
      <div className="relative mx-auto h-24 w-24 sm:h-28 sm:w-28">
        <div className="gold-glow relative h-full w-full overflow-hidden rounded-full border-4 border-calm-paper bg-calm-sand shadow-lg ring-1 ring-calm-line">
          {user.avatar_url ? <img src={user.avatar_url} alt="" className="absolute inset-0 block h-full w-full max-w-none object-cover" style={{ objectPosition: 'center' }} /> : <div className="flex h-full w-full items-center justify-center"><User size={40} className="text-calm-sage" /></div>}
        </div>
        <label className="absolute bottom-0 right-0 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-4 border-calm-paper bg-calm-sage text-calm-paper" aria-label={tx('Cambiar foto', 'Change photo')}>
          {uploading ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-calm-paper border-t-transparent" /> : <Camera size={16} />}
          <input type="file" accept="image/*" className="hidden" onChange={pickAvatar} disabled={uploading} />
        </label>
      </div>
      {pickedFile && <AvatarCropper file={pickedFile} saving={uploading} onCancel={() => setPickedFile(null)} onSave={uploadAvatar} />}

      {editing ? (
        <div className="mt-4 flex items-center justify-center gap-2">
          <input value={name} onChange={e => setName(e.target.value)} autoFocus className="min-h-11 w-full max-w-[240px] rounded-xl border border-calm-line bg-calm-bg px-4 text-center font-body text-calm-ink focus:border-calm-sage focus:outline-none" />
          <button onClick={saveName} aria-label={tx('Guardar', 'Save')} className="flex h-11 w-11 items-center justify-center rounded-full bg-calm-sage text-calm-paper"><Check size={18} /></button>
        </div>
      ) : (
        <div className="mt-4 flex items-center justify-center gap-1">
          <h1 className={`font-display text-3xl leading-tight sm:text-4xl ${onPhoto ? 'text-on-image' : 'text-calm-ink'}`}>{user.profile_name || user.full_name}</h1>
          <button onClick={() => setEditing(true)} aria-label={tx('Editar nombre', 'Edit name')} className={`flex h-10 w-10 items-center justify-center rounded-full hover:text-calm-sage ${onPhoto ? 'text-on-image' : 'text-calm-muted'}`}><Pencil size={15} /></button>
        </div>
      )}

      <p className={`mt-1 flex items-center justify-center gap-1.5 font-body text-sm ${onPhoto ? 'text-on-image' : 'text-calm-muted'}`}><Mail size={13} /><span className="truncate">{user.email}</span></p>
      <div className="mt-4 flex items-center justify-center gap-2">
        <span className="rounded-full bg-calm-sand px-4 py-1.5 font-body text-xs font-semibold text-calm-sage">{tx(...role)}</span>
        <button onClick={share} aria-label={tx('Compartir perfil', 'Share profile')} className={`flex h-9 w-9 items-center justify-center rounded-full border ${onPhoto ? 'border-white/50 bg-black/40 text-on-image' : 'border-calm-line text-calm-muted hover:text-calm-sage'}`}><Share2 size={14} /></button>
      </div>
    </section>
  );
}