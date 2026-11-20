import { useState, useMemo } from "react";
import { X, Search, ChevronLeft } from "lucide-react";
import ModalPortal from "@/components/shared/ModalPortal";
import { BOOK_GROUPS } from "./bookGroups";

const norm = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/** Veritas-style picker: testament tabs, search, photo-headed categories, then a chapter grid. */
export default function BookPickerSheet({ open, onClose, books, book, chapter, onPick, lang = "es" }) {
  const [testament, setTestament] = useState(book.id >= 40 ? "NT" : "AT");
  const [query, setQuery] = useState("");
  const [chosen, setChosen] = useState(null);
  const es = lang !== "en";

  const groups = useMemo(() => {
    const q = norm(query.trim());
    return BOOK_GROUPS.filter((g) => q || g.t === testament).map((g) => ({
      ...g,
      items: books.filter((b) => b.id >= g.from && b.id <= g.to && (!q || norm(b.name).includes(q))),
    })).filter((g) => g.items.length);
  }, [books, testament, query]);

  if (!open) return null;
  const close = () => { setChosen(null); setQuery(""); onClose(); };

  return (
    <ModalPortal>
      <div className="calm-dialog fixed inset-0 z-[200] flex flex-col bg-calm-bg" role="dialog" aria-modal="true" aria-label={es ? "Elegir libro" : "Choose book"}>
        <div className="flex items-center gap-2 border-b border-calm-line bg-calm-paper px-3 pb-3 pt-[calc(env(safe-area-inset-top)+0.75rem)]">
          {chosen ? (
            <button onClick={() => setChosen(null)} aria-label={es ? "Volver" : "Back"} className="flex h-11 w-11 items-center justify-center rounded-full text-calm-ink"><ChevronLeft size={22} /></button>
          ) : (
            <div className="relative flex-1">
              <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-calm-muted" />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={es ? "Buscar libro" : "Search book"} className="h-11 w-full rounded-full border border-calm-line bg-calm-bg pl-9 pr-4 font-body text-sm text-calm-ink outline-none focus:border-calm-sage" />
            </div>
          )}
          {chosen && <h2 className="flex-1 font-cinzel text-lg font-semibold text-calm-ink">{chosen.name}</h2>}
          <button onClick={close} aria-label={es ? "Cerrar" : "Close"} className="flex h-11 w-11 items-center justify-center rounded-full text-calm-ink"><X size={20} /></button>
        </div>

        {!chosen && !query && (
          <div className="flex gap-2 px-4 pt-3">
            {[["AT", es ? "Antiguo Testamento" : "Old Testament"], ["NT", es ? "Nuevo Testamento" : "New Testament"]].map(([k, label]) => (
              <button key={k} onClick={() => setTestament(k)} className={`min-h-11 flex-1 rounded-full border px-3 font-cinzel text-xs font-semibold tracking-wide ${testament === k ? "border-calm-gold bg-calm-gold/10 text-calm-gold" : "border-calm-line bg-calm-paper text-calm-muted"}`}>{label}</button>
            ))}
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-4 pb-10 pt-4">
          {chosen ? (
            <div className="grid grid-cols-5 gap-2">
              {Array.from({ length: chosen.chapters }).map((_, i) => (
                <button key={i} onClick={() => { onPick(chosen, i + 1); close(); }} className={`flex aspect-square items-center justify-center rounded-xl border font-body text-sm font-semibold ${chosen.id === book.id && chapter === i + 1 ? "border-calm-sage bg-calm-sage text-calm-paper" : "border-calm-line bg-calm-paper text-calm-ink"}`}>{i + 1}</button>
              ))}
            </div>
          ) : groups.map((g) => (
            <section key={g.key} className="mb-6">
              <div className="relative mb-3 h-20 overflow-hidden rounded-2xl bg-calm-slate">
                <img src={g.photo} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-r from-black/70 to-black/10" />
                <h3 className="absolute bottom-3 left-4 font-cinzel text-lg font-semibold text-white">{es ? g.es : g.en}</h3>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {g.items.map((b) => (
                  <button key={b.id} onClick={() => setChosen(b)} className={`min-h-12 rounded-xl border px-3 py-2 text-left font-body text-sm ${b.id === book.id ? "border-calm-sage bg-calm-sage/10 font-semibold text-calm-ink" : "border-calm-line bg-calm-paper text-calm-ink"}`}>
                    <span className="block leading-snug">{b.name}</span>
                    <span className="text-[11px] text-calm-muted">{b.chapters} {es ? "cap." : "ch."}</span>
                  </button>
                ))}
              </div>
            </section>
          ))}
          {!chosen && !groups.length && <p className="py-10 text-center font-body text-sm text-calm-muted">{es ? "Sin resultados" : "No results"}</p>}
        </div>
      </div>
    </ModalPortal>
  );
}