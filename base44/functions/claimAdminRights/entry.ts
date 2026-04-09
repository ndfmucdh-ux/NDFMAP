import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: "No autenticado" }, { status: 401 });

    const updatedUser = await base44.asServiceRole.entities.User.update(user.id, { role: 'admin' });
    
    return Response.json({ status: 'ok', message: "Eres administrador ahora. Por favor recarga la página.", user: updatedUser });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});