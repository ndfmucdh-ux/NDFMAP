import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { User, Search, Bell, Globe } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { base44 } from "@/api/base44Client";
import SearchModal from "./SearchModal";

export default function MobileSideIcons() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [searchOpen, setSearchOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [langOpen, setLangOpen] = useState(false);

  useEffect(() => {
    if (user) {
      base44.entities.Notificacion.list("-date", 50).then(res => {
        const my = res.filter(n => !n.user_email || n.user_email === user.email);
        setUnreadCount(my.filter(n => !n.read).length);
      }).catch(() => {});
    }
  }, [user]);

  const icons = [
    {
      icon: Search,
      label: "Buscar",
      action: () => setSearchOpen(true)
    },
    {
      icon: Bell,
      label: "Alertas",
      action: () => { navigate("/notificaciones"); window.scrollTo(0, 0); },
      badge: unreadCount
    },
    {
      icon: Globe,
      label: "Idioma",
      action: () => setLangOpen(!langOpen)
    }
  ];

  const langs = [
    { code: "es", name: "ES" },
    { code: "en", name: "EN" },
    { code: "pt", name: "PT" },
    { code: "fr", name: "FR" },
  ];

  const handleLang = (code) => {
    setLangOpen(false);
    document.cookie = "googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
    document.cookie = "googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=." + window.location.hostname + ";";
    if (code === "es") { window.location.reload(); return; }
    document.cookie = "googtrans=/es/" + code + "; path=/;";
    document.cookie = "googtrans=/es/" + code + "; path=/; domain=." + window.location.hostname + ";";
    const select = document.querySelector(".goog-te-combo");
    if (select) { select.value = code; select.dispatchEvent(new Event("change")); }
    else { window.location.reload(); }
  };

  return (
    <>
      <div className="lg:hidden fixed left-2 top-[30%] z-50 flex flex-col gap-2">
        {icons.map((item, i) => {
          const Icon = item.icon;
          return (
            <button
              key={i}
              onClick={item.action}
              className="relative w-12 h-12 rounded-2xl bg-[rgba(23,20,17,0.9)] backdrop-blur-xl border border-white/15 flex items-center justify-center shadow-lg hover:border-ndfm-gold/50 transition-all animate-pulse-slow"
              style={{ animationDelay: `${i * 200}ms` }}
            >
              {item.hasAvatar && user?.avatar_url ? (
                <img src={user.avatar_url} className="w-full h-full object-cover rounded-2xl" />
              ) : (
                <Icon size={20} className="text-white/80" />
              )}
              {item.badge > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center">
                  <span className="text-[9px] font-bold text-white">{item.badge > 9 ? "9+" : item.badge}</span>
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Language popup */}
      {langOpen && (
        <div className="lg:hidden fixed left-14 top-1/2 z-50 bg-ndfm-surface border border-white/15 rounded-xl shadow-2xl py-1 backdrop-blur-xl">
          {langs.map(l => (
            <button key={l.code} onClick={() => handleLang(l.code)} className="block w-full px-4 py-2 text-left font-sans text-[12px] text-white/70 hover:text-ndfm-gold hover:bg-white/5">
              {l.name}
            </button>
          ))}
        </div>
      )}

      <SearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />

      <style>{`
        @keyframes pulse-slow {
          0%, 100% { box-shadow: 0 0 0 0 rgba(209,171,92,0.3); }
          50% { box-shadow: 0 0 12px 2px rgba(209,171,92,0.15); }
        }
        .animate-pulse-slow { animation: pulse-slow 3s ease-in-out infinite; }
      `}</style>
    </>
  );
}