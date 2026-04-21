import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Menu, X, ArrowLeft } from "lucide-react";

const LINKS = [
  { label: "Inicio", id: "uni-hero" },
  { label: "Quiénes Somos", id: "uni-about" },
  { label: "Cursos", id: "uni-courses" },
  { label: "Por qué Estudiar", id: "uni-benefits" },
  { label: "Mentores", id: "uni-speakers" },
  { label: "Campus", id: "uni-venue" },
  { label: "FAQ", id: "uni-faq" },
];

export default function UniversityNav() {
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 60);
    window.addEventListener("scroll", handler, { passive: true });
    return () => window.removeEventListener("scroll", handler);
  }, []);

  const scrollTo = (id) => {
    setMobileOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? "bg-[#101435]/95 backdrop-blur-xl border-b border-white/10" : "bg-transparent"}`}
      style={{ paddingTop: "env(safe-area-inset-top)" }}>
      <div className="max-w-[1200px] mx-auto px-4 lg:px-6 flex items-center justify-between h-[68px]">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate("/")} className="text-white/50 hover:text-white mr-2"><ArrowLeft size={18} /></button>
          <button onClick={() => scrollTo("uni-hero")} className="flex items-center gap-2">
            <img src="https://media.base44.com/images/public/69d3233a0a95b78e1102b256/f7e2ca69c_RedUCDHLogo21.jpg" alt="Universidad Dimensiones" className="h-11 w-11 rounded-full object-cover" />
            <span className="hidden sm:block font-sans font-bold text-ndfm-gold text-[14px] tracking-[1.5px] ml-1">Universidad Dimensiones</span>
          </button>
        </div>

        <ul className="hidden lg:flex items-center gap-1">
          {LINKS.map(l => (
            <li key={l.id}>
              <button onClick={() => scrollTo(l.id)} className="font-sans text-[13px] font-semibold text-white/80 px-3 py-2 rounded hover:text-white hover:bg-white/[0.08] transition-colors">
                {l.label}
              </button>
            </li>
          ))}
        </ul>

        <div className="hidden lg:flex items-center gap-2">
          <a href="https://ucdhuniversity.org/uch/moodle/login/signup.php" target="_blank" rel="noopener noreferrer"
            className="font-sans text-[13px] font-bold text-white px-5 py-2 rounded-lg border-2 border-white/40 hover:border-white hover:bg-white/[0.08] transition-all">
            Regístrate
          </a>
          <a href="https://ucdhuniversity.org/uch/moodle/login/index.php" target="_blank" rel="noopener noreferrer"
            className="font-sans text-[13px] font-bold text-white bg-[#764DF0] px-5 py-2.5 rounded-lg hover:bg-[#442490] transition-colors">
            Ingresa
          </a>
        </div>

        <button onClick={() => setMobileOpen(!mobileOpen)} className="lg:hidden text-white p-2">
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {mobileOpen && (
        <div className="lg:hidden bg-[#101435]/97 backdrop-blur-xl border-t border-white/10 px-4 pb-4">
          {LINKS.map(l => (
            <button key={l.id} onClick={() => scrollTo(l.id)} className="block w-full text-left font-sans text-[14px] font-semibold text-white/80 py-3 border-b border-white/5 hover:text-[#764DF0]">
              {l.label}
            </button>
          ))}
          <div className="flex gap-2 mt-4">
            <a href="https://ucdhuniversity.org/uch/moodle/login/signup.php" target="_blank" rel="noopener noreferrer"
              className="flex-1 text-center font-sans text-[13px] font-bold text-white py-3 rounded-lg border-2 border-white/40">Regístrate</a>
            <a href="https://ucdhuniversity.org/uch/moodle/login/index.php" target="_blank" rel="noopener noreferrer"
              className="flex-1 text-center font-sans text-[13px] font-bold text-white bg-[#764DF0] py-3 rounded-lg">Ingresa</a>
          </div>
        </div>
      )}
    </nav>
  );
}