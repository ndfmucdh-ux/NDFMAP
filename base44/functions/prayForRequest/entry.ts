import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';
export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    if (!await base44.auth.isAuthenticated()) return Response.json({ error: 'Inicia sesión para acompañar esta petición.' }, { status: 401 });
    const user = await base44.auth.me();
    const { petitionId } = await req.json();
    if (typeof petitionId !== 'string' || !petitionId.trim() || petitionId.length > 100) return Response.json({ error: 'Petición inválida.' }, { status: 400 });
    const rows = await base44.entities.PeticionOracion.filter({ id: petitionId }, '-created_date', 1);
    if (!rows.length) return Response.json({ error: 'Petición no disponible.' }, { status: 404 });
    // Only the counter and the authenticated intercessor may change. Read access is checked above.
    await base44.asServiceRole.entities.PeticionOracion.updateMany(
      { id: petitionId, praying_by: { $ne: user.email } },
      { $inc: { praying_count: 1 }, $addToSet: { praying_by: user.email } }
    );
    const updated = await base44.entities.PeticionOracion.get(petitionId);
    return Response.json({ praying_count: updated.praying_count || 0 });
  } catch (error) {
    console.error('Prayer participation failed', error.message);
    return Response.json({ error: 'No pudimos registrar tu oración.' }, { status: 500 });
  }
}