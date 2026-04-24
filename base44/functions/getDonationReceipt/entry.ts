import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';
import { jsPDF } from 'npm:jspdf@4.0.0';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();

        if (!user) {
            return Response.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await req.json();
        const donacion = await base44.entities.Donacion.get(body.donacionId);
        
        if (!donacion || donacion.user_email !== user.email) {
            return Response.json({ error: 'Not found or unauthorized' }, { status: 404 });
        }

        const doc = new jsPDF();
        
        // Header
        doc.setFontSize(24);
        doc.setTextColor(209, 171, 92);
        doc.text('Comprobante de Donación', 105, 30, { align: 'center' });
        
        doc.setFontSize(12);
        doc.setTextColor(100, 100, 100);
        doc.text('Nación de Fe Michigan', 105, 40, { align: 'center' });
        doc.text('UCDH - Universidad Cristiana de Habla Hispana', 105, 46, { align: 'center' });
        
        // Line
        doc.setDrawColor(209, 171, 92);
        doc.line(20, 55, 190, 55);

        // Details
        doc.setFontSize(14);
        doc.setTextColor(0, 0, 0);
        doc.text(`Recibo #: ${donacion.id}`, 20, 75);
        doc.text(`Fecha: ${new Date(donacion.date).toLocaleDateString()}`, 20, 85);
        
        doc.text(`Donante: ${donacion.user_name}`, 20, 105);
        doc.text(`Email: ${donacion.user_email}`, 20, 115);
        
        if (donacion.project_name) {
            doc.text(`Proyecto: ${donacion.project_name}`, 20, 135);
        } else {
            doc.text(`Propósito: Ofrenda General`, 20, 135);
        }

        // Amount
        doc.setFontSize(20);
        doc.setTextColor(209, 171, 92);
        doc.text(`Monto Total: $${donacion.amount.toFixed(2)} USD`, 20, 160);

        // Footer note
        doc.setFontSize(10);
        doc.setTextColor(100, 100, 100);
        doc.text('Este documento sirve como recibo oficial para fines de deducción de impuestos.', 105, 250, { align: 'center' });
        doc.text('Nación de Fe Michigan es una organización 501(c)(3) sin fines de lucro.', 105, 256, { align: 'center' });

        const pdfBytes = doc.output('arraybuffer');

        return new Response(pdfBytes, {
            status: 200,
            headers: {
                'Content-Type': 'application/pdf',
                'Content-Disposition': `attachment; filename=comprobante_${donacion.id}.pdf`
            }
        });
    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
});