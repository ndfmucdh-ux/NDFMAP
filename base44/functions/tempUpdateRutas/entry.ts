import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';
Deno.serve(async (req) => {
  const base44 = createClientFromRequest(req);
  const rutas = await base44.asServiceRole.entities.RutaAprendizaje.list();
  for (const ruta of rutas) {
    if (ruta.steps.length < 10) {
      const extraSteps = Array.from({length: 10 - ruta.steps.length}).map((_, i) => ({
        title: `Paso de Crecimiento ${ruta.steps.length + i + 1}`,
        description: 'Continúa expandiendo tu conocimiento y fe en esta ruta.',
        type: 'reading',
        points: 10,
        url: ''
      }));
      await base44.asServiceRole.entities.RutaAprendizaje.update(ruta.id, { steps: [...ruta.steps, ...extraSteps] });
    }
  }
  return Response.json({ success: true });
});