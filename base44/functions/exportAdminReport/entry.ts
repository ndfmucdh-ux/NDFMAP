import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';
import { jsPDF } from 'npm:jspdf@4.0.0';

const ADMIN_ROLES = ['admin', 'master_admin', 'super_admin'];

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();

        if (!user || !ADMIN_ROLES.includes(user.role)) {
            return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
        }

        const [users, asistencia, voluntarios, casas] = await Promise.all([
            base44.asServiceRole.entities.User.list('-created_date', 10000),
            base44.asServiceRole.entities.Asistencia.list('-date', 10000),
            base44.asServiceRole.entities.TurnoVoluntario.list('-created_date', 10000),
            base44.asServiceRole.entities.CasaDeVida.list('-created_date', 1000)
        ]);

        const doc = new jsPDF();
        
        doc.setFontSize(22);
        doc.setTextColor(209, 171, 92); // NDFM Gold
        doc.text('Reporte Global Administrativo', 20, 20);

        doc.setFontSize(10);
        doc.setTextColor(100, 100, 100);
        doc.text(`Generado: ${new Date().toLocaleDateString()}`, 20, 30);

        doc.setFontSize(14);
        doc.setTextColor(0, 0, 0);
        
        doc.text('Resumen de Métricas:', 20, 50);
        
        doc.setFontSize(12);
        doc.text(`• Total Miembros: ${users.length}`, 30, 65);
        doc.text(`• Asistencias Registradas: ${asistencia.length}`, 30, 75);
        doc.text(`• Turnos de Voluntariado: ${voluntarios.length}`, 30, 85);
        doc.text(`• Casas de Vida Activas: ${casas.length}`, 30, 95);
        
        doc.setFontSize(14);
        doc.text('Desglose de Casas de Vida:', 20, 115);
        
        let y = 130;
        doc.setFontSize(10);
        casas.forEach((casa) => {
            if (y > 270) {
                doc.addPage();
                y = 20;
            }
            doc.text(`${casa.name} (Líder: ${casa.leader}) - ${casa.members_count || 0} miembros`, 30, y);
            y += 10;
        });

        const pdfBytes = doc.output('arraybuffer');

        return new Response(pdfBytes, {
            status: 200,
            headers: {
                'Content-Type': 'application/pdf',
                'Content-Disposition': 'attachment; filename=reporte_global.pdf'
            }
        });
    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
});