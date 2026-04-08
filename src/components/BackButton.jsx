import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

export default function BackButton({ fallback = "/" }) {
  const navigate = useNavigate();
  
  const handleBack = () => {
    if (window.history.length > 2) {
      navigate(-1);
    } else {
      navigate(fallback);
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