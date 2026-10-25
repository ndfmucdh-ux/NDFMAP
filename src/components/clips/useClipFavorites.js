import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';

/** The signed-in user's saved clips, with an optimistic heart toggle. */
export default function useClipFavorites(user) {
  const qc = useQueryClient();
  const key = ['clip-favorites', user?.email];
  const { data: favorites = [] } = useQuery({
    queryKey: key,
    enabled: !!user?.email,
    queryFn: () => base44.entities.ClipFavorite.filter({ user_email: user.email }, '-created_date', 200),
  });
  const savedIds = favorites.map(f => f.clip_id);

  const toggle = async (clip) => {
    if (!user) return base44.auth.redirectToLogin(window.location.href);
    const existing = favorites.find(f => f.clip_id === clip.id);
    const previous = favorites;
    qc.setQueryData(key, existing ? favorites.filter(f => f !== existing) : [{ id: `tmp-${clip.id}`, clip_id: clip.id }, ...favorites]);
    try {
      if (existing) await base44.entities.ClipFavorite.delete(existing.id);
      else await base44.entities.ClipFavorite.create({ clip_id: clip.id, user_email: user.email });
    } catch (err) {
      qc.setQueryData(key, previous);
      throw err;
    } finally {
      qc.invalidateQueries({ queryKey: key });
    }
  };

  return { savedIds, isSaved: (id) => savedIds.includes(id), toggle };
}