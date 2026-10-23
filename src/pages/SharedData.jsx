import { useState, useEffect } from "react";
import NativeSelect from "@/components/ui/NativeSelect";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { toast } from "sonner";
import Footer from "../components/Footer";
import PageHero from "../components/shared/PageHero";
import AnimatedSection from "../components/shared/AnimatedSection";
import GlassCard from "../components/shared/GlassCard";
import { Share2 } from "lucide-react";
import SharedItemCard from "../components/sharing/SharedItemCard";
import DraggableSharedGrid from "../components/sharing/DraggableSharedGrid";
import ShareModal from "../components/sharing/ShareModal";
import CreateItemModal from "../components/sharing/CreateItemModal";
import { Plus, Download, FileText, FileSpreadsheet, Search, Filter, Bot, Loader2 } from "lucide-react";
import MinistryDailyQuest from "../components/ministry/MinistryDailyQuest";

export default function SharedData() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("mine"); // mine | shared | public
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("all");
  const [showCreate, setShowCreate] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [sharingItem, setSharingItem] = useState(null);
  const [exporting, setExporting] = useState(null);

  const fetchItems = async () => {
    setLoading(true);
    const all = await base44.entities.SharedItem.list("-created_date", 200);
    setItems(all);
    setLoading(false);
  };

  useEffect(() => { fetchItems(); }, []);

  const myEmail = user?.email || "";

  const filtered = items.filter(item => {
    // Tab filter
    if (tab === "mine" && item.owner_email !== myEmail) return false;
    if (tab === "shared" && item.owner_email === myEmail) return false;
    if (tab === "shared" && !(item.shared_with || []).some(s => s.email === myEmail)) return false;
    if (tab === "public" && !item.is_public) return false;
    // Search
    if (search && !item.title?.toLowerCase().includes(search.toLowerCase()) && !item.description?.toLowerCase().includes(search.toLowerCase())) return false;
    // Category
    if (catFilter !== "all" && item.category !== catFilter) return false;
    return true;
  });

  const handleSave = async (form) => {
    if (editingItem) {
      await base44.entities.SharedItem.update(editingItem.id, form);
    } else {
      await base44.entities.SharedItem.create({
        ...form,
        owner_email: myEmail,
        owner_name: user?.full_name || myEmail
      });
    }
    setShowCreate(false);
    setEditingItem(null);
    fetchItems();
  };

  const handleDelete = async (item) => {
    if (!confirm(`¿Eliminar "${item.title}"?`)) return;
    await base44.entities.SharedItem.delete(item.id);
    fetchItems();
  };

  const handleExport = async (format) => {
    setExporting(format);
    try {
      const ids = filtered.map(i => i.id);
      const response = await base44.functions.invoke("exportSharedData", { format, itemIds: ids }, { responseType: "blob" });
      const blob = new Blob([response.data], { type: format === "csv" ? "text/csv" : "application/pdf" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `datos-compartidos.${format}`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      toast.error("Error exportando: " + (e.message || "Intenta de nuevo"));
    }
    setExporting(null);
  };

  const tabs = [
    { id: "mine", label: "Mis Datos" },
    { id: "shared", label: "Compartidos Conmigo" },
    { id: "public", label: "Públicos" },
  ];

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <PageHero
        pageId="shared-data" icon={Share2} tag="COLABORACIÓN" title="Datos Compartidos"
        subtitle="Crea, comparte y exporta información con tu equipo"
        image="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1600&q=80"
        mobileTitle="Compartir"
      />
      <div className="px-4 lg:px-20 max-w-[1200px] mx-auto pb-32 pt-8">

        <MinistryDailyQuest
          ministryId="shared-data"
          questTitle="Comparte Conocimiento"
          questDescription="Crea o comparte un recurso con tu equipo de liderazgo"
          xpReward={15}
        />

        {/* Actions bar */}
        <div className="flex flex-wrap items-center gap-2 mb-5">
          <button onClick={() => { setEditingItem(null); setShowCreate(true); }}
            className="bg-gradient-to-r from-ndfm-gold to-amber-500 text-ndfm-dark font-sans font-bold text-[12px] px-4 py-2.5 rounded-full flex items-center gap-1.5 shadow-gold hover:shadow-gold-lg hover:scale-[1.03] active:scale-[0.97] transition-all">
            <Plus size={14} /> Nuevo Elemento
          </button>
          <button onClick={() => handleExport("csv")} disabled={exporting === "csv"}
            className="bg-white/5 border border-white/10 text-white/60 font-sans font-bold text-[11px] px-3 py-2.5 rounded-full flex items-center gap-1.5 hover:text-ndfm-gold hover:border-ndfm-gold/30 disabled:opacity-40">
            {exporting === "csv" ? <Loader2 size={12} className="animate-spin" /> : <FileSpreadsheet size={12} />} CSV
          </button>
          <button onClick={() => handleExport("pdf")} disabled={exporting === "pdf"}
            className="bg-white/5 border border-white/10 text-white/60 font-sans font-bold text-[11px] px-3 py-2.5 rounded-full flex items-center gap-1.5 hover:text-ndfm-gold hover:border-ndfm-gold/30 disabled:opacity-40">
            {exporting === "pdf" ? <Loader2 size={12} className="animate-spin" /> : <FileText size={12} />} PDF
          </button>
          <a href={base44.agents.getWhatsAppConnectURL('data_organizer')} target="_blank" rel="noopener noreferrer"
            className="bg-green-500/15 border border-green-500/30 text-green-400 font-sans font-bold text-[11px] px-3 py-2.5 rounded-full flex items-center gap-1.5 hover:bg-green-500/25 ml-auto">
            <Bot size={12} /> IA Organizador
          </a>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-4 bg-white/[0.03] backdrop-blur-sm rounded-full p-1 border border-white/[0.06]">
          {tabs.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`flex-1 font-sans text-[11px] font-bold py-2 rounded-full transition-all ${
                tab === t.id ? "bg-ndfm-gold text-ndfm-dark" : "text-white/40 hover:text-white/60"
              }`}>{t.label}</button>
          ))}
        </div>

        {/* Search & Filter */}
        <div className="flex gap-2 mb-4">
          <div className="flex-1 relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/25" />
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Buscar..."
              className="w-full bg-white/3 border border-white/6 rounded-xl pl-9 pr-4 py-2.5 text-white/70 font-sans text-[12px] focus:border-ndfm-gold/30 outline-none" />
          </div>
          <NativeSelect value={catFilter} onChange={e => setCatFilter(e.target.value)}
            className="bg-white/3 border border-white/6 rounded-xl px-3 py-2.5 text-white/50 font-sans text-[11px] focus:border-ndfm-gold/30 outline-none">
            <option value="all">Todas</option>
            <option value="nota">Notas</option>
            <option value="devocional">Devocionales</option>
            <option value="recurso">Recursos</option>
            <option value="reporte">Reportes</option>
            <option value="lista">Listas</option>
            <option value="otro">Otro</option>
          </NativeSelect>
        </div>

        {/* Items */}
        {loading ? (
          <div className="text-center py-16"><Loader2 size={24} className="text-ndfm-gold mx-auto animate-spin" /></div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 bg-ndfm-surface rounded-2xl border border-white/6">
            <p className="font-sans text-[13px] text-white/30">
              {tab === "mine" ? "No tienes elementos todavía" : tab === "shared" ? "Nadie ha compartido contigo aún" : "Sin contenido público"}
            </p>
            {tab === "mine" && (
              <button onClick={() => { setEditingItem(null); setShowCreate(true); }}
                className="mt-3 bg-ndfm-gold/20 text-ndfm-gold font-sans font-bold text-[12px] px-4 py-2 rounded-full">
                <Plus size={12} className="inline mr-1" /> Crear Primero
              </button>
            )}
          </div>
        ) : (
          <DraggableSharedGrid
            items={filtered}
            userEmail={myEmail}
            onShare={setSharingItem}
            onEdit={(item) => { setEditingItem(item); setShowCreate(true); }}
            onDelete={handleDelete}
            onReorder={(reordered) => setItems(prev => {
              const ids = new Set(reordered.map(r => r.id));
              return [...reordered, ...prev.filter(p => !ids.has(p.id))];
            })}
          />
        )}
      </div>

      {/* Modals */}
      {showCreate && <CreateItemModal item={editingItem} onSave={handleSave} onClose={() => { setShowCreate(false); setEditingItem(null); }} />}
      {sharingItem && <ShareModal item={sharingItem} onClose={() => setSharingItem(null)} onUpdated={() => { setSharingItem(null); fetchItems(); }} />}

      <Footer />
    </div>
  );
}