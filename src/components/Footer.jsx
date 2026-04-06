const quickLinks = [
  { label: "Inicio", href: "/" },
  { label: "Blog de Predicaciones", href: "/blog-predicaciones" },
  { label: "Calendario", href: "/calendario" },
  { label: "Sistema de Oración", href: "/oracion" },
  { label: "Casas de Vida", href: "/casas-de-vida" },
  { label: "Galería", href: "/galeria" },
];
const ministriesLinks = [
  { label: "SuperKids", href: "/superkids" },
  { label: "YouthVerse", href: "/youthverse" },
  { label: "Hijas del Rey", href: "/hijas-del-rey" },
  { label: "Hijos del Rey", href: "/hijos-del-rey" },
  { label: "Matrimonios de Influencia", href: "/matrimonios" },
  { label: "Voluntarios", href: "/voluntarios" },
];


export default function Footer() {
  const scrollTo = (href) => {
    const el = document.querySelector(href);
    if (el) window.scrollTo({ top: el.offsetTop - 72, behavior: "smooth" });
  };

  return (
    <footer className="bg-[#0F0D0B]">
      {/* Gold bar */}
      <div className="h-[3px] bg-gradient-to-r from-transparent via-ndfm-gold to-transparent" />

      {/* CTA bar */}
      <div className="bg-ndfm-dark border-b border-white/5 py-6 px-6 lg:px-20">
        <div className="max-w-[1200px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="font-serif text-white/70 text-[15px]">¿Nuevo Aquí? Descubre todo lo que NDFM tiene para ti.</p>
          <button
            onClick={() => scrollTo("#visita")}
            className="bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] px-6 py-3 rounded-full shadow-gold hover:bg-ndfm-gold-light hover:scale-[1.03] transition-all duration-200 whitespace-nowrap"
          >
            ¿Nuevo Aquí? Planear Mi Visita →
          </button>
        </div>
      </div>

      {/* Main grid */}
      <div className="px-6 lg:px-20 pt-16 pb-8 max-w-[1200px] mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 mb-14">

          {/* Col 1: Brand */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <img
                src="https://media.base44.com/images/public/69d3233a0a95b78e1102b256/d9585c218_IMG_1325.jpeg"
                alt="Nación de Fe Michigan"
                className="h-14 w-14 object-contain rounded-full"
              />
              <div>
                <p className="font-serif font-semibold text-white text-[16px] leading-tight">Nación de Fe Michigan</p>
            <p className="font-sans text-[10px] text-white/30 tracking-wide">Michigan Campus - UCDH</p>
              </div>
            </div>
            <p className="font-sans text-[10px] text-ndfm-gold/70 tracking-[1.5px] leading-relaxed mb-5">
              Diseño · Paternidad · Reino · Gobierno
            </p>
            <div className="flex gap-2">
              {[
                { icon: "f", href: "https://facebook.com/naciondefe" },
                { icon: "◉", href: "https://instagram.com/naciondefe" },
                { icon: "▶", href: "https://youtube.com/@naciondefe" },
              ].map((s) => (
                <a
                  key={s.icon}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-9 h-9 rounded-full border border-[rgba(209,171,92,0.3)] flex items-center justify-center text-white/50 text-[13px] hover:border-ndfm-gold hover:text-ndfm-gold hover:bg-[rgba(209,171,92,0.08)] transition-all duration-200"
                >
                  {s.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Col 2: Quick links */}
          <div>
            <h5 className="font-sans text-[10px] font-bold tracking-[2px] text-ndfm-gold uppercase mb-5">ENLACES RÁPIDOS</h5>
            <ul className="space-y-2.5">
              {quickLinks.map((link) => (
                <li key={link.label}>
                  <a href={link.href} className="font-sans text-[13px] text-white/45 hover:text-ndfm-gold transition-colors duration-200">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: Ministries */}
          <div>
            <h5 className="font-sans text-[10px] font-bold tracking-[2px] text-ndfm-gold uppercase mb-5">MINISTERIOS</h5>
            <ul className="space-y-2.5">
              {ministriesLinks.map((link) => (
                <li key={link.label}>
                  <a href={link.href} className="font-sans text-[13px] text-white/45 hover:text-ndfm-gold transition-colors duration-200">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 4: Contact */}
          <div>
            <h5 className="font-sans text-[10px] font-bold tracking-[2px] text-ndfm-gold uppercase mb-5">CONTACTO</h5>
            <div className="space-y-3 font-sans text-[13px] text-white/45">
              <p className="leading-relaxed">1601 Galbraith Ave SE Ste 304<br />Grand Rapids, MI</p>
              <p>
                <a href="mailto:naciondefem@ndfmucdh.org" className="hover:text-ndfm-gold transition-colors">
                  naciondefem@ndfmucdh.org
                </a>
              </p>
              <p>
                <a href="tel:+16168182870" className="hover:text-ndfm-gold transition-colors">
                  (+1) 616.818-2870
                </a>
              </p>
              <div className="pt-2 space-y-1.5">
                <p className="text-[11px] font-bold text-ndfm-gold/70 uppercase tracking-wider">Servicios</p>
                <p>Dom · 10:30 AM</p>
                <p>Mié · 7:00 PM</p>
                <p>Vie · 7:30 PM (Jóvenes)</p>
              </div>
            </div>
          </div>

        </div>

        {/* Bottom bar */}
        <div className="border-t border-white/5 pt-7 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="font-sans text-[10px] text-white/20">
            © 2026 Nación de Fe Michigan — ndfmucdh.org. Todos los derechos reservados.
          </p>
          <div className="flex gap-4">
            <button className="font-sans text-[10px] text-white/20 hover:text-white/40 transition-colors">Política de Privacidad</button>
            <button className="font-sans text-[10px] text-white/20 hover:text-white/40 transition-colors">Términos</button>
          </div>
        </div>
      </div>
    </footer>
  );
}