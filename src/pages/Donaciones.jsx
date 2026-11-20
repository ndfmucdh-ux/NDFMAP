import { useState, useEffect } from "react";
import { ArrowUpRight, Landmark, Target } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useLanguage } from "@/context/LanguageContext";
import SpaceFrame from "@/components/remodel/SpaceFrame";
import GlassCard from "@/components/shared/GlassCard";

const GIVE_URL = "https://app.autobooks.co/pay/nacion-de-fe-una-casa-de-hijos";
const BANK_LOGO = "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/b97d02512_uuid873CAAE0-C908-4CAA-8513-11EA4C50DBF9code001library1type1mode1loctruecaptrue.jpeg";
const HERO = "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=1600&q=70";

export default function Donaciones() {
  const { lang } = useLanguage();
  const tx = (es, en) => (lang === "en" ? en : es);
  const [proyectos, setProyectos] = useState([]);

  useEffect(() => {
    base44.entities.ProyectoFinanciero.list("-created_date", 50).then(setProyectos).catch(() => setProyectos([]));
  }, []);

  const bank = [
    { label: tx("Cuenta", "Account name"), value: "Nacion De Fe Una Casa De Hijos" },
    { label: tx("Banco", "Bank"), value: "Mercantile Bank of Michigan" },
    { label: "Routing", value: "072413735" },
    { label: tx("Número de cuenta", "Account number"), value: tx("Contactar oficina", "Contact the office") },
  ];

  return (
    <SpaceFrame image={HERO} eyebrow="Nación de Fe" eyebrowEn="Nación de Fe" title="Siembras" titleEn="Sow a Seed"
      description="Tu generosidad lleva esperanza a más personas y naciones." descriptionEn="Your generosity carries hope to more people and nations.">
      <div className="mx-auto max-w-3xl space-y-4 px-4 pb-10">
        <a href={GIVE_URL} target="_blank" rel="noopener noreferrer" className="gold-glow relative flex h-24 items-center justify-center overflow-hidden rounded-2xl border border-[#D9B972]/40 bg-white">
          <img src={BANK_LOGO} alt="Mercantile Bank" className="h-[75%] object-contain" />
          <span className="absolute bottom-2 right-3 flex items-center gap-1 text-[11px] font-semibold text-calm-gold">{tx("Sembrar en línea", "Give online")} <ArrowUpRight size={12} /></span>
        </a>

        <GlassCard className="p-4">
          <h2 className="mb-3 flex items-center gap-2 font-display text-xl text-calm-ink"><Landmark size={18} className="text-calm-gold" />{tx("Transferencia bancaria", "Bank transfer")}</h2>
          <div className="grid grid-cols-2 gap-2">
            {bank.map(b => (
              <div key={b.label} className="rounded-xl border border-calm-line bg-calm-sand/60 p-2.5">
                <p className="text-[9px] uppercase tracking-[0.12em] text-calm-muted">{b.label}</p>
                <p className="mt-0.5 break-words text-[12px] font-semibold text-calm-ink">{b.value}</p>
              </div>
            ))}
          </div>
        </GlassCard>

        {proyectos.length > 0 && (
          <div>
            <h2 className="mb-3 mt-6 flex items-center gap-2 font-display text-xl text-calm-ink"><Target size={18} className="text-calm-gold" />{tx("Proyectos del Reino", "Kingdom projects")}</h2>
            <div className="space-y-3">
              {proyectos.map(p => {
                const percent = p.target_amount ? Math.min(((p.raised_amount || 0) / p.target_amount) * 100, 100) : 0;
                return (
                  <GlassCard key={p.id} className="p-4">
                    <h3 className="font-display text-lg text-calm-ink">{p.name}</h3>
                    {p.description && <p className="mt-1 text-[13px] text-calm-muted">{p.description}</p>}
                    <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-calm-sand"><div className="h-full rounded-full bg-[#D9B972]" style={{ width: `${percent}%` }} /></div>
                    <a href={GIVE_URL} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex min-h-10 items-center gap-1 text-[12px] font-semibold text-calm-gold">{tx("Sembrar", "Give")} <ArrowUpRight size={12} /></a>
                  </GlassCard>
                );
              })}
            </div>
          </div>
        )}

        <p className="px-4 pt-6 text-center font-display text-base italic leading-relaxed text-calm-muted">
          {tx("“Cada uno dé como propuso en su corazón: no con tristeza, ni por necesidad, porque Dios ama al dador alegre.”", "“Each one must give as he has decided in his heart, not reluctantly or under compulsion, for God loves a cheerful giver.”")}
          <span className="mt-1 block text-[12px] not-italic text-calm-gold">2 Corintios 9:7</span>
        </p>
      </div>
    </SpaceFrame>
  );
}