import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';
import { jsPDF } from 'npm:jspdf@4.0.0';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { trackId, trackTitle, mentorName } = await req.json();
    if (!trackId || !trackTitle) {
      return Response.json({ error: 'trackId and trackTitle required' }, { status: 400 });
    }

    const userName = user.full_name || user.email;
    const dateStr = new Date().toLocaleDateString('es-US', { year: 'numeric', month: 'long', day: 'numeric' });

    const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'letter' });
    const W = doc.internal.pageSize.getWidth();
    const H = doc.internal.pageSize.getHeight();

    // Background
    doc.setFillColor(23, 20, 17);
    doc.rect(0, 0, W, H, 'F');

    // Gold border
    doc.setDrawColor(209, 171, 92);
    doc.setLineWidth(1.5);
    doc.rect(10, 10, W - 20, H - 20);
    doc.setLineWidth(0.5);
    doc.rect(13, 13, W - 26, H - 26);

    // Corner ornaments
    const corners = [[15, 15], [W - 15, 15], [15, H - 15], [W - 15, H - 15]];
    doc.setFillColor(209, 171, 92);
    corners.forEach(([x, y]) => {
      doc.circle(x, y, 2, 'F');
    });

    // Header
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(209, 171, 92);
    doc.text('UCDH UNIVERSITY — CAMPUS MICHIGAN', W / 2, 30, { align: 'center' });

    // Divider line
    doc.setDrawColor(209, 171, 92);
    doc.setLineWidth(0.3);
    doc.line(W / 2 - 60, 35, W / 2 + 60, 35);

    // Title
    doc.setFontSize(36);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(255, 255, 255);
    doc.text('CERTIFICADO', W / 2, 52, { align: 'center' });

    doc.setFontSize(14);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(209, 171, 92);
    doc.text('DE COMPLETACIÓN', W / 2, 61, { align: 'center' });

    // Divider
    doc.line(W / 2 - 40, 67, W / 2 + 40, 67);

    // "Se otorga a"
    doc.setFontSize(11);
    doc.setTextColor(180, 180, 180);
    doc.text('Se otorga a', W / 2, 78, { align: 'center' });

    // Name
    doc.setFontSize(28);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(255, 255, 255);
    doc.text(userName, W / 2, 92, { align: 'center' });

    // Underline name
    const nameWidth = doc.getTextWidth(userName);
    doc.setDrawColor(209, 171, 92);
    doc.setLineWidth(0.4);
    doc.line(W / 2 - nameWidth / 2, 95, W / 2 + nameWidth / 2, 95);

    // Course description
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(180, 180, 180);
    doc.text('por completar exitosamente el curso de', W / 2, 106, { align: 'center' });

    // Track title
    doc.setFontSize(20);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(209, 171, 92);
    doc.text(trackTitle, W / 2, 118, { align: 'center' });

    // Mentor
    if (mentorName) {
      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(150, 150, 150);
      doc.text(`Mentor: ${mentorName}`, W / 2, 127, { align: 'center' });
    }

    // Date
    doc.setFontSize(10);
    doc.setTextColor(150, 150, 150);
    doc.text(dateStr, W / 2, 140, { align: 'center' });

    // Signatures area
    const sigY = 155;
    // Left signature
    doc.setDrawColor(209, 171, 92);
    doc.setLineWidth(0.3);
    doc.line(W / 2 - 80, sigY, W / 2 - 20, sigY);
    doc.setFontSize(9);
    doc.setTextColor(150, 150, 150);
    doc.text('Ap. Danny Soria', W / 2 - 50, sigY + 5, { align: 'center' });
    doc.setFontSize(7);
    doc.text('Pastor Principal · NDFM', W / 2 - 50, sigY + 9, { align: 'center' });

    // Right signature
    doc.line(W / 2 + 20, sigY, W / 2 + 80, sigY);
    doc.setFontSize(9);
    doc.text('Ap. Damaris Soria', W / 2 + 50, sigY + 5, { align: 'center' });
    doc.setFontSize(7);
    doc.text('Co-Pastora · NDFM', W / 2 + 50, sigY + 9, { align: 'center' });

    // Footer
    doc.setFontSize(7);
    doc.setTextColor(100, 100, 100);
    doc.text('Nación de Fe Michigan — UCDH Casa Apostólica de Avivamiento', W / 2, H - 16, { align: 'center' });
    doc.text('www.naciondefe.com', W / 2, H - 12, { align: 'center' });

    const pdfBytes = doc.output('arraybuffer');

    return new Response(pdfBytes, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename=Certificado_${trackTitle.replace(/\s+/g, '_')}.pdf`
      }
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});