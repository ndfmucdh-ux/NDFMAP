import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';

/** Saved devotionals, event registrations and completed learning routes for the profile. */
export default function useProfileLibrary(user) {
  return useQuery({
    queryKey: ['profile-library', user?.email],
    enabled: !!user?.email,
    queryFn: async () => {
      const [favoritos, eventos, rutas, progresos] = await Promise.all([
        base44.entities.DevocionalFavorito.filter({ user_email: user.email }, '-created_date', 100),
        base44.entities.RegistroEvento.filter({ email: user.email }, '-created_date', 100),
        base44.entities.RutaAprendizaje.list('-created_date', 50),
        base44.entities.RutaProgreso.filter({ user_email: user.email }, '-created_date', 100),
      ]);
      const certificados = progresos
        .map(p => rutas.find(r => r.id === p.ruta_id && p.completed_steps?.length === r.steps?.length))
        .filter(Boolean);
      let versos = [];
      try { versos = user.bible_saved ? JSON.parse(user.bible_saved) : []; } catch { versos = []; }
      return { favoritos, eventos, certificados, versos };
    },
  });
}