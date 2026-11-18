import { useState, useEffect } from "react";
import { Search, X, Calendar, Newspaper, Users, Video, FileText, BookOpen, Bookmark, ArrowRight, Clock, TrendingUp, Heart, MessageCircle, Flame } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useNavigate } from "react-router-dom";
import { isHiddenDestination } from '@/components/navigation/navigationVisibility';
import { MINISTRY_CATALOG, ministryIdentity } from '@/components/ministry/ministryCatalog';
import { useLanguage } from '@/context/LanguageContext';

const QUICK_LINKS = [
  { key: "devotionals", href: "/devocionales", icon: Flame, color: "text-orange-400" },
  { key: "calendar", href: "/calendario", icon: Calendar, color: "text-cyan-400" },
  { key: "prayer", href: "/oracion", icon: Heart, color: "text-rose-400" },
  { key: "network", href: "/red-ucdh", icon: Users, color: "text-amber-400" },
  { key: "live", href: "/transmision", icon: Video, color: "text-red-400" },
];

export default function SearchModal({ isOpen, onClose }) {
  const { t } = useLanguage();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState({ events: [], news: [], ministries: [], sermons: [], resources: [], devotionals: [], bible: [] });
  const [searching, setSearching] = useState(false);
  const navigate = useNavigate();

  // Cmd+K / Ctrl+K global shortcut
  useEffect(() => {
    const handler = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        if (isOpen) onClose();
        // Parent component handles opening via its own state
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [isOpen, onClose]);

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
          base44.entities.Evento.list("-date", 30).catch(() => []),
          base44.entities.Noticia.list("-created_date", 30).catch(() => []),
          base44.entities.Ministerio.list("-created_date", 30).catch(() => []),
          base44.entities.Sermon.list("-created_date", 40).catch(() => []),
          base44.entities.RecursoDescargable.list("-created_date", 30).catch(() => []),
          base44.entities.Devocional.list("-created_date", 30).catch(() => [])
        ]);
        
        let bibleResults = [];
        try {
          const bibleRes = await fetch(`https://bolls.life/search/BTX3/?search=${encodeURIComponent(query)}&match_case=false&match_whole=false`);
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
          ministries: [...MINISTRY_CATALOG, ...mins.filter(m => !ministryIdentity(m.href))].filter(m => !isHiddenDestination(m.href) && (m.name?.toLowerCase().includes(q) || m.description?.toLowerCase().includes(q))),
          sermons: sermonsData.filter(s => s.network !== 'fcd' && (s.title?.toLowerCase().includes(q) || s.speaker?.toLowerCase().includes(q) || s.series?.toLowerCase().includes(q))),
          resources: resourcesData.filter(r => r.title?.toLowerCase().includes(q) || r.description?.toLowerCase().includes(q) || r.category?.toLowerCase().includes(q)),
          devotionals: devosData.filter(d => d.title?.toLowerCase().includes(q) || d.reflexion?.toLowerCase().includes(q) || d.aplicacion?.toLowerCase().includes(q)),
          bible: bibleResults
        });
      } catch (err) {
        console.error(err);
      }
      setSearching(false);
    };
    
    const t = setTimeout(search, 350); // faster debounce — data is lighter now
    return () => clearTimeout(t);
  }, [query]);

  if (!isOpen) return null;

  const totalResults = results.events.length + results.news.length + results.ministries.length + results.sermons.length + results.resources.length + results.devotionals.length + results.bible.length;

  return (
    <div className="fixed inset-0 z-[100] bg-black/70 flex items-start justify-center pt-20 px-6 backdrop-blur-sm" onClick={onClose}>
      <div className="calm-dialog bg-calm-paper text-calm-ink border border-calm-line rounded-3xl w-full max-w-[700px] overflow-hidden shadow-2xl animate-fade-up" onClick={e => e.stopPropagation()}>
        <div className="flex items-center px-6 py-4 border-b border-calm-line">
          <label htmlFor="ndfm-search" className="sr-only">{t('search.label')}</label>
          <Search size={20} className="text-ndfm-gold flex-shrink-0" aria-hidden="true" />
          <input 
            id="ndfm-search"
            autoFocus
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder={t('search.placeholder')}
            className="flex-1 bg-transparent border-none text-calm-ink font-serif text-[18px] px-4 focus:outline-none placeholder:text-calm-muted"
          />
          {searching ? (
            <div className="w-5 h-5 border-2 border-ndfm-gold border-t-transparent rounded-full animate-spin flex-shrink-0 mr-2" />
          ) : null}
          <button onClick={onClose} aria-label={t('search.close')} className="text-calm-muted hover:text-calm-ink flex-shrink-0"><X size={20} /></button>
        </div>
        
        {/* Quick links when no query */}
        {(!query || query.length < 2) && (
          <div className="p-5 space-y-4">
            <div>
              <h3 className="font-sans text-[9px] font-bold text-calm-muted tracking-[2px] uppercase mb-3">{t('search.quickAccess')}</h3>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {QUICK_LINKS.map(link => {
                  const Icon = link.icon;
                  return (
                    <button key={link.href} onClick={() => { onClose(); navigate(link.href); window.scrollTo(0,0); }}
                      className="flex flex-col items-center gap-1.5 py-3 px-2 rounded-xl bg-calm-sand/60 border border-calm-line hover:bg-calm-sand transition-all">
                      <Icon size={18} className={link.color} />
                      <span className="font-sans text-[10px] text-calm-muted font-semibold">{t(`search.quick.${link.key}`)}</span>
                    </button>
                  );
                })}
              </div>
            </div>
            <p className="font-sans text-[10px] text-calm-muted text-center">
              {t('search.shortcutTip', { keys: '⌘K' })}
            </p>
          </div>
        )}

        {query && query.length >= 2 && (
          <div className="p-6 max-h-[65vh] overflow-y-auto space-y-6 custom-scrollbar">
            
            {results.sermons.length > 0 && (
              <div>
                <h3 className="font-sans text-[10px] font-bold text-calm-sage tracking-wider uppercase mb-3">{t('search.groups.messages')} ({results.sermons.length})</h3>
                <div className="space-y-2">
                  {results.sermons.map(s => (
                    <div key={s.id} onClick={() => { onClose(); navigate(`/blog-predicaciones?sermon=${s.id}`); }} className="p-3 bg-calm-sand/60 rounded-xl cursor-pointer hover:bg-calm-sand flex items-center gap-3">
                      <Video size={16} className="text-ndfm-gold/70 flex-shrink-0" />
                      <div className="overflow-hidden">
                        <p className="font-serif font-bold text-calm-ink text-[14px] truncate">{s.title}</p>
                        <p className="font-sans text-[11px] text-calm-muted truncate">{s.speaker} {s.series ? `· ${s.series}` : ""}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {results.bible.length > 0 && (
              <div>
                <h3 className="font-sans text-[10px] font-bold text-calm-sage tracking-wider uppercase mb-3">{t('search.groups.bible')} ({results.bible.length})</h3>
                <div className="space-y-2">
                  {results.bible.map((b, idx) => (
                    <div key={idx} onClick={() => { onClose(); navigate("/biblia"); }} className="p-3 bg-calm-sand/60 rounded-xl cursor-pointer hover:bg-calm-sand border border-calm-line flex items-start gap-3">
                      <BookOpen size={16} className="text-ndfm-gold flex-shrink-0 mt-1" />
                      <div>
                        <p className="font-serif font-bold text-calm-sage text-[13px]">{b.book} {b.chapter}:{b.verse}</p>
                        <p className="font-serif text-[14px] text-calm-ink line-clamp-2 italic">"{b.text}"</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {results.resources.length > 0 && (
              <div>
                <h3 className="font-sans text-[10px] font-bold text-calm-sage tracking-wider uppercase mb-3">{t('search.groups.resources')} ({results.resources.length})</h3>
                <div className="space-y-2">
                  {results.resources.map(r => (
                    <div key={r.id} onClick={() => { onClose(); navigate("/descargas"); }} className="p-3 bg-calm-sand/60 rounded-xl cursor-pointer hover:bg-calm-sand flex items-center gap-3">
                      <FileText size={16} className="text-calm-muted flex-shrink-0" />
                      <div className="overflow-hidden">
                        <p className="font-serif font-bold text-calm-ink text-[14px] truncate">{r.title}</p>
                        <p className="font-sans text-[11px] text-calm-muted truncate">{r.category} · {r.file_type}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {results.devotionals.length > 0 && (
              <div>
                <h3 className="font-sans text-[10px] font-bold text-calm-sage tracking-wider uppercase mb-3">{t('search.groups.devotionals')} ({results.devotionals.length})</h3>
                <div className="space-y-2">
                  {results.devotionals.map(d => (
                    <div key={d.id} onClick={() => { onClose(); navigate(`/devocionales?id=${d.id}`); }} className="p-3 bg-calm-sand/60 rounded-xl cursor-pointer hover:bg-calm-sand flex items-center gap-3">
                      <Bookmark size={16} className="text-calm-muted flex-shrink-0" />
                      <div className="overflow-hidden">
                        <p className="font-serif font-bold text-calm-ink text-[14px] truncate">{d.title}</p>
                        <p className="font-sans text-[11px] text-calm-muted truncate">{d.dia || d.fecha || t('search.reflection')}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {results.events.length > 0 && (
              <div>
                <h3 className="font-sans text-[10px] font-bold text-calm-sage tracking-wider uppercase mb-3">{t('search.groups.events')} ({results.events.length})</h3>
                <div className="space-y-2">
                  {results.events.map(e => (
                    <div key={e.id} onClick={() => { onClose(); navigate("/calendario"); }} className="p-3 bg-calm-sand/60 rounded-xl cursor-pointer hover:bg-calm-sand flex items-center gap-3">
                      <Calendar size={16} className="text-calm-muted flex-shrink-0" />
                      <div>
                        <p className="font-serif font-bold text-calm-ink text-[14px]">{e.title}</p>
                        <p className="font-sans text-[11px] text-calm-muted">{e.date} {e.location ? `· ${e.location}` : ""}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            {results.news.length > 0 && (
              <div>
                <h3 className="font-sans text-[10px] font-bold text-calm-sage tracking-wider uppercase mb-3">{t('search.groups.news')} ({results.news.length})</h3>
                <div className="space-y-2">
                  {results.news.map(n => (
                    <div key={n.id} onClick={() => { onClose(); navigate("/noticias"); }} className="p-3 bg-calm-sand/60 rounded-xl cursor-pointer hover:bg-calm-sand flex items-center gap-3">
                      <Newspaper size={16} className="text-calm-muted flex-shrink-0" />
                      <div>
                        <p className="font-serif font-bold text-calm-ink text-[14px]">{n.title}</p>
                        <p className="font-sans text-[11px] text-calm-muted line-clamp-1">{n.excerpt}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {results.ministries.length > 0 && (
              <div>
                <h3 className="font-sans text-[10px] font-bold text-calm-sage tracking-wider uppercase mb-3">{t('search.groups.ministries')} ({results.ministries.length})</h3>
                <div className="space-y-2">
                  {results.ministries.map(m => (
                    <div key={m.id} onClick={() => { onClose(); navigate(m.href); }} className="p-3 bg-calm-sand/60 rounded-xl cursor-pointer hover:bg-calm-sand flex items-center gap-3">
                      <Users size={16} className="text-calm-muted flex-shrink-0" />
                      <div>
                        <p className="font-serif font-bold text-calm-ink text-[14px]">{m.name}</p>
                        <p className="font-sans text-[11px] text-calm-muted line-clamp-1">{m.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            {!searching && totalResults === 0 && (
              <div className="text-center py-10">
                <Search size={32} className="text-calm-line mx-auto mb-3" />
                <p className="font-serif text-calm-muted text-[16px]">{t('search.empty', { query })}<br/>{t('search.emptyHint')}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}