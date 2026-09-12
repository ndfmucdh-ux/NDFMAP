import WorkspacePage from '@/components/remodel/WorkspacePage';
import { messageTabs } from '@/components/remodel/spaceTabs';
export default function MensajesPage() { return <WorkspacePage title="Palabras para el camino." description="Mensajes recientes y series para escuchar, reflexionar y llevar la Palabra a tu vida." tabs={messageTabs} />; }