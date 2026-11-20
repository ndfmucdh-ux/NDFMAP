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
      {tag && <p className="connect-hero-tag">{tag}</p>}
    </section>
  );
}