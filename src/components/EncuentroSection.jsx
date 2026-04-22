import { useState } from "react";
import { Play, X } from "lucide-react";

const VIDEOS = [
  {
    id: "q6ij0k",
    src: "https://streamable.com/e/q6ij0k?loop=0",
    title: "Encuentro! — Episodio 1",
  },
];

const HEADER_IMAGE = "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/encuentro_header.jpg";

export default function EncuentroSection() {
  const [activeVideo, setActiveVideo] = useState(null);

  return (
    <section className="py-8 lg:py-14 px-4 lg:px-20">
      <div className="max-w-[1200px] mx-auto">
        {/* Header banner with uploaded image */}
        <div className="relative rounded-2xl lg:rounded-3xl overflow-hidden mb-8">
          <img
            src="https://media.base44.com/images/public/69d3233a0a95b78e1102b256/77c12f4fd_IMG_4838.jpeg"
            alt="Encuentro!"
            className="w-full h-[180px] sm:h-[220px] lg:h-[280px] object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ndfm-dark via-ndfm-dark/40 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-7">
            <span className="inline-block font-sans text-[9px] font-black tracking-[4px] text-ndfm-gold uppercase mb-2 bg-ndfm-gold/15 border border-ndfm-gold/25 px-3 py-1 rounded-full backdrop-blur">
              PROGRAMA ESPECIAL
            </span>
            <h2 className="font-serif font-black text-white text-[28px] sm:text-[36px] lg:text-[44px] leading-none">
              Encuentro!
            </h2>
            <p className="font-sans text-white/55 text-[12px] sm:text-[14px] mt-2 max-w-[500px]">
              Mensajes cortos y poderosos que transformarán tu semana. Videos especiales de la familia NDFM.
            </p>
          </div>
        </div>

        {/* Video grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {VIDEOS.map((video) => (
            <div key={video.id} className="group">
              {activeVideo === video.id ? (
                <div className="relative rounded-2xl overflow-hidden border border-white/10 bg-black">
                  <button
                    onClick={() => setActiveVideo(null)}
                    className="absolute top-3 right-3 z-20 bg-black/60 hover:bg-black/80 text-white p-1.5 rounded-full transition-colors"
                  >
                    <X size={14} />
                  </button>
                  <div style={{ position: "relative", width: "100%", height: 0, paddingBottom: "56.25%" }}>
                    <iframe
                      allow="fullscreen"
                      allowFullScreen
                      height="100%"
                      src={video.src}
                      width="100%"
                      style={{ border: "none", width: "100%", height: "100%", position: "absolute", left: 0, top: 0, overflow: "hidden" }}
                    />
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => setActiveVideo(video.id)}
                  className="w-full relative rounded-2xl overflow-hidden border border-white/10 hover:border-ndfm-gold/40 bg-ndfm-surface transition-all"
                >
                  <div style={{ position: "relative", width: "100%", height: 0, paddingBottom: "56.25%" }}>
                    <img
                      src={`https://thumbnails.streamable.com/image/${video.id}.jpg`}
                      alt={video.title}
                      className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      onError={(e) => { e.target.style.display = 'none'; }}
                    />
                    <div className="absolute inset-0 bg-black/30 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                      <div className="w-14 h-14 rounded-full bg-ndfm-gold/90 flex items-center justify-center shadow-gold group-hover:scale-110 transition-transform">
                        <Play size={24} className="text-ndfm-dark ml-1" fill="currentColor" />
                      </div>
                    </div>
                  </div>
                  <div className="p-4 text-left">
                    <h3 className="font-sans font-bold text-white text-[14px] group-hover:text-ndfm-gold transition-colors">{video.title}</h3>
                  </div>
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}