import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json();
    
    // Extraemos la petición desde el payload del evento de la entidad
    const { data: peticion } = body;
    if (!peticion) return Response.json({ success: true });

    // Buscar a los administradores (equipo pastoral)
    const users = await base44.asServiceRole.entities.User.list();
    const admins = users.filter(u => u.role === 'admin');
    
    const emailBody = `Nueva petición de oración recibida en el sistema:\n\n` +
      `De: ${peticion.anonimo ? 'Anónimo' : (peticion.nombre || 'Sin nombre')}\n` +
      `Categoría: ${peticion.categoria || 'General'}\n` +
      `Petición: ${peticion.texto}\n\n` +
      `Por favor, mantén a esta persona en tus oraciones.`;
      
    for (const admin of admins) {
       await base44.asServiceRole.integrations.Core.SendEmail({
          to: admin.email,
          subject: "Nueva Petición de Oración - NDFM",
          body: emailBody
       });
    }

    return Response.json({ success: true });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});