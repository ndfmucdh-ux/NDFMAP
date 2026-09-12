import WorkspacePage from '@/components/remodel/WorkspacePage';
import { prayerTabs } from '@/components/remodel/spaceTabs';
export default function OracionHub() { return <WorkspacePage title="Oremos juntos." description="Un espacio para compartir lo que llevas en el corazón, acompañar a otros y dar gracias." tabs={prayerTabs} />; }