import { useNavigate } from "react-router-dom";

export default function UniversityFooter() {
  const navigate = useNavigate();
  return (
    <footer className="bg-[#07060F] pt-14 pb-8 px-6 lg:px-12 border-t border-purple-500/10">
      <div className="max-w-[1280px] mx-auto">
        <div className="grid lg:grid-cols-[260px_1fr] gap-12 pb-10 border-b border-white/8 mb-8">
          <div>
            <div className="flex items-center gap-2.5 mb-4">
              <img src="https://media.base44.com/images/public/69d3233a0a95b78e1102b256/f618041f0_RedUCDHLogo19.jpg" alt="Universidad Dimensiones" className="h-10 rounded-full border border-purple-500/30" />
              <div className="leading-none">
                <span className="block text-[16px] font-extrabold text-white">Dimensiones</span>
                <span className="block text-[10px] font-semibold text-purple-400/60 tracking-[1px] uppercase">Universidad UCDH</span>
              </div>
            </div>
            <p className="text-[14px] text-white/40 leading-relaxed mb-5 max-w-[260px]">
              Formando hijos con identidad en Cristo, líderes con carácter y ministros que transforman.
            </p>
            <p className="text-[12px] text-white/20">By Red Apostólica UCDH</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-8">
            <div>
              <h4 className="text-[11px] font-bold text-white/25 uppercase tracking-wider mb-4">Plataforma</h4>
              <div className="flex flex-col gap-2.5">
                <a href="https://ucdhuniversity.org/uch/moodle/login/signup.php" target="_blank" rel="noopener noreferrer" className="text-[14px] text-white/40 hover:text-purple-400 transition-colors">Regístrate</a>
                <a href="https://ucdhuniversity.org/uch/moodle/login/index.php" target="_blank" rel="noopener noreferrer" className="text-[14px] text-white/40 hover:text-purple-400 transition-colors">Ingresa al Moodle</a>
              </div>
            </div>
            <div>
              <h4 className="text-[11px] font-bold text-white/25 uppercase tracking-wider mb-4">NDFM</h4>
              <div className="flex flex-col gap-2.5">
                <button onClick={() => navigate("/")} className="text-[14px] text-white/40 hover:text-purple-400 transition-colors text-left">Inicio NDFM</button>
                <button onClick={() => navigate("/comunidad")} className="text-[14px] text-white/40 hover:text-purple-400 transition-colors text-left">Comunidad</button>
              </div>
            </div>
            <div>
              <h4 className="text-[11px] font-bold text-white/25 uppercase tracking-wider mb-4">Contacto</h4>
              <address className="text-[14px] text-white/40 not-italic leading-relaxed">
                Grandville, Michigan<br />
                Presencial & Online
              </address>
            </div>
          </div>
        </div>

        <p className="text-center text-[12px] text-white/15">
          © {new Date().getFullYear()} Universidad: Dimensiones — Una Casa de Hijos (UCDH) — Todos los derechos reservados.
        </p>
      </div>
    </footer>
  );
}