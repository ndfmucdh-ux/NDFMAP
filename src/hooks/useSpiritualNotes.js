import { useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { NOTE_CATEGORIES, DEFAULT_CATEGORY } from '@/components/notes/noteCategories';

const LEGACY_KEY = 'ndfm_notas';

/** The member's private notes; also moves notes saved only on this device into their account once. */
export default function useSpiritualNotes(user) {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: ['spiritual-notes', user?.id],
    queryFn: () => base44.entities.NotaEspiritual.filter({ created_by_id: user.id }, '-updated_date', 200),
    enabled: !!user,
  });

  useEffect(() => {
    if (!user) return;
    const legacy = JSON.parse(localStorage.getItem(LEGACY_KEY) || '[]');
    if (!legacy.length) return;
    base44.entities.NotaEspiritual.bulkCreate(legacy.map(n => ({
      title: n.titulo || 'Sin título',
      content: n.texto || '',
      category: NOTE_CATEGORIES.includes(n.categoria) ? n.categoria : DEFAULT_CATEGORY,
      verse: n.versiculo || '',
    }))).then(() => {
      localStorage.removeItem(LEGACY_KEY);
      queryClient.invalidateQueries({ queryKey: ['spiritual-notes'] });
    });
  }, [user, queryClient]);

  return query;
}