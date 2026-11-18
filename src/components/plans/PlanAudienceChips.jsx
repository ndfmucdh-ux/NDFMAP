const OPTIONS = [
  ['all', 'Todos', 'All'], ['men', 'Hombres', 'Men'], ['women', 'Mujeres', 'Women'], ['youth', 'Jóvenes', 'Youth'],
  ['kids', 'Niños', 'Kids'], ['marriage', 'Matrimonio', 'Marriage'], ['new_believer', 'Nuevo creyente', 'New believer'],
];

/** Audience filter row for the reading plans page. */
export default function PlanAudienceChips({ value, onChange, lang }) {
  return (
    <div role="group" aria-label={lang === 'en' ? 'Audience' : 'Audiencia'} className="calm-chip-strip">
      {OPTIONS.map(([id, es, en]) => (
        <button key={id} type="button" onClick={() => onChange(id)} aria-pressed={value === id}
          className={`min-h-11 rounded-full border px-4 py-2 font-body text-xs font-semibold transition-colors ${value === id ? 'border-calm-accent bg-calm-accent text-calm-paper' : 'border-calm-line bg-calm-paper text-calm-ink'}`}>
          {lang === 'en' ? en : es}
        </button>
      ))}
    </div>
  );
}