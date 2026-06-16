import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (user?.role !== 'admin') {
      return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
    }

    // Build a map of casa_id -> leader_email (service role to read all casas)
    const casas = await base44.asServiceRole.entities.CasaDeVida.list('-created_date', 1000);
    const leaderByCasa = {};
    for (const c of casas) {
      leaderByCasa[c.id] = c.leader_email || '';
    }

    let updated = 0;
    let skippedNoLeader = 0;
    let alreadySet = 0;
    let skip = 0;
    const PAGE = 200;

    while (true) {
      const members = await base44.asServiceRole.entities.CasaMiembro.list('-created_date', PAGE, skip);
      if (!members.length) break;

      for (const m of members) {
        if (m.casa_leader_email) { alreadySet++; continue; }
        const leaderEmail = leaderByCasa[m.casa_id];
        if (!leaderEmail) { skippedNoLeader++; continue; }
        await base44.asServiceRole.entities.CasaMiembro.update(m.id, { casa_leader_email: leaderEmail });
        updated++;
      }

      if (members.length < PAGE) break;
      skip += PAGE;
    }

    return Response.json({ updated, alreadySet, skippedNoLeader });
  } catch (error) {
    console.error('backfillCasaMiembroLeader error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});