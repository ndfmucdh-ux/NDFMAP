import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { useState, useEffect } from "react";
import { Newspaper, ChevronRight } from "lucide-react";
import { base44 } from "@/api/base44Client";

const STATIC_NEWS = [
  { id: "n1", title: "Nueva Serie: 'El Rey y su Reino'", category: "Mensajes", excerpt: "Acompáñanos este domingo mientras iniciamos una nueva serie explorando los principios del Reino.", date: "15 Abr 2026", image_url: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=700&q=80" },
  { id: "n2", title: "Campaña de Recolección de Alimentos", category: "Comunidad", excerpt: "Estaremos recolectando alimentos no perecederos durante todo el mes para bendecir a familias locales.", date: "12 Abr 2026", image_url: "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=700&q=80" },
  { id: "n3", title: "Inscripciones Abiertas para Casas de Vida", category: "Ministerios", excerpt: "Encuentra tu comunidad. Ya están abiertas las inscripciones para el nuevo ciclo de Casas de Vida.", date: "05 Abr 2026", image_url: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=700&q=80" }
];

export default function Noticias() {
  const [noticias, setNoticias] = useState([]);

  useEffect(() => {
    base44.entities.Noticia.list("-created_date", 50).then(data => {
      if (data.length > 0) setNoticias(data);
      else setNoticias(STATIC_NEWS);
    }).catch(() => setNoticias(STATIC_NEWS));
  }, []);

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />
      <div className="relative bg-ndfm-deeper py-28 pt-36 px-6 text-center overflow-hidden">
        <div className="absolute inset-0">
          <img src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1600&q=80" alt="" className="w-full h-full object-cover opacity-30 mix-blend-luminosity" />
          <div className="absolute inset-0 bg-gradient-to-b from-[rgba(15,13,11,0.85)] to-ndfm-dark" />
        </div>
        <div className="relative z-10 max-w-[680px] mx-auto">
          <BackButton />
          <div className="mt-8 transition-all duration-700 opacity-100 translate-y-0">
            <span className="inline-flex items-center gap-2 bg-ndfm-gold/20 border border-ndfm-gold/30 text-ndfm-gold font-sans text-[10px] font-bold tracking-[3px] uppercase px-5 py-2 rounded-full mb-5 shadow-lg backdrop-blur">
              ACTUALIDAD
            </span>
            <h1 className="font-serif font-black text-white mb-4" style={{ fontSize: "clamp(40px,7vw,72px)", lineHeight: 1 }}>Noticias y Anuncios</h1>
            <div className="w-12 h-1 bg-ndfm-gold mx-auto mb-6 rounded-full" />
            <p className="font-serif text-white/70 text-[18px] md:text-[20px] leading-relaxed">Mantente informado sobre lo último que está sucediendo en nuestra comunidad y en la obra de Dios.</p>
          </div>
        </div>
      </div>

      <div className="py-16 px-6 lg:px-20 max-w-[1200px] mx-auto">
        {noticias.length === 0 ? (
          <div className="text-center py-20">
            <Newspaper size={48} className="text-white/20 mx-auto mb-4" />
            <p className="font-serif text-white/40 text-[18px]">No hay noticias disponibles en este momento.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {noticias.map((n, i) => (
              <div key={n.id || i} className="bg-ndfm-surface border border-[rgba(209,171,92,0.12)] rounded-2xl overflow-hidden group hover:border-[rgba(209,171,92,0.4)] transition-all duration-300">
                <div className="relative h-[220px] overflow-hidden">
                  <img src={n.image_url || "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=700&q=80"} alt={n.title} className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[rgba(23,20,17,0.8)] to-transparent" />
                  {n.category && (
                    <span className="absolute top-4 left-4 bg-ndfm-gold text-ndfm-dark font-sans text-[9px] font-bold tracking-wider px-3 py-1 rounded-full">
                      {n.category}
                    </span>
                  )}
                </div>
                <div className="p-6">
                  <span className="font-sans text-[11px] text-ndfm-gold/80 mb-2 block">{n.date}</span>
                  <h3 className="font-serif font-bold text-white text-[18px] mb-3 leading-tight">{n.title}</h3>
                  <p className="font-serif text-white/55 text-[14px] leading-relaxed mb-5 line-clamp-3">
                    {n.excerpt || n.content}
                  </p>
                  <button className="flex items-center gap-1 font-sans text-[12px] font-semibold text-ndfm-gold hover:text-ndfm-gold-light transition-colors">
                    Leer más <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}