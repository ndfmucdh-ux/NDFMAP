import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import EditableHeader from '@/components/EditableHeader';
import useTx from './useTx';

/** Full-width photo hero shared by every Conectar page. Admins can still double-click to edit it. */
export default function ConnectHero({ pageId, tag, title, subtitle, image, back = '/comunidad', children }) {
  const tx = useTx();
  return (
    <section className="connect-hero legacy-photo-hero">
      <EditableHeader pageId={pageId} defaultTag={tag} defaultTitle={title} defaultSubtitle={subtitle} defaultImage={image} />
      <div className="relative z-10 mx-auto flex max-w-3xl flex-col items-center">
        {children && <div className="mt-7 flex flex-wrap items-center justify-center gap-3">{children}</div>}
      </div>
      {back && (
        <Link to={back} className="connect-back absolute left-5 top-5 z-20 inline-flex min-h-11 items-center gap-2 rounded-full border px-4 font-body text-sm lg:left-10">
          <ArrowLeft size={15} aria-hidden="true" /> {tx('Conectar', 'Connect')}
        </Link>
      )}
      {tag && <p className="connect-hero-tag">{tag}</p>}
    </section>
  );
}