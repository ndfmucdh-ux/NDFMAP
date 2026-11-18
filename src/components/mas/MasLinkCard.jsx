import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import useTx from '@/components/conectar/useTx';

/** One soft card linking to an existing page. */
export default function MasLinkCard({ item }) {
  const tx = useTx();
  const Icon = item.icon;
  return (
    <Link to={item.href} className="card-soft group flex min-h-[88px] items-center gap-4 p-4 transition-transform duration-200 hover:-translate-y-0.5 motion-reduce:transition-none">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-calm-sage/15 text-calm-sage"><Icon size={20} /></span>
      <span className="min-w-0 flex-1">
        <span className="block font-body text-[15px] font-semibold text-calm-ink">{tx(item.label, item.labelEn)}</span>
        <span className="mt-0.5 block font-body text-[13px] leading-snug text-calm-muted">{tx(item.desc, item.descEn)}</span>
      </span>
      <ArrowUpRight size={17} className="shrink-0 text-calm-muted transition-colors group-hover:text-calm-sage" />
    </Link>
  );
}