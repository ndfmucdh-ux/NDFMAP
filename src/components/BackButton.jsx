import { useNavigate, useLocation } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

export default function BackButton({ fallback = "/" }) {
  const navigate = useNavigate();
  const location = useLocation();
  
  const handleBack = (e) => {
    e.preventDefault();
    if (window.history.length > 2) {
      navigate(-1);
    } else {
      navigate(fallback);
    }
  };

  return (
    <button
      type="button"
      onClick={handleBack}
      className="inline-flex items-center gap-2 font-sans text-[12px] font-semibold text-white/70 hover:text-ndfm-gold active:scale-95 transition-all duration-200"
    >
      <ArrowLeft size={14} />
      Volver
    </button>
  );
}