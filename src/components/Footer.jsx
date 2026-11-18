import { useNavigate, useLocation } from "react-router-dom";
import CalmHomeFooter from '@/components/home/CalmHomeFooter';
import { useEmbeddedSpace } from '@/components/remodel/EmbeddedSpaceContext';
import { useTenant } from "@/context/TenantContext";
import { BRAND_ASSETS, BRAND_NAMES } from '@/lib/brandAssets';

export default function Footer() {
  const embedded = useEmbeddedSpace();
  const navigate = useNavigate();
  const location = useLocation();
  const { currentCampus } = useTenant();
  const campusName = currentCampus?.name || "Michigan";

  const links = [
    { label: "Inicio", href: "/" },
    { label: "Crecer", href: "/devocionales" },
    { label: "Conectar", href: "/comunidad" },
    { label: "Vivir", href: "/calendario" },
    { label: "Mensajes", href: "/blog-predicaciones" },
    { label: "En Vivo", href: "/transmision" },
    { label: "Sembrar", href: "/donaciones" },
    { label: "The Awaken Collective", href: "/sanctuary" },
    { label: "Mis Envíos", href: "/mis-envios" },
    { label: "Novedades", href: "/changelog" },
    { label: "Política de Privacidad", href: "/privacidad" },
  ];

  if (embedded) return null;
  if (location.pathname !== '/') return <CalmHomeFooter />;

  return (
    <footer className="hidden lg:block bg-ndfm-deeper border-t border-[rgba(209,171,92,0.12)] pt-16 pb-16 px-6 lg:px-20">
      <div className="max-w-[1200px] mx-auto">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-10 mb-10">
          <div className="flex items-center gap-4">
            <img
              src={BRAND_ASSETS.churchRegular || BRAND_ASSETS.churchTransparent}
              alt="NDFM"
              className="h-14 w-14 object-contain"
            />
            <div>
              <p className="font-sans font-black text-ndfm-gold tracking-[3px] text-[14px]">NDFM</p>
              <p className="font-serif text-white/50 text-[12px]">Nación de Fe {campusName}</p>
              <p className="font-sans text-white/30 text-[10px] tracking-wider">{BRAND_NAMES.network}</p>
            </div>
          </div>
          <nav aria-label="Enlaces del pie de página" className="flex flex-wrap gap-x-6 gap-y-3">
            {links.map(l => (
              <button key={l.label} onClick={() => { navigate(l.href); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="font-sans text-[12px] text-white/45 hover:text-ndfm-gold transition-colors">
                {l.label}
              </button>
            ))}
          </nav>
        </div>
        <div className="border-t border-white/8 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <p className="font-sans text-[11px] text-white/25">© {new Date().getFullYear()} Awaken Apostolic Network — Nación de Fe {campusName}</p>
            <p className="font-sans text-[9px] text-white/15 mt-1">Todos los derechos reservados.</p>
          </div>
          <a href="https://www.youtube.com/@NaciondeFeMichigan" target="_blank" rel="noopener noreferrer" className="font-sans text-[11px] text-ndfm-gold/50 hover:text-ndfm-gold transition-colors">
            YouTube →
          </a>
        </div>
      </div>
    </footer>
  );
}