import WorkspacePage from '@/components/remodel/WorkspacePage';
import { messageTabs } from '@/components/remodel/spaceTabs';

/** Mensajes hub: its own main section (was previously redirected into Crecer). */
export default function MensajesPage() {
  return <WorkspacePage title="La Palabra, cuando la necesites." titleEn="The Word, whenever you need it." description="Mensajes, series y enseñanzas para ver, escuchar y volver a visitar." descriptionEn="Messages, series, and teachings to watch, listen to, and revisit." tabs={messageTabs} eyebrow="Mensajes" eyebrowEn="Messages" image="https://images.unsplash.com/photo-1478147427282-58a87a120781?w=1600&q=70" />;
}