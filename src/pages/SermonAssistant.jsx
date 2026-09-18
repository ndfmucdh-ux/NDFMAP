import React, { useState } from "react";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import MobileHeader from "../components/MobileHeader";
import BackButton from "../components/BackButton";
import EditableHeader from "../components/EditableHeader";
import { useAuth } from "@/lib/AuthContext";
import { base44 } from "@/api/base44Client";
import { Sparkles, BookOpen, Music, Target, Presentation, Loader2, Copy, ChevronRight, FileText } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { isAdminRole } from "@/lib/roles";
import { toast } from "sonner";

const TABS = [
  { id: "topics", label: "Temas", icon: Sparkles, desc: "Sugiere temas basados en eventos actuales o temas bíblicos" },
  { id: "outline", label: "Bosquejo", icon: FileText, desc: "Genera un bosquejo completo desde las escrituras" },
  { id: "songs", label: "Canciones", icon: Music, desc: "Encuentra himnos y canciones relevantes" },
  { id: "application", label: "Aplicación", icon: Target, desc: "Puntos de aplicación práctica para la congregación" },
  { id: "slides", label: "Presentación", icon: Presentation, desc: "Crea diapositivas basadas en el contenido" },
];

export default function SermonAssistant({ embedded }) {
  const { user } = useAuth();
  const isAdmin = isAdminRole(user);
  const [activeTab, setActiveTab] = useState("topics");
  const [prompt, setPrompt] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);

  const PROMPTS = {
    topics: (input) => `Eres un asistente pastoral experto. Sugiere 5 temas de sermón ${input ? `relacionados con "${input}"` : "relevantes para la iglesia cristiana hispana de hoy"}. Para cada tema incluye: título creativo, versículo base, un párrafo de contexto y por qué es relevante ahora. Formato Markdown con ### para cada tema.`,
    outline: (input) => `Eres un pastor experimentado. Genera un bosquejo completo de sermón sobre "${input || 'La gracia transformadora del Padre'}". Incluye: Título, Texto base (con versículo completo), Introducción (gancho + contexto), 3 puntos principales con sub-puntos y versículos de apoyo, Ilustración para cada punto, Conclusión con llamado a la acción, y Oración final. Formato Markdown profesional.`,
    songs: (input) => `Sugiere 10 canciones de adoración (himnos clásicos y worship moderno en español e inglés) que complementen un sermón sobre "${input || 'El amor del Padre'}". Para cada canción incluye: nombre, artista/compositor, por qué es relevante, y en qué momento del servicio usarla (apertura, adoración, altar, cierre). Formato Markdown con tabla.`,
    application: (input) => `Genera 7 puntos de aplicación práctica para un sermón sobre "${input || 'Viviendo por fe en tiempos difíciles'}". Cada punto debe incluir: un desafío concreto para la semana, un versículo de apoyo, una actividad práctica que la congregación pueda hacer, y una pregunta de reflexión personal. Formato Markdown claro.`,
    slides: (input) => `Crea el contenido para 8-10 diapositivas de presentación para un sermón sobre "${input || 'El poder de la oración'}". Para cada slide incluye: número de slide, título principal (corto), texto de apoyo (máximo 2 líneas), versículo si aplica, y nota del presentador. Formato Markdown con ### para cada slide. Mantén el texto mínimo por slide — visual y limpio.`,
  };

  const handleGenerate = async () => {
    if (!prompt.trim() && activeTab !== 'topics') return;
    setLoading(true);
    setResult("");
    const aiPrompt = PROMPTS[activeTab](prompt);
    const res = await base44.integrations.Core.InvokeLLM({ prompt: aiPrompt });
    const text = typeof res === 'string' ? res : (res.content || JSON.stringify(res));
    setResult(text);
    setHistory(prev => [{ tab: activeTab, prompt, result: text, date: new Date().toISOString() }, ...prev.slice(0, 9)]);
    setLoading(false);
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(result);
    toast.success("Contenido copiado al portapapeles");
  };

  if (!user || !isAdminRole(user)) {
    return (
      <div className="bg-ndfm-dark min-h-screen">
        <Nav />
        <div className="pt-40 pb-20 px-6 text-center max-w-[500px] mx-auto">
          <Sparkles size={56} className="text-ndfm-gold/40 mx-auto mb-6" />
          <h2 className="font-serif font-black text-white text-[28px] mb-3">Asistente de Sermones</h2>
          <p className="font-serif text-white/50 text-[15px] mb-8">Herramienta exclusiva para el equipo pastoral.</p>
          <button onClick={() => base44.auth.redirectToLogin(window.location.href)} className="bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] px-8 py-3.5 rounded-full shadow-gold">Iniciar Sesión</button>
        </div>
        <Footer />
      </div>
    );
  }

  const tab = TABS.find(t => t.id === activeTab);

  if (embedded) {
    const tabObj = TABS.find(t => t.id === activeTab);
    return (
      <div className="space-y-6">
        <div className="flex gap-2 overflow-x-auto pb-2">
          {TABS.map(t => {
            const Icon = t.icon;
            return (
              <button key={t.id} onClick={() => { setActiveTab(t.id); setResult(""); }}
                className={`shrink-0 flex items-center gap-2 px-4 py-2.5 rounded-xl font-sans font-bold text-[11px] border transition-all ${activeTab === t.id ? "bg-ndfm-gold/15 border-ndfm-gold/30 text-ndfm-gold" : "bg-ndfm-surface border-white/6 text-white/50"}`}>
                <Icon size={14} /> {t.label}
              </button>
            );
          })}
        </div>
        <div className="bg-ndfm-surface border border-white/8 rounded-2xl p-5">
          <textarea value={prompt} onChange={e => setPrompt(e.target.value)} placeholder="Escribe el tema..." rows={2}
            className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-3 text-white font-sans text-[13px] focus:outline-none focus:border-ndfm-gold/40 resize-none mb-3 placeholder:text-white/20" />
          <button onClick={handleGenerate} disabled={loading}
            className="w-full bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] py-3 rounded-xl shadow-gold hover:bg-ndfm-gold-light disabled:opacity-50 flex items-center justify-center gap-2">
            {loading ? <><Loader2 size={16} className="animate-spin" /> Generando...</> : <><Sparkles size={16} /> Generar</>}
          </button>
        </div>
        {result && (
          <div className="bg-ndfm-surface border border-ndfm-gold/20 rounded-2xl p-6 relative">
            <button onClick={copyToClipboard} className="absolute top-3 right-3 p-2 rounded-lg bg-white/5 hover:bg-white/10 text-white/40 hover:text-ndfm-gold"><Copy size={14} /></button>
            <div className="devocional-clase-content"><ReactMarkdown>{result}</ReactMarkdown></div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />
      <MobileHeader title="Asistente IA" />
      <div className="relative bg-ndfm-deeper py-28 pt-36 px-6 text-center overflow-hidden">
        <div className="relative z-10 max-w-[680px] mx-auto hidden lg:block mb-4"><BackButton fallback="/admin/centro" /></div>
        <EditableHeader
          pageId="sermon-assistant"
          icon={Sparkles}
          defaultTag="HERRAMIENTA PASTORAL"
          defaultTitle="Asistente de Sermones IA"
          defaultSubtitle="Prepara sermones impactantes con inteligencia artificial. Genera temas, bosquejos, canciones, aplicaciones y presentaciones."
          defaultImage="https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=1600&q=80"
        />
      </div>

      <div className="py-10 px-4 md:px-6 max-w-[1000px] mx-auto">
        {/* Tabs */}
        <div className="flex gap-2 overflow-x-auto pb-3 mb-8 scrollbar-hide">
          {TABS.map(t => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button key={t.id} onClick={() => { setActiveTab(t.id); setResult(""); }}
                className={`shrink-0 flex items-center gap-2 px-5 py-3 rounded-2xl font-sans font-bold text-[12px] border transition-all ${
                  active ? "bg-ndfm-gold/15 border-ndfm-gold/30 text-ndfm-gold shadow-sm" : "bg-ndfm-surface border-white/6 text-white/50 hover:border-white/15"
                }`}>
                <Icon size={16} /> {t.label}
              </button>
            );
          })}
        </div>

        {/* Input Area */}
        <div className="bg-ndfm-surface border border-white/8 rounded-3xl p-6 md:p-8 mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-ndfm-gold to-amber-600 flex items-center justify-center">
              <tab.icon size={18} className="text-white" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-white text-[18px]">{tab.label}</h3>
              <p className="font-sans text-[12px] text-white/40">{tab.desc}</p>
            </div>
          </div>
          <textarea value={prompt} onChange={e => setPrompt(e.target.value)}
            placeholder={activeTab === 'topics' ? "Ej: fe en tiempos de crisis, el perdón, la familia..." : "Escribe el tema o versículo base de tu sermón..."}
            rows={3}
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-5 py-4 text-white font-sans text-[14px] focus:outline-none focus:border-ndfm-gold/40 resize-none mb-4 placeholder:text-white/20" />
          <button onClick={handleGenerate} disabled={loading}
            className="w-full bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] py-4 rounded-2xl shadow-gold hover:bg-ndfm-gold-light transition-all disabled:opacity-50 flex items-center justify-center gap-2">
            {loading ? <><Loader2 size={18} className="animate-spin" /> Generando...</> : <><Sparkles size={18} /> Generar con IA</>}
          </button>
        </div>

        {/* Result */}
        {result && (
          <div className="bg-ndfm-surface border border-ndfm-gold/20 rounded-3xl p-6 md:p-10 mb-8 relative">
            <button onClick={copyToClipboard} className="absolute top-4 right-4 p-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-white/40 hover:text-ndfm-gold transition-colors" title="Copiar">
              <Copy size={16} />
            </button>
            <div className="devocional-clase-content">
              <ReactMarkdown>{result}</ReactMarkdown>
            </div>
          </div>
        )}

        {/* History */}
        {history.length > 0 && (
          <div className="mt-12">
            <h3 className="font-serif font-bold text-white/60 text-[16px] mb-4">Historial Reciente</h3>
            <div className="space-y-2">
              {history.map((h, i) => (
                <button key={i} onClick={() => { setActiveTab(h.tab); setPrompt(h.prompt); setResult(h.result); }}
                  className="w-full text-left bg-ndfm-surface border border-white/6 rounded-2xl p-4 hover:border-ndfm-gold/25 transition-all flex items-center justify-between">
                  <div>
                    <span className="font-sans text-[10px] font-bold text-ndfm-gold uppercase">{TABS.find(t => t.id === h.tab)?.label}</span>
                    <p className="font-sans text-[13px] text-white/60 truncate max-w-[400px]">{h.prompt || "Sin tema específico"}</p>
                  </div>
                  <ChevronRight size={14} className="text-white/20" />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}