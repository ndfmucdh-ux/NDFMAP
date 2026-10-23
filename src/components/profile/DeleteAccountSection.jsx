import { useState } from "react";
import { Trash2, AlertTriangle } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { toast } from "@/components/ui/use-toast";
import { useLanguage } from '@/context/LanguageContext';
import ConnectModal from "@/components/conectar/ConnectModal";
import { calmInput, calmSecondary } from "@/components/conectar/connectStyles";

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
      await base44.functions.invoke("deleteMyAccount", {});
      await base44.auth.logout("/");
    } catch (error) {
      setDeleting(false);
      const status = error?.response?.status;
      toast({ title: en ? "We could not delete the account" : "No se pudo eliminar la cuenta", description: status === 403
        ? (en ? "Leader and admin accounts must be removed by a super admin." : "Las cuentas de líderes y administradores deben ser eliminadas por un super admin.")
        : (en ? "Please try again or contact an administrator." : "Intenta nuevamente o contacta a un administrador.") });
    }
  };

  const [step, setStep] = useState(1);
  const close = () => { if (deleting) return; setShowConfirm(false); setConfirmText(""); setStep(1); };

  return (
    <>
      <section className="rounded-3xl border border-calm-line bg-calm-paper p-5 sm:p-6">
        <h2 className="font-display text-[22px] text-calm-ink">{en ? "Delete account" : "Eliminar cuenta"}</h2>
        <p className="mt-1 font-body text-sm leading-relaxed text-calm-muted">
          {en ? "This is permanent. Your data, progress, history and preferences will be deleted." : "Esta acción es permanente. Se eliminarán tus datos, progreso, historial y preferencias."}
        </p>
        <button onClick={() => setShowConfirm(true)} className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full border border-destructive/30 px-5 font-body text-sm font-semibold text-destructive hover:bg-destructive/10">
          <Trash2 size={14} /> {en ? "Delete my account" : "Eliminar mi cuenta"}
        </button>
      </section>

      {showConfirm && (
        <ConnectModal title={en ? "Are you sure?" : "¿Estás seguro?"} onClose={close}>
          {step === 1 ? (
          <div className="text-center">
            <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-destructive/10 text-destructive"><AlertTriangle size={26} /></span>
            <p className="mb-5 font-body text-sm leading-relaxed text-calm-muted">
              {en ? "You will lose access to your profile, notes, progress and history. This cannot be undone." : "Perderás el acceso a tu perfil, notas, progreso e historial. Esto no se puede deshacer."}
            </p>
            <div className="flex gap-2">
              <button onClick={close} className={`${calmSecondary} flex-1`}>{en ? "Cancel" : "Cancelar"}</button>
              <button onClick={() => setStep(2)} className="inline-flex min-h-11 flex-1 items-center justify-center rounded-full bg-destructive px-6 font-body text-sm font-semibold text-destructive-foreground">
                {en ? "Continue" : "Continuar"}
              </button>
            </div>
          </div>
          ) : (
          <div className="text-center">
            <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-destructive/10 text-destructive"><AlertTriangle size={26} /></span>
            <p className="mb-5 font-body text-sm leading-relaxed text-calm-muted">
              {en ? "This will permanently delete your account and all associated data. Type " : "Esto eliminará permanentemente tu cuenta y todos los datos asociados. Escribe "}
              <strong className="text-destructive">{confirmWord}</strong>{en ? " to confirm." : " para confirmar."}
            </p>
            <input value={confirmText} onChange={e => setConfirmText(e.target.value.toUpperCase())} disabled={deleting}
              placeholder={en ? 'Type "DELETE"' : 'Escribe "ELIMINAR"'} className={`${calmInput} mb-4 text-center font-semibold tracking-wider`} />
            <div className="flex gap-2">
              <button onClick={close} disabled={deleting} className={`${calmSecondary} flex-1`}>{en ? "Cancel" : "Cancelar"}</button>
              <button onClick={handleDelete} disabled={confirmText !== confirmWord || deleting}
                className="inline-flex min-h-11 flex-1 items-center justify-center rounded-full bg-destructive px-6 font-body text-sm font-semibold text-destructive-foreground disabled:opacity-30">
                {deleting ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-destructive-foreground border-t-transparent" /> : (en ? "Delete" : "Eliminar")}
              </button>
            </div>
          </div>
          )}
        </ConnectModal>
      )}
    </>
  );
}