import WorkspacePage from '@/components/remodel/WorkspacePage';
import { mentorshipTabs } from '@/components/remodel/spaceTabs';
export default function MentoriaHub() { return <WorkspacePage title="Caminar acompañado." description="Encuentra un mentor y reúne aquí tus conversaciones, encuentros y metas." tabs={mentorshipTabs} />; }