import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';
import { jsPDF } from 'npm:jspdf@4.0.0';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();

        if (!user) {
            return Response.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await req.json();
        const rutaId = body.rutaId;
        
        const [ruta, progreso] = await Promise.all([
            base44.entities.RutaAprendizaje.get(rutaId),
            base44.entities.RutaProgreso.filter({ user_email: user.email, ruta_id: rutaId }).then(r => r[0])
        ]);
        
        if (!ruta || !progreso || progreso.completed_steps.length < ruta.steps.length) {
            return Response.json({ error: 'Not eligible for certificate' }, { status: 403 });
        }

        const doc = new jsPDF({ orientation: 'landscape' });
        
        // Background border
        doc.setDrawColor(209, 171, 92);
        doc.setLineWidth(4);
        doc.rect(10, 10, 277, 190);

        doc.setFontSize(40);
        doc.setTextColor(209, 171, 92);
        doc.text('CERTIFICADO DE LOGRO', 148, 50, { align: 'center' });
        
        doc.setFontSize(14);
        doc.setTextColor(100, 100, 100);
        doc.text('NACIÓN DE FE MICHIGAN Otorga el presente certificado a:', 148, 70, { align: 'center' });
        
        doc.setFontSize(36);
        doc.setTextColor(0, 0, 0);
        doc.text(user.full_name || user.profile_name || 'Estudiante', 148, 100, { align: 'center' });
        
        doc.setFontSize(16);
        doc.setTextColor(100, 100, 100);
        doc.text('Por haber completado exitosamente la ruta de aprendizaje:', 148, 120, { align: 'center' });
        
        doc.setFontSize(24);
        doc.setTextColor(209, 171, 92);
        doc.text(`"${ruta.title}"`, 148, 140, { align: 'center' });

        doc.setFontSize(12);
        doc.setTextColor(0, 0, 0);
        doc.text(`Fecha de Finalización: ${new Date().toLocaleDateString()}`, 148, 170, { align: 'center' });
        
        doc.setFontSize(10);
        doc.text('Equipo Pastoral NDFM-UCDH', 148, 185, { align: 'center' });

        const pdfBytes = doc.output('arraybuffer');

        return new Response(pdfBytes, {
            status: 200,
            headers: {
                'Content-Type': 'application/pdf',
                'Content-Disposition': `attachment; filename=Certificado_${ruta.title.replace(/\s+/g, '_')}.pdf`
            }
        });
    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
});