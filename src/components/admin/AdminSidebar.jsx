import { Link, useLocation } from "react-router-dom";
import { LayoutDashboard, Users, Shield, BarChart3, Award, MessageSquare, Calendar, FileText, Heart, ChevronLeft, Send, ClipboardList, FileCheck, Flame, Sparkles, ShieldCheck, Wand2, BookOpen, Mail, Newspaper, RotateCcw } from "lucide-react";

const LINKS = [
  { icon: LayoutDashboard, label: "Dashboard", href: "/admin/centro" },
  { icon: Users, label: "Usuarios", href: "/admin/centro?tab=usuarios" },
  { icon: Shield, label: "Moderación", href: "/admin/centro?tab=moderacion" },
  { icon: Award, label: "Badges", href: "/admin/centro?tab=badges" },
  { icon: Heart, label: "Mentoría", href: "/admin/centro?tab=mentoria" },
  { icon: Send, label: "Telegram", href: "/admin/centro?tab=telegram" },
  { icon: ClipboardList, label: "Encuestas", href: "/admin/centro?tab=encuestas" },
  { icon: FileCheck, label: "Formularios", href: "/admin/centro?tab=formularios" },
  { icon: BarChart3, label: "Reportes", href: "/admin/centro?tab=reportes" },
  { icon: Flame, label: "Muro de Fe", href: "/muro-de-fe" },
  { icon: Sparkles, label: "Sermones IA", href: "/sermon-assistant" },
  { icon: FileText, label: "Análisis", href: "/admin/centro?tab=analisis" },
  { icon: MessageSquare, label: "Pastoral", href: "/admin/centro?tab=pastoral" },
  { icon: Calendar, label: "Planificador", href: "/admin/centro?tab=planificador" },
  { icon: ShieldCheck, label: "Solicitudes de Rol", href: "/admin/centro?tab=solicitudes_rol" },
  { icon: Wand2, label: "Reportes IA", href: "/admin/centro?tab=ai_reportes" },
  { icon: Heart, label: "Cuidado Pastoral", href: "/admin/centro?tab=cuidado_pastoral" },
  { icon: Mail, label: "Emails Log", href: "/admin/centro?tab=email_logs" },
  { icon: BookOpen, label: "Contenido IA", href: "/admin/centro?tab=ai_contenido" },
  { icon: RotateCcw, label: "Bulk Regenerar", href: "/admin/centro?tab=bulk_regenerate" },
  { icon: Newspaper, label: "Changelog", href: "/changelog" },
];

export default function AdminSidebar({ collapsed, onToggle }) {
  const location = useLocation();
  const currentPath = location.pathname + location.search;

  return (
    <aside className={`${collapsed ? "w-[68px]" : "w-[240px]"} bg-ndfm-deeper border-r border-white/10 flex flex-col transition-all duration-300 shrink-0 hidden lg:flex`}>
      <div className="p-4 flex items-center justify-between border-b border-white/10">
        {!collapsed && (
          <div className="flex items-center gap-2">
            <Shield size={20} className="text-ndfm-gold" />
            <span className="font-sans text-[13px] font-black text-ndfm-gold tracking-wider">ADMIN</span>
          </div>
        )}
        <button onClick={onToggle} className="p-1.5 rounded-lg hover:bg-white/10 text-white/40 hover:text-white transition-colors">
          <ChevronLeft size={16} className={`transition-transform ${collapsed ? "rotate-180" : ""}`} />
        </button>
      </div>
      <nav className="flex-1 py-3 px-2 space-y-1 overflow-y-auto">
        {LINKS.map(link => {
          const Icon = link.icon;
          const isActive = currentPath === link.href || (link.href === "/admin/centro" && location.pathname === "/admin/centro" && !location.search);
          return (
            <Link
              key={link.href}
              to={link.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl font-sans text-[13px] font-medium transition-all ${
                isActive
                  ? "bg-ndfm-gold/15 text-ndfm-gold border border-ndfm-gold/20"
                  : "text-white/50 hover:text-white hover:bg-white/5 border border-transparent"
              }`}
            >
              <Icon size={18} className="shrink-0" />
              {!collapsed && <span>{link.label}</span>}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}