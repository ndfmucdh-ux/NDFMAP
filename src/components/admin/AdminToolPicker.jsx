import { useNavigate } from 'react-router-dom';
import SelectionSheet from '@/components/ui/SelectionSheet';
import { useLanguage } from '@/context/LanguageContext';
import { groupOfTool } from './adminNavigation';

const TRIGGER = 'w-full rounded-full border border-[#D9B972]/60 bg-calm-paper px-4 text-sm font-semibold text-calm-ink';

/** Two compact pickers: the area, then the tool inside it. Replaces the sidebar and long tab list. */
export default function AdminToolPicker({ groups, tab }) {
  const navigate = useNavigate();
  const { lang } = useLanguage();
  const en = lang === 'en';
  const name = (x) => (en ? x.labelEn : x.label);
  const group = groupOfTool(tab) || groups[0];
  const go = (tool) => navigate(tool.href || (tool.key === 'dashboard' ? '/admin/centro' : `/admin/centro?tab=${tool.key}`));
  const tools = groups.find(g => g.key === group.key)?.tools || [];
  return (
    <div className="mx-auto grid max-w-6xl grid-cols-2 gap-2 px-4 pb-4 lg:px-10">
      <SelectionSheet label={en ? 'Area' : 'Área'} value={group.key} className="min-w-0"
        onChange={(key) => go(groups.find(g => g.key === key).tools[0])}
        options={groups.map(g => ({ value: g.key, label: name(g) }))} triggerClassName={TRIGGER} />
      <SelectionSheet label={en ? 'Tool' : 'Herramienta'} value={tab} className="min-w-0"
        onChange={(key) => go(tools.find(t => t.key === key))}
        options={tools.map(t => ({ value: t.key, label: name(t) }))} triggerClassName={TRIGGER} />
    </div>
  );
}