import { Link } from 'react-router-dom';
import { CARD, PHOTO, SHADE } from '@/components/home/veritasCard';
import useTx from '@/components/conectar/useTx';

const FALLBACK = 'https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=600&q=60';

/** Vault tile: same black-and-white photo card with gold icon and cream title as the home screen. */
export default function MasLinkCard({ item }) {
  const tx = useTx();
  const Icon = item.icon;
  return (
    <Link to={item.href} className={`${CARD} flex min-h-[8.5rem] flex-col justify-end p-4`}>
      <img src={item.image || FALLBACK} alt="" loading="lazy" className={PHOTO} />
      <div className={SHADE} />
      <div className="relative">
        <Icon aria-hidden="true" size={26} strokeWidth={1.4} className="mb-2 text-[#D9B972]" />
        <span className="block font-display text-xl font-medium leading-tight text-[#FAF5EB]">{tx(item.label, item.labelEn)}</span>
        <span className="mt-0.5 block font-body text-xs leading-snug text-white/70">{tx(item.desc, item.descEn)}</span>
      </div>
    </Link>
  );
}