import { useState } from "react";
import { Play, X, ChevronDown } from "lucide-react";

const HEADER_IMAGE = "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/127ef9310_uuid2AA4332E-4A92-4FA6-92E1-F16416D86272code001library1type1mode1loctruecaptrue.png";

const CATEGORIES = ["Todos", "Palabra", "Oración", "Testimonios", "Vida Práctica"];

const VIDEOS = [
  {
    id: "q6ij0k",
    src: "https://streamable.com/e/q6ij0k?loop=0",
    title: "Encuentro! — Episodio 1",
    category: "Palabra",
    month: "2026-04",
  },
];

/* Group videos by month (YYYY-MM) */
function groupByMonth(videos) {
  const groups = {};
  for (const v of videos) {
    const key = v.month || "2026-04";
    if (!groups[key]) groups[key] = [];
    groups[key].push(v);
  }
  return Object.entries(groups).sort((a, b) => b[0].localeCompare(a[0]));
}

const MONTH_LABELS = {
  "01": "Enero", "02": "Febrero", "03": "Marzo", "04": "Abril",
  "05": "Mayo", "06": "Junio", "07": "Julio", "08": "Agosto",
  "09": "Septiembre", "10": "Octubre", "11": "Noviembre", "12": "Diciembre",
};

function formatMonth(key) {
  const [year, month] = key.split("-");
  return `${MONTH_LABELS[month] || month} ${year}`;
}

export default function EncuentroSection() {
  const [activeVideo, setActiveVideo] = useState(null);
  const [selectedCat, setSelectedCat] = useState("Todos");

  const filtered = selectedCat === "Todos"
    ? VIDEOS
    : VIDEOS.filter(v => v.category === selectedCat);

  const grouped = groupByMonth(filtered);

  return (
    <section className="py-8 lg:py-14 px-4 lg:px-20">
      <div className="max-w-[1200px] mx-auto">

        {/* ═══ HEADER BANNER ═══ */}
        <div className="relative rounded-2xl lg:rounded-3xl overflow-hidden mb-8">
          <img
            src={HEADER_IMAGE}
            alt="Encuentro! — Ap. Damaris Soria"
            className="w-full h-[100px] sm:h-[140px] lg:h-[180px] object-cover"
          />
        </div>

        {/* ═══ CATEGORY FILTERS ═══ */}
        <div className="flex flex-wrap gap-2 mb-8">
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCat(cat)}
              className={`font-sans text-[11px] font-bold px-4 py-2 rounded-full border transition-all ${
                selectedCat === cat
                  ? "bg-ndfm-gold text-ndfm-dark border-ndfm-gold"
                  : "text-white/50 border-white/10 hover:border-white/30 hover:text-white/70"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* ═══ VIDEOS GROUPED BY MONTH ═══ */}
        {grouped.length === 0 && (
          <p className="font-sans text-white/40 text-[13px] text-center py-10">No hay episodios en esta categoría aún.</p>
        )}

        {grouped.map(([monthKey, videos]) => (
          <div key={monthKey} className="mb-10">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-1.5 h-6 bg-ndfm-gold rounded-full" />
              <h3 className="font-serif font-bold text-white text-[20px] sm:text-[24px]">{formatMonth(monthKey)}</h3>
              <span className="font-sans text-[11px] text-white/30 bg-white/5 px-2.5 py-0.5 rounded-full">{videos.length} {videos.length === 1 ? "episodio" : "episodios"}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {videos.map(video => (
                <VideoCard
                  key={video.id}
                  video={video}
                  isActive={activeVideo === video.id}
                  onPlay={() => setActiveVideo(video.id)}
                  onClose={() => setActiveVideo(null)}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function VideoCard({ video, isActive, onPlay, onClose }) {
  if (isActive) {
    return (
      <div className="relative rounded-2xl overflow-hidden border border-white/10 bg-black">
        <button onClick={onClose} className="absolute top-3 right-3 z-20 bg-black/60 hover:bg-black/80 text-white p-1.5 rounded-full transition-colors">
          <X size={14} />
        </button>
        <div style={{ position: "relative", width: "100%", height: "0px", paddingBottom: "56.250%" }}>
          <iframe
            allow="fullscreen"
            allowFullScreen
            width="100%"
            height="100%"
            src={`https://streamable.com/e/${video.id}?`}
            style={{ border: "none", width: "100%", height: "100%", position: "absolute", left: "0px", top: "0px", overflow: "hidden" }}
          />
        </div>
      </div>
    );
  }

  return (
    <button onClick={onPlay} className="w-full group relative rounded-2xl overflow-hidden border border-white/10 hover:border-ndfm-gold/40 bg-ndfm-surface transition-all text-left">
      <div style={{ position: "relative", width: "100%", height: 0, paddingBottom: "56.25%" }}>
        <img
          src={`https://thumbnails.streamable.com/image/${video.id}.jpg`}
          alt={video.title}
          className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          onError={e => { e.target.style.display = "none"; }}
        />
        <div className="absolute inset-0 bg-black/30 group-hover:bg-black/20 transition-colors flex items-center justify-center">
          <div className="w-14 h-14 rounded-full bg-ndfm-gold/90 flex items-center justify-center shadow-gold group-hover:scale-110 transition-transform">
            <Play size={24} className="text-ndfm-dark ml-1" fill="currentColor" />
          </div>
        </div>
      </div>
      <div className="p-4">
        <span className="inline-block font-sans text-[9px] font-bold tracking-[2px] text-ndfm-gold/70 uppercase mb-1">{video.category}</span>
        <h3 className="font-sans font-bold text-white text-[14px] group-hover:text-ndfm-gold transition-colors">{video.title}</h3>
      </div>
    </button>
  );
}