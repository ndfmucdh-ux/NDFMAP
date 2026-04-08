import { useNavigate, useLocation } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

export default function BackButton({ fallback = "/" }) {
  const navigate = useNavigate();
  const location = useLocation();
  
  const handleBack = () => {
    if (window.history.state && window.history.state.idx > 0) {
      navigate(-1);
    } else {
      navigate(fallback, { replace: true });
    }
  };

  return (
    <button
      onClick={handleBack}
      className="inline-flex items-center gap-2 font-sans text-[12px] font-semibold text-white/45 hover:text-ndfm-gold transition-colors duration-200"
    >
      <ArrowLeft size={14} />
      Volver
    </button>
  );
}