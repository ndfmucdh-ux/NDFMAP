import { ArrowRight, Edit, Trash2, Image as ImageIcon } from 'lucide-react';
import useTx from './useTx';

/** News article card; `featured` renders the wide two-column variant. */
export default function NewsCard({ item, featured, isAdmin, onRead, onEdit, onDelete }) {
  const tx = useTx();
  const date = item.date || new Date(item.created_date).toLocaleDateString();
  return (
    <article className={`group relative overflow-hidden rounded-2xl border border-calm-line bg-calm-paper transition-colors hover:border-calm-sage ${featured ? 'grid lg:grid-cols-2' : 'flex flex-col'}`}>
      {isAdmin && (
        <div className="absolute right-3 top-3 z-10 flex gap-2">
          <button type="button" onClick={onEdit} aria-label={tx('Editar', 'Edit')} className="flex h-10 w-10 items-center justify-center rounded-full bg-calm-paper text-calm-ink shadow"><Edit size={15} /></button>
          <button type="button" onClick={onDelete} aria-label={tx('Eliminar', 'Delete')} className="flex h-10 w-10 items-center justify-center rounded-full bg-calm-paper text-calm-accent shadow"><Trash2 size={15} /></button>
        </div>
      )}
      <button type="button" onClick={onRead} tabIndex={-1} aria-hidden="true" className={`relative block overflow-hidden bg-calm-sand ${featured ? 'aspect-[16/10] lg:aspect-auto lg:min-h-[340px]' : 'aspect-[16/10]'}`}>
        {item.image_url ? <img src={item.image_url} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" /> : <ImageIcon size={36} className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-calm-muted" />}
      </button>
      <div className={`flex flex-1 flex-col ${featured ? 'justify-center p-8 lg:p-12' : 'p-6'}`}>
        <div className="flex items-center gap-3 font-body text-xs">
          <span className="rounded-full bg-calm-sand px-3 py-1 font-semibold uppercase tracking-wider text-calm-sage">{item.category || 'General'}</span>
          <span className="text-calm-muted">{date}</span>
        </div>
        <h3 className={`mt-4 font-display leading-tight text-calm-ink ${featured ? 'text-4xl lg:text-5xl' : 'text-2xl'}`}>{item.title}</h3>
        <p className={`mt-3 font-body leading-relaxed text-calm-muted ${featured ? 'line-clamp-4 text-base' : 'line-clamp-3 text-sm'}`}>{item.excerpt || item.content}</p>
        <button type="button" onClick={onRead} className="mt-auto inline-flex min-h-11 items-center gap-2 pt-4 font-body text-sm font-semibold text-calm-sage">
          {featured ? tx('Leer historia completa', 'Read full story') : tx('Leer artículo', 'Read article')} <ArrowRight size={15} />
        </button>
      </div>
    </article>
  );
}