import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';
import { jsPDF } from 'npm:jspdf@4.0.0';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();

        if (!user || user.role !== 'admin') {
            return Response.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await req.json();
        const casaId = body.casaId;
        
        const [casa, visitantes] = await Promise.all([
            base44.entities.CasaDeVida.get(casaId),
            base44.entities.VisitanteCasa.filter({ casa_id: casaId })
        ]);
        
        if (!casa) {
            return Response.json({ error: 'Group not found' }, { status: 404 });
        }

        const doc = new jsPDF();
        
        doc.setFontSize(22);
        doc.setTextColor(209, 171, 92);
        doc.text('Reporte de Salud Ministerial', 20, 20);

        doc.setFontSize(16);
        doc.setTextColor(0, 0, 0);
        doc.text(`Casa de Vida: ${casa.name}`, 20, 32);

        doc.setFontSize(12);
        doc.setTextColor(100, 100, 100);
        doc.text(`Líder Asignado: ${casa.leader}`, 20, 42);
        doc.text(`Fecha de Reporte: ${new Date().toLocaleDateString()}`, 20, 50);
        
        doc.setDrawColor(209, 171, 92);
        doc.line(20, 55, 190, 55);

        doc.setFontSize(14);
        doc.setTextColor(0, 0, 0);
        doc.text('Métricas Principales:', 20, 70);
        
        doc.setFontSize(12);
        doc.text(`• Miembros Regulares: ${casa.members_count || 0}`, 30, 85);
        doc.text(`• Nuevos Visitantes Acumulados: ${visitantes.length}`, 30, 95);
        
        doc.setFontSize(14);
        doc.text('Registro de Nuevos Visitantes:', 20, 115);
        
        let y = 130;
        doc.setFontSize(10);
        if (visitantes.length === 0) {
            doc.text('No hay visitantes registrados en este periodo.', 30, y);
        } else {
            visitantes.forEach((v) => {
                if (y > 270) { doc.addPage(); y = 20; }
                doc.text(`- Nombre: ${v.name} | Registrado el: ${v.date}`, 30, y);
                y += 8;
            });
        }

        const pdfBytes = doc.output('arraybuffer');

        return new Response(pdfBytes, {
            status: 200,
            headers: {
                'Content-Type': 'application/pdf',
                'Content-Disposition': `attachment; filename=Salud_${casa.name.replace(/\s+/g, '_')}.pdf`
            }
        });
    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
});