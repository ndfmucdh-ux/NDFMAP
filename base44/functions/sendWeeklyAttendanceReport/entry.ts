import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        
        const asistencias = await base44.asServiceRole.entities.Asistencia.list();
        
        const report = {};
        const lastWeek = new Date();
        lastWeek.setDate(lastWeek.getDate() - 7);
        
        asistencias.forEach(a => {
            const date = new Date(a.date);
            if (date >= lastWeek) {
                if (!report[a.event_name]) report[a.event_name] = 0;
                report[a.event_name]++;
            }
        });
        
        let reportBody = "Resumen de Asistencia de los últimos 7 días:\n\n";
        const entries = Object.entries(report);
        
        if (entries.length === 0) {
            reportBody += "No se registraron asistencias esta semana.\n";
        } else {
            for (const [event, count] of entries) {
                reportBody += `- ${event}: ${count} asistentes registrados\n`;
            }
        }
        
        await base44.asServiceRole.integrations.Core.SendEmail({
            to: "admin@naciondefe.com",
            subject: "Reporte Semanal de Asistencia NDFM",
            body: reportBody
        });
        
        return Response.json({ success: true, report });
    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
});