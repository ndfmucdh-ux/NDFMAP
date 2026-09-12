import { AlertCircle, Inbox, Loader2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useLanguage } from '@/context/LanguageContext';

const stateStyles = {
  loading: { icon: Loader2, titleKey: 'state.loading', iconClass: "animate-spin text-ndfm-gold" },
  empty: { icon: Inbox, titleKey: 'state.empty', iconClass: "text-ndfm-gold" },
  error: { icon: AlertCircle, titleKey: 'state.error', iconClass: "text-red-300" },
};

export default function PageState({
  state = "empty",
  title,
  description,
  actionLabel,
  onAction,
  className,
  children,
  headingLevel = 2,
}) {
  const { t } = useLanguage();
  const config = stateStyles[state] || stateStyles.empty;
  const Icon = config.icon;
  const Heading = `h${Math.min(Math.max(Number(headingLevel) || 2, 1), 6)}`;

  return (
    <section
      role={state === "error" ? "alert" : "status"}
      aria-live={state === "loading" ? "polite" : undefined}
      aria-busy={state === "loading"}
      className={cn(
        "mx-auto flex min-h-[260px] w-full max-w-xl flex-col items-center justify-center rounded-3xl border border-white/10 bg-white/[0.03] p-8 text-center",
        className
      )}
    >
      <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/[0.06]">
        <Icon className={cn("h-7 w-7", config.iconClass)} aria-hidden="true" />
      </div>
      <Heading className="font-serif text-2xl font-bold text-white text-balance">
        {title || t(config.titleKey)}
      </Heading>
      {description && (
        <p className="mt-3 max-w-md font-sans text-sm leading-6 text-white/70 text-pretty">
          {description}
        </p>
      )}
      {actionLabel && onAction && (
        <Button onClick={onAction} className="mt-6 bg-ndfm-gold text-ndfm-dark hover:bg-ndfm-gold-light">
          {state === "error" && <RefreshCw className="h-4 w-4" aria-hidden="true" />}
          {actionLabel}
        </Button>
      )}
      {children}
    </section>
  );
}