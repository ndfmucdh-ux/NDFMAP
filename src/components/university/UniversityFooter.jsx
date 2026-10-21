import { useNavigate } from "react-router-dom";

export default function UniversityFooter() {
  const navigate = useNavigate();
  return (
    <footer className="bg-black/30 border-t border-white/[0.06] pt-16 pb-10 px-4 lg:px-20">
      <div className="max-w-[1200px] mx-auto flex flex-col lg:flex-row items-start justify-between gap-10">
        <div>
          <div className="flex items-center gap-2 mb-4">
            <img src="https://media.base44.com/images/public/69d3233a0a95b78e1102b256/f7e2ca69c_RedUCDHLogo21.jpg" alt="Universidad Dimensiones" className="h-12 w-12 rounded-full object-cover" />
            <span className="font-sans font-bold text-white text-[16px]">Dimensiones</span>
          </div>
          <p className="font-sans text-white/55 text-[14px] max-w-[280px] leading-relaxed">
            Formando hijos con identidad en Cristo, líderes con carácter y ministros que transforman.
          </p>
          <div className="flex gap-3 mt-4">
            {[
              { icon: "fa-brands fa-youtube", href: "https://www.youtube.com/@NaciondeFeMichigan" },
              { icon: "fa-brands fa-instagram", href: "#" },
              { icon: "fa-brands fa-facebook", href: "#" },
            ].map((s, i) => (
              <a key={i} href={s.href} target="_blank" rel="noopener noreferrer"
                className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center text-white/60 hover:bg-[#764DF0] hover:text-white transition-all text-[14px]">
                <i className={s.icon} />
              </a>
            ))}
          </div>
        </div>
        <div>
          <h3 className="font-sans font-bold text-white text-[16px] mb-3">Enlaces</h3>
          <div className="flex flex-col gap-2">
            <a href="https://ucdhuniversity.org/uch/moodle/login/signup.php" target="_blank" rel="noopener noreferrer" className="font-sans text-white/55 text-[14px] hover:text-[#764DF0] transition-colors">Regístrate</a>
            <a href="https://ucdhuniversity.org/uch/moodle/login/index.php" target="_blank" rel="noopener noreferrer" className="font-sans text-white/55 text-[14px] hover:text-[#764DF0] transition-colors">Ingresa al Moodle</a>
            <button onClick={() => navigate("/")} className="font-sans text-white/55 text-[14px] hover:text-[#764DF0] transition-colors text-left">Volver a NDFM</button>
          </div>
        </div>
        <div>
          <h3 className="font-sans font-bold text-white text-[16px] mb-3">Contacto</h3>
          <address className="font-sans text-white/55 text-[14px] not-italic leading-relaxed">
            Universidad: Dimensiones<br />
            1601 Arboretum Dr SE 304, Grand Rapids, MI 49546<br />
            Presencial & Online
          </address>
        </div>
      </div>
      <div className="max-w-[1200px] mx-auto border-t border-white/[0.06] mt-10 pt-6 text-center">
        <p className="font-sans text-white/25 text-[13px]">© {new Date().getFullYear()} Universidad: Dimensiones — Awaken Apostolic Network — Todos los derechos reservados.</p>
      </div>
    </footer>
  );
}