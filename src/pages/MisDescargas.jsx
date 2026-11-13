import { useState, useEffect } from "react";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import MobileHeader from "../components/MobileHeader";
import BackButton from "../components/BackButton";
import { Download, Trash2, Play, Music, Video, BookOpen, Wifi, WifiOff } from "lucide-react";
import MinistryDailyQuest from "../components/ministry/MinistryDailyQuest";

const TYPE_ICONS = { predicacion: Video, musica: Music, curso: BookOpen };
const TYPE_LABELS = { predicacion: "Predicación", musica: "Música", curso: "Curso" };

export default function MisDescargas() {
  const [downloads, setDownloads] = useState([]);

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("ndfm_downloads") || "[]");
    setDownloads(saved);
  }, []);

  const handleRemove = (id) => {
    const updated = downloads.filter(d => d.id !== id);
    localStorage.setItem("ndfm_downloads", JSON.stringify(updated));
    setDownloads(updated);
  };

  const handleClearAll = () => {
    if (!confirm("¿Eliminar todo el contenido guardado?")) return;
    localStorage.removeItem("ndfm_downloads");
    setDownloads([]);
  };

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />
      <MobileHeader title="Mis Descargas" />

      <div className="relative bg-ndfm-deeper py-28 pt-36 px-6 text-center overflow-hidden">
        <div className="absolute inset-0">
          <img src="https://images.unsplash.com/photo-1609220136736-443140cffec6?w=1600&q=80" alt="" className="w-full h-full object-cover opacity-30" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#1A1714]/80 to-ndfm-dark" />
        </div>
        <div className="relative z-10 max-w-[680px] mx-auto hidden lg:block mb-4"><BackButton fallback="/biblioteca" /></div>
        <div className="relative z-10 max-w-[700px] mx-auto">
          <span className="inline-flex items-center gap-2 bg-ndfm-gold/20 border border-ndfm-gold/30 text-ndfm-gold font-sans text-[10px] font-bold tracking-[3px] uppercase px-5 py-2 rounded-full mb-5">
            <Download size={14} /> CONTENIDO GUARDADO
          </span>
          <h1 className="font-serif font-black text-white text-[36px] lg:text-[48px] leading-tight mb-4">Mis Descargas</h1>
          <p className="font-serif text-white/60 text-[16px]">Accede a sermones y música guardados sin conexión a internet.</p>
        </div>
      </div>

      <div className="pt-8 px-4 lg:px-20 max-w-[900px] mx-auto">
        <MinistryDailyQuest
          ministryId="mis-descargas"
          questTitle="Escucha Offline"
          questDescription="Reproduce un contenido guardado mientras vas en camino"
          xpReward={10}
        />
      </div>
      <div className="py-10 px-4 lg:px-20 max-w-[900px] mx-auto">
        {/* Status Bar */}
        <div className="flex items-center justify-between mb-8 bg-ndfm-surface border border-white/10 rounded-2xl p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-ndfm-gold/10 flex items-center justify-center">
              {navigator.onLine ? <Wifi size={18} className="text-green-400" /> : <WifiOff size={18} className="text-red-400" />}
            </div>
            <div>
              <p className="font-sans text-[13px] font-bold text-white">{downloads.length} elementos guardados</p>
              <p className="font-sans text-[11px] text-white/40">{navigator.onLine ? "Conectado" : "Sin conexión — usando contenido guardado"}</p>
            </div>
          </div>
          {downloads.length > 0 && (
            <button onClick={handleClearAll} className="font-sans text-[11px] font-bold text-red-400 hover:text-red-300 px-4 py-2 rounded-full border border-red-500/20 hover:border-red-500/40 transition-all">
              Limpiar Todo
            </button>
          )}
        </div>

        {downloads.length === 0 ? (
          <div className="text-center py-20 bg-ndfm-surface border border-white/5 rounded-3xl">
            <Download size={48} className="text-white/15 mx-auto mb-4" />
            <h3 className="font-serif font-bold text-white/50 text-[20px] mb-2">Sin descargas</h3>
            <p className="font-sans text-[13px] text-white/30">Guarda contenido desde la Biblioteca para acceder sin conexión.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {downloads.map(item => {
              const Icon = TYPE_ICONS[item.type] || Video;
              return (
                <div key={item.id} className="bg-ndfm-surface border border-white/8 rounded-2xl p-4 flex items-center gap-4 group hover:border-ndfm-gold/30 transition-all">
                  <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0 relative">
                    <img src={item.thumbnail || "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=300&q=80"} alt="" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                      <Icon size={20} className="text-white" />
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-serif font-bold text-white text-[15px] truncate">{item.title}</h3>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="font-sans text-[10px] text-ndfm-gold uppercase font-bold">{TYPE_LABELS[item.type] || item.type}</span>
                      <span className="w-1 h-1 bg-white/20 rounded-full" />
                      <span className="font-sans text-[10px] text-white/40">{item.category}</span>
                      <span className="w-1 h-1 bg-white/20 rounded-full" />
                      <span className="font-sans text-[10px] text-white/30">{item.saved_date}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {item.video_url && (
                      <a href={item.video_url} target="_blank" rel="noopener noreferrer"
                        className="w-9 h-9 rounded-full bg-ndfm-gold/20 flex items-center justify-center text-ndfm-gold hover:bg-ndfm-gold/30 transition-colors">
                        <Play size={16} className="ml-0.5" />
                      </a>
                    )}
                    <button onClick={() => handleRemove(item.id)}
                      className="w-9 h-9 rounded-full bg-red-500/10 flex items-center justify-center text-red-400 hover:bg-red-500/20 transition-colors">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}