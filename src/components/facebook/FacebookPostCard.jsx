import { Share2 } from 'lucide-react';

export default function FacebookPostCard({ post }) {
  const date = new Date(post.date).toLocaleDateString('es-US', { month: 'short', day: 'numeric', year: 'numeric' });
  return (
    <a href={post.link} target="_blank" rel="noopener noreferrer" className="flex flex-col overflow-hidden rounded-2xl border border-calm-line bg-calm-paper transition-colors hover:border-calm-sage">
      {post.image && <img src={post.image} alt="" loading="lazy" className="aspect-video w-full object-cover" />}
      <div className="flex flex-1 flex-col p-4">
        <p className="line-clamp-3 flex-1 font-body text-sm text-calm-ink">{post.message || 'Publicación sin texto'}</p>
        <p className="mt-3 flex items-center gap-3 font-body text-xs text-calm-muted"><span>{date}</span><span className="flex items-center gap-1"><Share2 size={12} />{post.shares}</span></p>
      </div>
    </a>
  );
}