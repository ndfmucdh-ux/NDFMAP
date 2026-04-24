import { useState, useRef, useEffect } from "react";
import { Home, BookOpen, Users, User, LayoutGrid, X, Bell, Search, Globe, Heart } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "@/lib/AuthContext";
import { base44 } from "@/api/base44Client";
import SearchModal from "./SearchModal";
import MorePanel from "./MorePanel";

const TABS = [
  { label: "Inicio", path: "/", icon: Home, color: "text-amber-400", glow: "bg-amber-400/10" },
  { label: "Crecer", path: "/devocionales", icon: BookOpen, color: "text-sky-400", glow: "bg-sky-400/10" },
  { label: "Comunidad", path: "/comunidad", icon: Users, color: "text-emerald-400", glow: "bg-emerald-400/10" },
  { label: "Dar", path: "/donaciones", icon: Heart, color: "text-rose-400", glow: "bg-rose-400/10" },
  { label: "Más", path: "__more__", icon: LayoutGrid, color: "text-violet-400", glow: "bg-violet-400/10" },
];

export default function MobileTabBar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const [moreOpen, setMoreOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const tabRefs = useRef([]);
  const [bubbleLeft, setBubbleLeft] = useState(0);
  const [bubbleReady, setBubbleReady] = useState(false);

  useEffect(() => {
    if (!user) return;
    const fetchNotifs = () => {
      base44.entities.Notificacion.list("-date", 50).then(res => {
        const my = res.filter(n => !n.user_email || n.user_email === user.email);
        setUnreadCount(my.filter(n => !n.read).length);
      }).catch(() => {});
    };
    fetchNotifs();
    const interval = setInterval(fetchNotifs, 120000); // 2 min — Nav already polls at 60s
    return () => clearInterval(interval);
  }, [user]);

  // Active index: "More" tab when panel is open, otherwise match route
  const activeIdx = moreOpen
    ? TABS.findIndex(t => t.path === "__more__")
    : TABS.findIndex(t => t.path !== "__more__" && location.pathname === t.path);

  // Position the bubble indicator with CSS transition
  useEffect(() => {
    const idx = activeIdx >= 0 ? activeIdx : -1;
    if (idx >= 0 && tabRefs.current[idx]) {
      const el = tabRefs.current[idx];
      const rect = el.getBoundingClientRect();
      const parent = el.parentElement.getBoundingClientRect();
      const newLeft = rect.left - parent.left + rect.width / 2 - 24;
      setBubbleLeft(newLeft);
      if (!bubbleReady) setBubbleReady(true);
    }
  }, [activeIdx, location.pathname, moreOpen]);

  return (
    <>
      {/* Top-right floating Search, Notifications & Language icons on mobile — vertical stack */}
      <div className="lg:hidden fixed top-0 right-0 z-[51] flex flex-col items-center gap-2 pr-2" style={{ paddingTop: 'calc(env(safe-area-inset-top) + 10px)' }}>
        <button
          onClick={() => setSearchOpen(true)}
          className="w-11 h-11 rounded-2xl bg-[rgba(23,20,17,0.9)] backdrop-blur-xl border border-white/15 flex items-center justify-center text-white/80 active:text-ndfm-gold transition-colors shadow-lg"
          aria-label="Buscar"
        >
          <Search size={18} />
        </button>
        <button
          onClick={() => { navigate('/notificaciones'); window.scrollTo(0,0); }}
          className="w-11 h-11 rounded-2xl bg-[rgba(23,20,17,0.9)] backdrop-blur-xl border border-white/15 flex items-center justify-center text-white/80 active:text-ndfm-gold transition-colors shadow-lg relative"
          aria-label="Notificaciones"
        >
          <Bell size={18} />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center">
              <span className="text-[9px] font-bold text-white">{unreadCount > 9 ? "9+" : unreadCount}</span>
            </span>
          )}
        </button>
        <div className="relative group">
          <button
            className="w-11 h-11 rounded-2xl bg-[rgba(23,20,17,0.9)] backdrop-blur-xl border border-white/15 flex items-center justify-center text-white/80 active:text-ndfm-gold transition-colors shadow-lg"
            aria-label="Idioma"
            onClick={() => {
              const el = document.getElementById('mobile-lang-menu');
              if (el) el.classList.toggle('hidden');
            }}
          >
            <Globe size={18} />
          </button>
          <div id="mobile-lang-menu" className="hidden absolute top-full right-0 mt-1 w-36 bg-[rgba(23,20,17,0.97)] backdrop-blur-xl border border-white/15 rounded-xl shadow-2xl py-1 z-50">
            {[['es','🇪🇸 Español'],['en','🇺🇸 English'],['pt','🇧🇷 Português'],['fr','🇫🇷 Français'],['ht','🇭🇹 Kreyòl']].map(([code, name]) => (
              <button key={code} onClick={() => {
                document.getElementById('mobile-lang-menu')?.classList.add('hidden');
                document.cookie = 'googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
                document.cookie = 'googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=.' + window.location.hostname + ';';
                if (code === 'es') { window.location.reload(); return; }
                document.cookie = 'googtrans=/es/' + code + '; path=/;';
                document.cookie = 'googtrans=/es/' + code + '; path=/; domain=.' + window.location.hostname + ';';
                const select = document.querySelector('.goog-te-combo');
                if (select) { select.value = code; select.dispatchEvent(new Event('change')); }
                else window.location.reload();
              }} className="w-full text-left px-4 py-2.5 text-[12px] text-white/70 hover:bg-white/5 hover:text-ndfm-gold transition-colors">
                {name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* iOS Native Tab Bar */}
      <nav
        className="lg:hidden fixed bottom-0 left-0 right-0 z-[60]"
        style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 2px)' }}
      >
        <div className="absolute inset-0" style={{
          background: 'linear-gradient(to top, rgba(10,10,12,0.92), rgba(18,18,22,0.88))',
          backdropFilter: 'blur(40px) saturate(200%)',
          WebkitBackdropFilter: 'blur(40px) saturate(200%)',
          borderTop: '0.5px solid rgba(255,255,255,0.06)',
        }} />

        {/* Bubble indicator — pure CSS transition */}
        {activeIdx >= 0 && bubbleReady && (
          <div
            className="absolute top-[-1px] rounded-full"
            style={{
              left: bubbleLeft,
              width: 48,
              height: 3,
              transition: 'left 0.28s cubic-bezier(0.25, 0.1, 0.25, 1)',
            }}
          >
            <div className={`w-full h-full rounded-full ${activeIdx >= 0 ? TABS[activeIdx]?.glow?.replace('/10', '') || 'bg-ndfm-gold' : 'bg-ndfm-gold'} shadow-[0_0_8px_rgba(209,171,92,0.5)]`} style={{ background: activeIdx === 0 ? '#fbbf24' : activeIdx === 1 ? '#38bdf8' : activeIdx === 2 ? '#34d399' : activeIdx === 3 ? '#a78bfa' : activeIdx === 4 ? '#fb7185' : '#D1AB5C' }} />
          </div>
        )}

        <div className="relative flex items-end justify-around h-[52px] px-2">
          {TABS.map((tab, i) => {
            const isMore = tab.path === "__more__";
            const active = isMore ? moreOpen : (tab.path && location.pathname === tab.path);
            const TabIcon = tab.icon;
            return (
              <button
              key={tab.label}
              ref={el => tabRefs.current[i] = el}
              onClick={() => {
                if (isMore) { setMoreOpen(true); return; }
                navigate(tab.path);
                window.scrollTo({ top: 0 });
              }}
              className="flex flex-col items-center justify-center flex-1 pb-1 relative"
              style={{ WebkitTapHighlightColor: 'transparent' }}
              >
              <motion.div
                className="will-change-transform relative"
                animate={{
                  scale: active ? 1.15 : 1,
                  y: active ? -3 : 0,
                }}
                transition={{ type: "spring", stiffness: 400, damping: 22, mass: 0.8 }}
              >
                {active && (
                  <motion.div
                    className={`absolute inset-[-4px] rounded-xl ${tab.glow}`}
                    initial={{ opacity: 0, scale: 0.6 }}
                    animate={{ opacity: [0.3, 0.6, 0.3], scale: 1 }}
                    transition={{ opacity: { duration: 2, repeat: Infinity, ease: "easeInOut" }, scale: { duration: 0.3 } }}
                  />
                )}
                <TabIcon
                  size={22}
                  strokeWidth={active ? 2.2 : 1.6}
                  style={{ transition: 'color 0.15s' }}
                  className={active ? `${tab.color} relative z-10` : "text-[#636366]"}
                />
              </motion.div>
              <motion.span
                animate={{ opacity: active ? 1 : 0.7, y: active ? 0 : 1 }}
                transition={{ duration: 0.2 }}
                className={`text-[10px] font-sans mt-0.5 ${active ? `${tab.color} font-semibold` : 'text-[#636366] font-medium'}`}
              >
                {tab.label}
              </motion.span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* More Panel */}
      {moreOpen && (
        <MorePanel
          onClose={() => setMoreOpen(false)}
          onOpenSearch={() => setSearchOpen(true)}
        />
      )}

      {searchOpen && <SearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />}
    </>
  );
}