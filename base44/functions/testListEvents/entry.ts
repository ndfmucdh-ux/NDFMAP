import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';

Deno.serve(async (req) => {
  const base44 = createClientFromRequest(req);
  const evts = await base44.asServiceRole.entities.Evento.list("-date", 100);
  return Response.json({ evts });
});