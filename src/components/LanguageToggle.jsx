import { useLanguage } from "@/context/LanguageContext";

const LANGS = [
  { code: "es", name: "Español", flag: "🇪🇸" },
  { code: "en", name: "English", flag: "🇺🇸" },
  { code: "pt", name: "Português", flag: "🇧🇷" },
];

/**
 * Language switcher. `variant="menu"` renders a dropdown list (for Nav popover),
 * `variant="cards"` renders selectable rows (for the settings page).
 * data-no-translate ensures the language names stay in their native form.
 */
export default function LanguageToggle({ variant = "menu", onPicked }) {
  const { lang, setLang } = useLanguage();

  const pick = (code) => {
    setLang(code);
    onPicked?.(code);
  };

  if (variant === "cards") {
    return (
      <div className="grid grid-cols-1 gap-2" data-no-translate>
        {LANGS.map((l) => {
          const active = lang === l.code;
          return (
            <button
              key={l.code}
              onClick={() => pick(l.code)}
              className={`flex items-center justify-between py-3 px-3.5 rounded-xl border transition-all ${active ? "bg-sky-500/10 border-sky-400/40" : "bg-white/[0.03] border-white/[0.05] hover:bg-white/[0.06]"}`}
            >
              <span className="flex items-center gap-3 font-sans text-[13px] text-white/80">
                <span className="text-[18px]">{l.flag}</span>
                {l.name}
              </span>
              {active && <span className="font-sans text-[10px] font-bold text-sky-400 uppercase tracking-[2px]">Activo</span>}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div data-no-translate>
      {LANGS.map((l) => (
        <button
          key={l.code}
          onClick={() => pick(l.code)}
          className={`w-full text-left px-4 py-2.5 text-[13px] transition-all rounded-lg mx-1 ${lang === l.code ? "text-ndfm-gold bg-[rgba(209,171,92,0.08)]" : "text-white/70 hover:bg-[rgba(209,171,92,0.08)] hover:text-ndfm-gold"}`}
          style={{ width: "calc(100% - 8px)" }}
        >
          {l.flag} {l.name}
        </button>
      ))}
    </div>
  );
}