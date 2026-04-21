import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Menu, X, ArrowLeft } from "lucide-react";

const LINKS = [
  { label: "Inicio", id: "uni-hero" },
  { label: "Quiénes Somos", id: "uni-about" },
  { label: "Cursos", id: "uni-courses" },
  { label: "Beneficios", id: "uni-benefits" },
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
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 h-16 flex items-center px-4 lg:px-6 ${
      scrolled ? "bg-white/95 backdrop-blur-xl border-b border-gray-100 shadow-sm" : "bg-white/80 backdrop-blur-md"
    }`} style={{ paddingTop: "env(safe-area-inset-top)" }}>
      <div className="max-w-[1280px] mx-auto w-full flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate("/")} className="text-gray-400 hover:text-[#023E87] transition-colors mr-1">
            <ArrowLeft size={18} />
          </button>
          <button onClick={() => scrollTo("uni-hero")} className="flex items-center gap-2.5">
            <img src="https://media.base44.com/images/public/69d3233a0a95b78e1102b256/f618041f0_RedUCDHLogo19.jpg" alt="Universidad Dimensiones" className="h-9 rounded-full" />
            <div className="leading-none">
              <span className="block text-[15px] font-extrabold text-[#14224A]">UCDHU</span>
              <span className="block text-[10px] font-semibold text-[#023E87] tracking-[1px] uppercase">Dimensiones</span>
            </div>
          </button>
        </div>

        <ul className="hidden lg:flex items-center gap-0.5">
          {LINKS.map(l => (
            <li key={l.id}>
              <button onClick={() => scrollTo(l.id)} className="text-[13px] font-medium text-gray-500 px-3 py-1.5 rounded-md hover:text-[#023E87] hover:bg-[#e8f0fb] transition-all">
                {l.label}
              </button>
            </li>
          ))}
        </ul>

        <div className="hidden lg:flex items-center gap-2.5">
          <a href="https://ucdhuniversity.org/uch/moodle/login/signup.php" target="_blank" rel="noopener noreferrer"
            className="text-[13px] font-semibold text-[#023E87] border border-gray-200 px-4 py-2 rounded-md hover:border-[#023E87] hover:bg-[#e8f0fb] transition-all">
            Regístrate
          </a>
          <a href="https://ucdhuniversity.org/uch/moodle/login/index.php" target="_blank" rel="noopener noreferrer"
            className="text-[13px] font-semibold text-white bg-[#023E87] px-4 py-2 rounded-md hover:bg-[#012d63] hover:-translate-y-0.5 hover:shadow-md transition-all">
            Ingresa
          </a>
        </div>

        <button onClick={() => setMobileOpen(!mobileOpen)} className="lg:hidden text-gray-600 p-2">
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {mobileOpen && (
        <div className="lg:hidden absolute top-full left-0 right-0 bg-white border-t border-gray-100 shadow-xl px-4 pb-4">
          {LINKS.map(l => (
            <button key={l.id} onClick={() => scrollTo(l.id)} className="block w-full text-left text-[14px] font-medium text-gray-600 py-3 border-b border-gray-50 hover:text-[#023E87]">
              {l.label}
            </button>
          ))}
          <div className="flex gap-2 mt-4">
            <a href="https://ucdhuniversity.org/uch/moodle/login/signup.php" target="_blank" rel="noopener noreferrer"
              className="flex-1 text-center text-[13px] font-semibold text-[#023E87] py-2.5 rounded-md border border-gray-200">Regístrate</a>
            <a href="https://ucdhuniversity.org/uch/moodle/login/index.php" target="_blank" rel="noopener noreferrer"
              className="flex-1 text-center text-[13px] font-semibold text-white bg-[#023E87] py-2.5 rounded-md">Ingresa</a>
          </div>
        </div>
      )}
    </nav>
  );
}