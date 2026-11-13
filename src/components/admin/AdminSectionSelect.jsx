import { useNavigate } from 'react-router-dom';
import { useLanguage } from '@/context/LanguageContext';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';

export default function AdminSectionSelect({ sections, activeTab }) {
  const navigate = useNavigate();
  const { lang } = useLanguage();
  const options = sections.filter(section => !section.sidebarOnly);
  const selected = options.find(section => section.key === activeTab);
  return <div className="px-4 py-3 md:hidden">
    <label htmlFor="admin-section" className="mb-2 block font-body text-xs font-semibold text-calm-muted">{lang === 'en' ? 'Administration section' : 'Sección de administración'}</label>
    <Select value={selected?.key || ''} onValueChange={key => { const section = options.find(item => item.key === key); if (section) navigate(section.href); }}>
      <SelectTrigger id="admin-section" className="min-h-11 w-full border-calm-line bg-calm-paper font-body text-calm-ink"><SelectValue placeholder={lang === 'en' ? 'Choose a section' : 'Elegir sección'} /></SelectTrigger>
      <SelectContent className="border-calm-line bg-calm-paper font-body text-calm-ink">
        {options.map(section => { const Icon = section.icon; return <SelectItem key={section.key} value={section.key}><span className="flex items-center gap-2"><Icon size={16} className="shrink-0 text-calm-sage" />{lang === 'en' ? section.labelEn : section.label}</span></SelectItem>; })}
      </SelectContent>
    </Select>
  </div>;
}