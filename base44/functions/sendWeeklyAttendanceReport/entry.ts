import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    
    // Verificamos que sea un admin (solo admins o el sistema programado deben ejecutar esto)
    if (user?.role !== 'admin') { 
      return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 }); 
    }
    
    // Obtener fecha de hace 7 días
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    // Obtener todas las asistencias
    const allAttendance = await base44.asServiceRole.entities.Asistencia.list();
    const recentAttendance = allAttendance.filter(a => new Date(a.created_date) >= sevenDaysAgo);
    
    // Agrupar por evento
    const counts = {};
    for (const a of recentAttendance) {
       counts[a.event_name] = (counts[a.event_name] || 0) + 1;
    }
    
    let body = "Resumen Semanal de Asistencia:\n\n";
    if (Object.keys(counts).length === 0) {
       body += "No hubo registros de asistencia en los últimos 7 días.\n";
    } else {
       for (const [event, count] of Object.entries(counts)) {
          body += `- ${event}: ${count} asistentes\n`;
       }
    }
    
    // Enviar a todos los admins
    const users = await base44.asServiceRole.entities.User.list();
    const admins = users.filter(u => u.role === 'admin');
    
    for (const admin of admins) {
       await base44.asServiceRole.integrations.Core.SendEmail({
          to: admin.email,
          subject: "Reporte Semanal de Asistencia - NDFM",
          body: body
       });
    }
    
    return Response.json({ success: true, counts });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});