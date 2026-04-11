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
    <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-[rgba(23,20,17,0.92)] backdrop-blur-xl border-t border-[rgba(209,171,92,0.15)] z-[60]" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
      <div className="flex justify-around items-center h-16 px-2">
        {tabs.map((tab) => {
          const active = location.pathname === tab.path;
          return (
            <button 
              key={tab.path} 
              onClick={() => {
                navigate(tab.path);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`flex flex-col items-center justify-center w-full h-full space-y-1 ${active ? 'text-ndfm-gold' : 'text-white/50 hover:text-white/80'} transition-colors`}
            >
              <tab.icon size={20} className={active ? "fill-ndfm-gold/20" : ""} />
              <span className="text-[10px] font-sans font-medium">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}