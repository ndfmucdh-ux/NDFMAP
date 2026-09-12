import { useNavigate } from "react-router-dom";
import { useLanguage } from '@/context/LanguageContext';

export default function HomeReturnButton() {
  const navigate = useNavigate();
  const { t } = useLanguage();

  return (
    <button
      type="button"
      onClick={() => navigate("/")}
      className="inline-flex items-center justify-center rounded-full border border-ndfm-gold bg-transparent px-5 py-2.5 font-sans text-[13px] font-bold text-ndfm-gold transition-colors hover:bg-ndfm-gold hover:text-ndfm-dark"
    >
      ← {t('common.returnHome')}
    </button>
  );
}