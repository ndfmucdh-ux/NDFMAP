import { useState, useEffect } from "react";
import { Search, X, Calendar, Newspaper, Users } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useNavigate } from "react-router-dom";

export default function SearchModal({ isOpen, onClose }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState({ events: [], news: [], ministries: [] });
  const navigate = useNavigate();

  useEffect(() => {
    if (!query) {
      setResults({ events: [], news: [], ministries: [] });
      return;
    }
    
    const search = async () => {
      const [evts, nws, mins] = await Promise.all([
        base44.entities.Evento.list("-date", 100).catch(() => []),
        base44.entities.Noticia.list("-created_date", 100).catch(() => []),
        base44.entities.Ministerio.list("-created_date", 50).catch(() => [])
      ]);
      
      const q = query.toLowerCase();
      setResults({
        events: evts.filter(e => e.title?.toLowerCase().includes(q) || e.description?.toLowerCase().includes(q) || e.category?.toLowerCase().includes(q)),
        news: nws.filter(n => n.title?.toLowerCase().includes(q) || n.excerpt?.toLowerCase().includes(q)),
        ministries: mins.filter(m => m.name?.toLowerCase().includes(q) || m.description?.toLowerCase().includes(q))
      });
    };
    
    const t = setTimeout(search, 300);
    return () => clearTimeout(t);
  }, [query]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] bg-[rgba(0,0,0,0.85)] flex items-start justify-center pt-20 px-6 backdrop-blur-sm" onClick={onClose}>
      <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.3)] rounded-3xl w-full max-w-[600px] overflow-hidden shadow-2xl animate-fade-up" onClick={e => e.stopPropagation()}>
        <div className="flex items-center px-6 py-4 border-b border-white/10">
          <Search size={20} className="text-ndfm-gold flex-shrink-0" />
          <input 
            autoFocus
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Búsqueda Inteligente: eventos, noticias..."
            className="flex-1 bg-transparent border-none text-white font-serif text-[18px] px-4 focus:outline-none placeholder:text-white/30"
          />
          <button onClick={onClose} className="text-white/40 hover:text-white flex-shrink-0"><X size={20} /></button>
        </div>
        
        {query && (
          <div className="p-6 max-h-[60vh] overflow-y-auto space-y-6">
            {results.events.length > 0 && (
              <div>
                <h3 className="font-sans text-[10px] font-bold text-ndfm-gold tracking-wider uppercase mb-3">Eventos ({results.events.length})</h3>
                <div className="space-y-2">
                  {results.events.map(e => (
                    <div key={e.id} onClick={() => { onClose(); navigate("/calendario"); }} className="p-3 bg-white/5 rounded-xl cursor-pointer hover:bg-white/10 flex items-center gap-3">
                      <Calendar size={16} className="text-white/50 flex-shrink-0" />
                      <div>
                        <p className="font-serif font-bold text-white text-[14px]">{e.title}</p>
                        <p className="font-sans text-[11px] text-white/50">{e.date} {e.location ? `· ${e.location}` : ""}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            {results.news.length > 0 && (
              <div>
                <h3 className="font-sans text-[10px] font-bold text-ndfm-gold tracking-wider uppercase mb-3">Noticias ({results.news.length})</h3>
                <div className="space-y-2">
                  {results.news.map(n => (
                    <div key={n.id} onClick={() => { onClose(); navigate("/noticias"); }} className="p-3 bg-white/5 rounded-xl cursor-pointer hover:bg-white/10 flex items-center gap-3">
                      <Newspaper size={16} className="text-white/50 flex-shrink-0" />
                      <div>
                        <p className="font-serif font-bold text-white text-[14px]">{n.title}</p>
                        <p className="font-sans text-[11px] text-white/50 line-clamp-1">{n.excerpt}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {results.ministries.length > 0 && (
              <div>
                <h3 className="font-sans text-[10px] font-bold text-ndfm-gold tracking-wider uppercase mb-3">Ministerios ({results.ministries.length})</h3>
                <div className="space-y-2">
                  {results.ministries.map(m => (
                    <div key={m.id} onClick={() => { onClose(); navigate(m.href); }} className="p-3 bg-white/5 rounded-xl cursor-pointer hover:bg-white/10 flex items-center gap-3">
                      <Users size={16} className="text-white/50 flex-shrink-0" />
                      <div>
                        <p className="font-serif font-bold text-white text-[14px]">{m.name}</p>
                        <p className="font-sans text-[11px] text-white/50 line-clamp-1">{m.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            {results.events.length === 0 && results.news.length === 0 && results.ministries.length === 0 && (
              <div className="text-center py-10">
                <Search size={32} className="text-white/10 mx-auto mb-3" />
                <p className="font-serif text-white/40 text-[16px]">No encontramos resultados para "{query}".<br/>Intenta con otros términos.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}