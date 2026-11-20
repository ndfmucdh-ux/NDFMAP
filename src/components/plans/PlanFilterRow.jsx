import SelectionSheet from "@/components/ui/SelectionSheet";

const AUDIENCES = [
  ['all', 'Todas', 'All'], ['men', 'Hombres', 'Men'], ['women', 'Mujeres', 'Women'], ['youth', 'Jóvenes', 'Youth'],
  ['kids', 'Niños', 'Kids'], ['marriage', 'Matrimonio', 'Marriage'], ['new_believer', 'Nuevo creyente', 'New believer'],
];
const STATUSES = [['all', 'Todos', 'All'], ['progress', 'En progreso', 'In progress'], ['done', 'Completados', 'Completed'], ['new', 'Sin empezar', 'Not started']];

const trigger = (active) => `w-full rounded-full border px-3 text-xs font-semibold ${active ? 'border-[#D9B972] bg-[#D9B972] text-[#1c1a18]' : 'border-calm-line bg-calm-paper text-calm-ink'}`;

/** Three compact pop-up pickers replace the rows of category, audience and status buttons. */
export default function PlanFilterRow({ lang, categories, category, onCategory, audience, onAudience, status, onStatus, catLabel }) {
  const en = lang === 'en';
  return (
    <div className="mb-4 grid grid-cols-3 gap-2">
      <SelectionSheet label={en ? 'Topic' : 'Tema'} value={category} onChange={onCategory} triggerClassName={trigger(category !== 'Todos')}
        options={categories.map(c => ({ value: c, label: c === 'Todos' ? (en ? 'All topics' : 'Todos los temas') : catLabel(c) }))} />
      <SelectionSheet label={en ? 'For' : 'Para'} value={audience} onChange={onAudience} triggerClassName={trigger(audience !== 'all')}
        options={AUDIENCES.map(([v, es, e]) => ({ value: v, label: en ? e : es }))} />
      <SelectionSheet label={en ? 'My plans' : 'Mis planes'} value={status} onChange={onStatus} triggerClassName={trigger(status !== 'all')}
        options={STATUSES.map(([v, es, e]) => ({ value: v, label: en ? e : es }))} />
    </div>
  );
}