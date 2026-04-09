import { useState, useEffect } from "react";
import { Search, X, Calendar, Newspaper, Users, Video, FileText, BookOpen, Bookmark } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useNavigate } from "react-router-dom";

export default function SearchModal({ isOpen, onClose }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState({ events: [], news: [], ministries: [], sermons: [], resources: [], devotionals: [], bible: [] });
  const [searching, setSearching] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!query || query.length < 2) {
      setResults({ events: [], news: [], ministries: [], sermons: [], resources: [], devotionals: [], bible: [] });
      setSearching(false);
      return;
    }
    
    setSearching(true);
    const search = async () => {
      try {
        const [evts, nws, mins, sermonsData, resourcesData, devosData] = await Promise.all([
          base44.entities.Evento.list("-date", 100).catch(() => []),
          base44.entities.Noticia.list("-created_date", 100).catch(() => []),
          base44.entities.Ministerio.list("-created_date", 50).catch(() => []),
          base44.entities.Sermon.list("-created_date", 100).catch(() => []),
          base44.entities.RecursoDescargable.list("-created_date", 100).catch(() => []),
          base44.entities.Devocional.list("-created_date", 100).catch(() => [])
        ]);
        
        let bibleResults = [];
        try {
          const bibleRes = await fetch(`https://bolls.life/search/RV1960/?search=${encodeURIComponent(query)}&match_case=false&match_whole=false`);
          if (bibleRes.ok) {
            bibleResults = await bibleRes.json();
            // Tomamos un máximo de 5 resultados bíblicos para no saturar
            bibleResults = bibleResults.slice(0, 5).map(v => ({
              ...v,
              text: v.text.replace(/<[^>]+>/g, '').trim()
            }));
          }
        } catch (e) {
          console.error("Bible search error", e);
        }
        
        const q = query.toLowerCase();
        
        setResults({
          events: evts.filter(e => e.title?.toLowerCase().includes(q) || e.description?.toLowerCase().includes(q) || e.category?.toLowerCase().includes(q)),
          news: nws.filter(n => n.title?.toLowerCase().includes(q) || n.excerpt?.toLowerCase().includes(q)),
          ministries: mins.filter(m => m.name?.toLowerCase().includes(q) || m.description?.toLowerCase().includes(q)),
          sermons: sermonsData.filter(s => s.title?.toLowerCase().includes(q) || s.speaker?.toLowerCase().includes(q) || s.series?.toLowerCase().includes(q)),
          resources: resourcesData.filter(r => r.title?.toLowerCase().includes(q) || r.description?.toLowerCase().includes(q) || r.category?.toLowerCase().includes(q)),
          devotionals: devosData.filter(d => d.title?.toLowerCase().includes(q) || d.reflexion?.toLowerCase().includes(q) || d.aplicacion?.toLowerCase().includes(q)),
          bible: bibleResults
        });
      } catch (err) {
        console.error(err);
      }
      setSearching(false);
    };
    
    const t = setTimeout(search, 500);
    return () => clearTimeout(t);
  }, [query]);

  if (!isOpen) return null;

  const totalResults = results.events.length + results.news.length + results.ministries.length + results.sermons.length + results.resources.length + results.devotionals.length + results.bible.length;

  return (
    <div className="fixed inset-0 z-[100] bg-[rgba(0,0,0,0.85)] flex items-start justify-center pt-20 px-6 backdrop-blur-sm" onClick={onClose}>
      <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.3)] rounded-3xl w-full max-w-[700px] overflow-hidden shadow-2xl animate-fade-up" onClick={e => e.stopPropagation()}>
        <div className="flex items-center px-6 py-4 border-b border-white/10">
          <Search size={20} className="text-ndfm-gold flex-shrink-0" />
          <input 
            autoFocus
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Buscar eventos, sermones, recursos, versículos..."
            className="flex-1 bg-transparent border-none text-white font-serif text-[18px] px-4 focus:outline-none placeholder:text-white/30"
          />
          {searching ? (
            <div className="w-5 h-5 border-2 border-ndfm-gold border-t-transparent rounded-full animate-spin flex-shrink-0 mr-2" />
          ) : null}
          <button onClick={onClose} className="text-white/40 hover:text-white flex-shrink-0"><X size={20} /></button>
        </div>
        
        {query && query.length >= 2 && (
          <div className="p-6 max-h-[65vh] overflow-y-auto space-y-6 custom-scrollbar">
            
            {results.sermons.length > 0 && (
              <div>
                <h3 className="font-sans text-[10px] font-bold text-ndfm-gold tracking-wider uppercase mb-3">Mensajes y Predicaciones ({results.sermons.length})</h3>
                <div className="space-y-2">
                  {results.sermons.map(s => (
                    <div key={s.id} onClick={() => { onClose(); navigate(`/blog-predicaciones?sermon=${s.id}`); }} className="p-3 bg-white/5 rounded-xl cursor-pointer hover:bg-white/10 flex items-center gap-3">
                      <Video size={16} className="text-ndfm-gold/70 flex-shrink-0" />
                      <div className="overflow-hidden">
                        <p className="font-serif font-bold text-white text-[14px] truncate">{s.title}</p>
                        <p className="font-sans text-[11px] text-white/50 truncate">{s.speaker} {s.series ? `· ${s.series}` : ""}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {results.bible.length > 0 && (
              <div>
                <h3 className="font-sans text-[10px] font-bold text-ndfm-gold tracking-wider uppercase mb-3">La Biblia ({results.bible.length})</h3>
                <div className="space-y-2">
                  {results.bible.map((b, idx) => (
                    <div key={idx} onClick={() => { onClose(); navigate("/biblia"); }} className="p-3 bg-[#FAF5EB]/10 rounded-xl cursor-pointer hover:bg-[#FAF5EB]/20 border border-[#D1AB5C]/20 flex items-start gap-3">
                      <BookOpen size={16} className="text-ndfm-gold flex-shrink-0 mt-1" />
                      <div>
                        <p className="font-serif font-bold text-[#D1AB5C] text-[13px]">{b.book} {b.chapter}:{b.verse}</p>
                        <p className="font-serif text-[14px] text-white/80 line-clamp-2 italic">"{b.text}"</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {results.resources.length > 0 && (
              <div>
                <h3 className="font-sans text-[10px] font-bold text-ndfm-gold tracking-wider uppercase mb-3">Recursos Descargables ({results.resources.length})</h3>
                <div className="space-y-2">
                  {results.resources.map(r => (
                    <div key={r.id} onClick={() => { onClose(); navigate("/descargas"); }} className="p-3 bg-white/5 rounded-xl cursor-pointer hover:bg-white/10 flex items-center gap-3">
                      <FileText size={16} className="text-white/50 flex-shrink-0" />
                      <div className="overflow-hidden">
                        <p className="font-serif font-bold text-white text-[14px] truncate">{r.title}</p>
                        <p className="font-sans text-[11px] text-white/50 truncate">{r.category} · {r.file_type}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {results.devotionals.length > 0 && (
              <div>
                <h3 className="font-sans text-[10px] font-bold text-ndfm-gold tracking-wider uppercase mb-3">Devocionales ({results.devotionals.length})</h3>
                <div className="space-y-2">
                  {results.devotionals.map(d => (
                    <div key={d.id} onClick={() => { onClose(); navigate(`/devocionales?id=${d.id}`); }} className="p-3 bg-white/5 rounded-xl cursor-pointer hover:bg-white/10 flex items-center gap-3">
                      <Bookmark size={16} className="text-white/50 flex-shrink-0" />
                      <div className="overflow-hidden">
                        <p className="font-serif font-bold text-white text-[14px] truncate">{d.title}</p>
                        <p className="font-sans text-[11px] text-white/50 truncate">{d.dia || d.fecha || "Reflexión"}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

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
            
            {!searching && totalResults === 0 && (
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