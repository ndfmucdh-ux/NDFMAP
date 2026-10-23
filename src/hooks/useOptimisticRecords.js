import useOptimistic from '@/hooks/useOptimistic';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';
import { useLanguage } from '@/context/LanguageContext';

const EMPTY = [];
export default function useOptimisticRecords(entityName) {
  const { lang } = useLanguage();
  const { value: records, setValue: setRecords, trigger, isPending } = useOptimistic(EMPTY);
  const report = result => {
    if (result.error) toast.error(lang === 'en' ? 'Could not save. Your change was undone; please try again.' : 'No se pudo guardar. Se revirtió el cambio; inténtalo nuevamente.');
  };
  const createRecord = async (data, { key = 'create', prepend = true } = {}) => {
    const temporary = { ...data, id: `pending-${Date.now()}-${Math.random().toString(36).slice(2)}`, created_date: new Date().toISOString(), _optimistic: true };
    const insert = record => rows => prepend ? [record, ...rows] : [...rows, record];
    let saved;
    const result = await trigger(insert(temporary), async () => {
      saved = await base44.entities[entityName].create(data);
      return rows => insert(saved)(rows.filter(row => row.id !== saved.id));
    }, key);
    report(result);
    return result.ok ? saved : null;
  };
  const updateRecord = async (id, changes, persist) => {
    if (String(id).startsWith('pending-')) return null;
    let saved;
    const result = await trigger(rows => rows.map(row => row.id === id ? { ...row, ...changes, _optimistic: true } : row), async () => {
      saved = persist ? await persist() : await base44.entities[entityName].update(id, changes);
      return rows => rows.map(row => row.id === id ? { ...row, ...saved } : row);
    }, id);
    report(result);
    return result.ok ? saved : null;
  };
  return { records, setRecords, createRecord, updateRecord, isPending };
}