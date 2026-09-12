import WorkspacePage from '@/components/remodel/WorkspacePage';
import { eventTabs } from '@/components/remodel/spaceTabs';
export default function EventosHub() { return <WorkspacePage title="La fe también se encuentra." description="Todos nuestros eventos, categorías e inscripciones en un solo lugar." tabs={eventTabs} />; }