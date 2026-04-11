import { Home, BookOpen, Users, User } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";

export default function MobileTabBar() {
  const navigate = useNavigate();
  const location = useLocation();

  const tabs = [
    { label: "Inicio", path: "/", icon: Home },
    { label: "Biblia", path: "/biblia", icon: BookOpen },
    { label: "Comunidad", path: "/comunidad", icon: Users },
    { label: "Perfil", path: "/perfil", icon: User }
  ];

  return (
    <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-[rgba(28,28,30,0.85)] backdrop-blur-[24px] saturate-[1.8] border-t border-white/10 z-[60]" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
      <div className="flex justify-around items-center h-[55px] px-2">
        {tabs.map((tab) => {
          const active = location.pathname === tab.path;
          return (
            <button 
              key={tab.path} 
              onClick={() => {
                navigate(tab.path);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`flex flex-col items-center justify-center w-full h-full pt-1 ${active ? 'text-ndfm-gold' : 'text-[#8E8E93] hover:text-white'} transition-colors`}
            >
              <tab.icon size={24} strokeWidth={active ? 2.5 : 2} className={active ? "fill-ndfm-gold/20" : ""} />
              <span className="text-[10px] font-sans font-medium mt-1 tracking-tight">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}