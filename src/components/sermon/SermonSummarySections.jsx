import { useMemo, useState } from 'react';
import SermonSectionContent from '@/components/sermon/SermonSectionContent';

export default function SermonSummarySections({ htmlContent, sermonId }) {
  const [active, setActive] = useState(0);
  const sections = useMemo(() => {
    const doc = new DOMParser().parseFromString(htmlContent || '', 'text/html');
    const result = [];
    let section = { label: 'Introducción', content: '' };
    Array.from(doc.body.childNodes).forEach(node => {
      if (/^H[1-6]$/.test(node.nodeName)) {
        if (section.content.trim()) result.push(section);
        section = { label: node.textContent || 'Resumen', content: '' };
      } else if (node.nodeType === 1) section.content += node.outerHTML;
      else if (node.textContent.trim()) { const p = doc.createElement('p'); p.textContent = node.textContent; section.content += p.outerHTML; }
    });
    if (section.content.trim()) result.push(section);
    return result;
  }, [htmlContent]);
  const selected = sections[Math.min(active, sections.length - 1)];
  if (!selected) return <p className="text-calm-muted">No hay resumen disponible aún.</p>;
  return <div className="grid min-w-0 gap-5 md:grid-cols-[14rem_minmax(0,1fr)]">
    <nav aria-label="Secciones del resumen" className="flex gap-2 overflow-x-auto pb-2 md:flex-col md:overflow-visible">
      {sections.map((section, index) => <button type="button" key={index} aria-current={selected === section ? 'true' : undefined} onClick={() => setActive(index)} className={`min-h-11 shrink-0 rounded-xl border px-4 py-3 text-left text-sm leading-snug transition-colors md:shrink ${selected === section ? 'border-calm-sage bg-calm-sand text-calm-ink' : 'border-calm-line bg-calm-paper text-calm-muted hover:text-calm-ink'}`}>{section.label}</button>)}
    </nav>
    <section key={active} className="min-w-0 rounded-2xl border border-calm-line bg-calm-paper p-5 sm:p-6 motion-safe:animate-in motion-safe:fade-in-0" aria-label={selected.label}>
      <h3 className="mb-4 font-heading text-2xl text-calm-ink">{selected.label}</h3>
      <SermonSectionContent htmlContent={selected.content} sectionId={String(active)} sermonId={sermonId} />
    </section>
  </div>;
}