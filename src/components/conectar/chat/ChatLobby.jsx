import { useState } from "react";
import { Search, Pin, ChevronRight } from "lucide-react";
import { CANALES } from "./chatChannels";
import { calmInput, calmEyebrow } from "@/components/conectar/connectStyles";
import useTx from "@/components/conectar/useTx";

export default function ChatLobby({ onSelect }) {
  const tx = useTx();
  const [q, setQ] = useState("");
  const list = CANALES.filter(c => tx(c.name, c.name_en).toLowerCase().includes(q.toLowerCase()));
  const Row = ({ c }) => (
    <button type="button" onClick={() => onSelect(c)} className="flex w-full items-center gap-4 rounded-2xl border border-calm-line bg-calm-paper p-4 text-left transition-colors hover:border-calm-sage">
      <img src={c.image} alt="" loading="lazy" className="h-14 w-14 shrink-0 rounded-full object-cover" />
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-2 truncate font-heading text-base font-semibold text-calm-ink">{tx(c.name, c.name_en)}{c.pinned && <Pin size={13} className="text-calm-sage" aria-label={tx("Fijado", "Pinned")} />}</p>
        <p className="truncate font-body text-sm text-calm-muted">{tx(c.desc, c.desc_en)}</p>
      </div>
      <ChevronRight size={17} className="shrink-0 text-calm-muted" aria-hidden="true" />
    </button>
  );
  return (
    <main className="mx-auto max-w-3xl px-5 py-12">
      <div className="relative">
        <Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-calm-muted" aria-hidden="true" />
        <input className={`${calmInput} pl-10`} value={q} onChange={e => setQ(e.target.value)} aria-label={tx("Buscar grupos", "Search groups")} placeholder={tx("Buscar grupos…", "Search groups…")} />
      </div>
      {["pinned", "groups"].map(kind => {
        const items = list.filter(c => (kind === "pinned" ? c.pinned : !c.pinned));
        if (!items.length) return null;
        return (
          <section key={kind} className="mt-8">
            <p className={calmEyebrow}>{kind === "pinned" ? tx("Fijados", "Pinned") : tx("Grupos", "Groups")}</p>
            <div className="mt-3 space-y-3">{items.map(c => <Row key={c.id} c={c} />)}</div>
          </section>
        );
      })}
    </main>
  );
}