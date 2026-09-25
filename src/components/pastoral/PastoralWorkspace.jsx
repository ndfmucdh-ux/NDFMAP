import { Loader2 } from 'lucide-react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { useLanguage } from '@/context/LanguageContext';
import PastoralOverview from '@/components/pastoral/PastoralOverview';
import PastoralMemberDirectory from '@/components/pastoral/PastoralMemberDirectory';
import PastoralRequests from '@/components/pastoral/PastoralRequests';
import PastoralSchedule from '@/components/pastoral/PastoralSchedule';

const SECTIONS = [
  ['dashboard', 'Resumen', 'Overview'], ['miembros', 'Miembros', 'Members'],
  ['peticiones', 'Peticiones', 'Prayer requests'], ['reuniones', 'Discipulado', 'Discipleship'],
  ['horarios', 'Horarios disponibles', 'Availability'],
];
export default function PastoralWorkspace({ loading, members, petitions, calendly, tab, onTabChange, search, onSearch }) {
  const { lang } = useLanguage();
  if (loading) return <div role="status" className="flex min-h-40 items-center justify-center gap-3 font-body text-sm text-calm-muted"><Loader2 size={22} className="animate-spin" />{lang === 'en' ? 'Loading pastoral care…' : 'Cargando seguimiento pastoral…'}</div>;
  return <Tabs value={tab} onValueChange={onTabChange} className="min-w-0 space-y-5 font-body text-calm-ink">
    <div className="overflow-x-auto pb-1"><TabsList aria-label={lang === 'en' ? 'Pastoral care' : 'Seguimiento pastoral'} className="h-auto w-max justify-start gap-1 rounded-xl border border-calm-line bg-calm-paper p-1">
      {SECTIONS.map(([id, es, en]) => <TabsTrigger key={id} value={id} className="min-h-11 whitespace-nowrap rounded-lg px-4 text-xs text-calm-muted data-[state=active]:bg-calm-sand data-[state=active]:text-calm-ink data-[state=active]:shadow-none">{lang === 'en' ? en : es}</TabsTrigger>)}
    </TabsList></div>
    <TabsContent value="dashboard"><PastoralOverview members={members} petitions={petitions} calendly={calendly} /></TabsContent>
    <TabsContent value="miembros"><PastoralMemberDirectory members={members} search={search} onSearch={onSearch} /></TabsContent>
    <TabsContent value="peticiones"><PastoralRequests petitions={petitions} /></TabsContent>
    <TabsContent value="reuniones"><PastoralSchedule calendly={calendly} /></TabsContent>
    <TabsContent value="horarios"><PastoralSchedule calendly={calendly} availability /></TabsContent>
  </Tabs>;
}