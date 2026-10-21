import { useState } from "react";
import { Search, Pin } from "lucide-react";
import { formatDistanceToNowStrict } from "date-fns";
import { es, enUS } from "date-fns/locale";
import { CANALES } from "./chatChannels";
import { calmInput, calmEyebrow } from "@/components/conectar/connectStyles";
import { useLanguage } from "@/context/LanguageContext";
import useTx from "@/components/conectar/useTx";

function preview(msg, tx) {
  if (!msg) return null;
  const text = msg.text?.startsWith("📷") ? tx("📷 Imagen", "📷 Image") : msg.text;
  return `${(msg.user_name || "").split(" ")[0]}: ${text}`;
}

export default function ChatChannelList({ activeId, previews, onSelect }) {
  const tx = useTx();
  const { lang } = useLanguage();
  const [q, setQ] = useState("");
  const list = CANALES.filter(c => tx(c.name, c.name_en).toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="flex h-full flex-col">
      <div className="shrink-0 px-5 pb-4 pt-6">
        <p className={calmEyebrow}>{tx("Conectar", "Connect")}</p>
        <h1 className="mt-1 font-display text-4xl text-calm-ink">{tx("Chat comunitario", "Community chat")}</h1>
        <div className="relative mt-4">
          <Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-calm-muted" aria-hidden="true" />
          <input className={`${calmInput} pl-10`} value={q} onChange={e => setQ(e.target.value)} aria-label={tx("Buscar grupos", "Search groups")} placeholder={tx("Buscar grupos…", "Search groups…")} />
        </div>
      </div>
      <ul className="min-h-0 flex-1 overflow-y-auto px-3 pb-[calc(80px+env(safe-area-inset-bottom))] lg:pb-4">
        {list.map(c => {
          const last = previews[c.id];
          const active = c.id === activeId;
          return (
            <li key={c.id}>
              <button type="button" onClick={() => onSelect(c)} aria-current={active ? "true" : undefined}
                className={`flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-left transition-colors ${active ? "bg-calm-sand" : "hover:bg-calm-paper"}`}>
                <img src={c.image} alt="" loading="lazy" className="h-12 w-12 shrink-0 rounded-full object-cover" />
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2">
                    <span className="truncate font-body text-[15px] font-semibold text-calm-ink">{tx(c.name, c.name_en)}</span>
                    {c.pinned && <Pin size={12} className="shrink-0 text-calm-sage" aria-label={tx("Fijado", "Pinned")} />}
                    {last?.created_date && <span className="ml-auto shrink-0 font-body text-[11px] text-calm-muted">{formatDistanceToNowStrict(new Date(last.created_date), { locale: lang === "en" ? enUS : es })}</span>}
                  </span>
                  <span className="mt-0.5 block truncate font-body text-sm text-calm-muted">{preview(last, tx) || tx(c.desc, c.desc_en)}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}