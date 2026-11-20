import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import EditableHeader from '@/components/EditableHeader';
import { useEmbeddedSpace } from '@/components/remodel/EmbeddedSpaceContext';
import useTx from './useTx';

/** Full-width photo hero shared by Conectar and Crecer pages. Inside a workspace tab only its actions show. */
export default function ConnectHero({ pageId, tag, title, subtitle, image, back = '/comunidad', backLabel, mono = false, children }) {
  const tx = useTx();
  const embedded = useEmbeddedSpace();
  if (embedded) {
    return children ? <div className="connect-embedded-actions mx-auto flex max-w-6xl flex-wrap gap-3 px-4 pt-6 sm:px-8 lg:px-10">{children}</div> : null;
  }
  return (
    <section className={`connect-hero legacy-photo-hero ${mono ? 'connect-hero-mono' : ''}`}>
      <EditableHeader pageId={pageId} defaultTag={tag} defaultTitle={title} defaultSubtitle={subtitle} defaultImage={image} />
      <div className="relative z-10 mx-auto flex max-w-3xl flex-col items-center">
        {children && <div className="mt-7 flex flex-wrap items-center justify-center gap-3">{children}</div>}
      </div>
      {back && (
        <Link to={back} className="connect-back absolute left-5 top-5 z-20 inline-flex min-h-11 items-center gap-2 rounded-full border px-4 font-body text-sm lg:left-10">
          <ArrowLeft size={15} aria-hidden="true" /> {backLabel || tx('Conectar', 'Connect')}
        </Link>
      )}
      {tag && <p className="connect-hero-tag">{tag}</p>}
    </section>
  );
}