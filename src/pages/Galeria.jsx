import { useState, useEffect } from "react";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { X, Image as ImageIcon } from "lucide-react";
import { base44 } from "@/api/base44Client";

export default function Galeria() {
  const [lightbox, setLightbox] = useState(null);
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    base44.entities.GaleriaMedia.list('-created_date', 50)
      .then(res => {
        setPhotos(res);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />
      <div className="relative bg-ndfm-deeper py-28 pt-36 px-6 text-center">
        <div className="max-w-[680px] mx-auto">
          <BackButton />
          <div className="mt-8">
            <span className="inline-block bg-ndfm-gold text-ndfm-dark font-sans text-[10px] font-bold tracking-[3px] uppercase px-4 py-2 rounded-full mb-5">GALERÍA</span>
            <h1 className="font-serif font-black text-white mb-4" style={{ fontSize: "clamp(36px,6vw,60px)" }}>Galería y Media</h1>
            <div className="w-8 h-0.5 bg-ndfm-gold mx-auto mb-5" />
            <p className="font-serif text-white/65 text-[17px] leading-relaxed">Momentos de fe, comunidad y la presencia de Dios en nuestra iglesia.</p>
          </div>
        </div>
      </div>

      <div className="py-16 px-6 lg:px-20 min-h-[400px]">
        {loading ? (
          <div className="flex justify-center items-center h-40">
            <div className="w-8 h-8 border-4 border-white/20 border-t-ndfm-gold rounded-full animate-spin"></div>
          </div>
        ) : photos.length === 0 ? (
          <div className="text-center py-20 bg-ndfm-surface border border-white/5 rounded-3xl max-w-[800px] mx-auto">
             <ImageIcon size={48} className="text-white/20 mx-auto mb-4" />
             <p className="font-serif text-white/50 text-[18px]">Aún no hay fotos en la galería.</p>
          </div>
        ) : (
          <div className="max-w-[1200px] mx-auto columns-1 sm:columns-2 lg:columns-3 gap-4 space-y-4">
            {photos.map((item) => (
              <div key={item.id} className="break-inside-avoid cursor-pointer overflow-hidden rounded-2xl group relative" onClick={() => setLightbox(item)}>
                <img src={item.image_url} alt={item.title || "Foto"} className="w-full h-auto object-cover group-hover:scale-[1.04] transition-transform duration-500 rounded-2xl" />
                {item.title && (
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-4 pt-12 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <p className="text-white font-sans font-bold text-[14px]">{item.title}</p>
                    {item.category && <p className="text-ndfm-gold font-sans text-[11px] uppercase tracking-wider">{item.category}</p>}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {lightbox && (
        <div className="fixed inset-0 z-[100] bg-[rgba(0,0,0,0.95)] flex items-center justify-center p-4 backdrop-blur-sm" onClick={() => setLightbox(null)}>
          <button className="absolute top-6 right-6 p-2 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors z-10"><X size={20} /></button>
          <div className="relative max-w-full max-h-[90vh] group">
             <img src={lightbox.image_url} alt={lightbox.title || "Foto"} className="max-w-full max-h-[90vh] object-contain rounded-2xl" onClick={e => e.stopPropagation()} />
             {lightbox.title && (
               <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/90 to-transparent rounded-b-2xl pointer-events-none">
                 <h3 className="text-white font-serif font-bold text-[24px]">{lightbox.title}</h3>
                 {lightbox.category && <p className="text-ndfm-gold font-sans text-[13px] uppercase tracking-wider">{lightbox.category}</p>}
               </div>
             )}
          </div>
        </div>
      )}
      <Footer />
    </div>
  );
}