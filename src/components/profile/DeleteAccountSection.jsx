import { useState } from "react";
import { Trash2, AlertTriangle } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { toast } from "@/components/ui/use-toast";
import { useLanguage } from '@/context/LanguageContext';

export default function DeleteAccountSection() {
  const { lang } = useLanguage();
  const en = lang === 'en';
  const confirmWord = en ? "DELETE" : "ELIMINAR";
  const [showConfirm, setShowConfirm] = useState(false);
  const [confirmText, setConfirmText] = useState("");
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    if (confirmText !== confirmWord) return;
    setDeleting(true);
    try {
      await base44.auth.updateMe({ status: "deleted", deleted_at: new Date().toISOString() });
      await base44.functions.invoke("deleteMyAccount", {});
      await base44.auth.logout("/");
    } catch (error) {
      setDeleting(false);
      toast({ title: en ? "We could not delete the account" : "No se pudo eliminar la cuenta", description: en ? "Please try again or contact an administrator." : "Intenta nuevamente o contacta a un administrador." });
    }
  };

  return (
    <>
      <div className="bg-gradient-to-br from-[#1E1920] to-[#1C1916] border border-red-500/15 rounded-[2rem] p-6 lg:p-8 shadow-[0_0_25px_rgba(220,38,38,0.06)]">
        <h3 className="font-serif font-bold text-white text-[18px] mb-3 flex items-center gap-2">
          <Trash2 size={18} className="text-red-400" /> {en ? "Delete Account" : "Eliminar Cuenta"}
        </h3>
        <p className="font-sans text-[12px] text-white/40 mb-5 leading-relaxed">
          {en ? "This action is permanent. All your data, spiritual progress, history, and preferences will be deleted. It cannot be undone." : "Esta acción es permanente. Se eliminarán todos tus datos, progreso espiritual, historial y preferencias. No se puede deshacer."}
        </p>
        <button
          onClick={() => setShowConfirm(true)}
          className="w-full flex items-center justify-center gap-2 bg-red-500/10 border border-red-500/20 text-red-400 font-sans text-[13px] font-bold px-6 py-3.5 rounded-2xl hover:bg-red-500/20 active:scale-[0.97] transition-all"
        >
          <Trash2 size={14} /> {en ? "Delete My Account" : "Eliminar Mi Cuenta"}
        </button>
      </div>

      {/* Confirmation overlay */}
      {showConfirm && (
        <div className="fixed inset-0 z-[300] bg-black/80 backdrop-blur-md flex items-center justify-center p-6" onClick={() => !deleting && setShowConfirm(false)}>
          <div className="bg-[#1C1916] border border-red-500/30 rounded-3xl p-6 w-full max-w-[380px] text-center" onClick={e => e.stopPropagation()}>
            <div className="w-14 h-14 rounded-full bg-red-500/15 flex items-center justify-center mx-auto mb-4">
              <AlertTriangle size={28} className="text-red-400" />
            </div>
            <h3 className="font-serif font-bold text-white text-[20px] mb-2">{en ? "Are you sure?" : "¿Estás seguro?"}</h3>
            <p className="font-sans text-[13px] text-white/50 mb-6 leading-relaxed">
              {en ? "This will permanently delete your account and all associated data. Type " : "Esta acción eliminará permanentemente tu cuenta y todos los datos asociados. Escribe "}<strong className="text-red-400">{confirmWord}</strong>{en ? " to confirm." : " para confirmar."}
            </p>
            <input
              value={confirmText}
              onChange={e => setConfirmText(e.target.value.toUpperCase())}
              placeholder={en ? 'Type "DELETE"' : 'Escribe "ELIMINAR"'}
              className="w-full bg-black/40 border border-red-500/20 rounded-xl px-4 py-3 text-[14px] text-white text-center font-bold tracking-wider focus:border-red-500/50 outline-none mb-4 placeholder:text-white/20"
              disabled={deleting}
            />
            <div className="flex gap-3">
              <button
                onClick={() => { setShowConfirm(false); setConfirmText(""); }}
                disabled={deleting}
                className="flex-1 bg-white/[0.05] border border-white/10 text-white/70 font-sans font-bold text-[13px] py-3 rounded-xl hover:bg-white/[0.08] transition-colors"
              >
                {en ? "Cancel" : "Cancelar"}
              </button>
              <button
                onClick={handleDelete}
                disabled={confirmText !== confirmWord || deleting}
                className="flex-1 bg-red-500 text-white font-sans font-bold text-[13px] py-3 rounded-xl disabled:opacity-30 disabled:cursor-not-allowed hover:bg-red-600 active:scale-[0.97] transition-all flex items-center justify-center gap-2"
              >
                {deleting ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : (en ? "Delete" : "Eliminar")}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}