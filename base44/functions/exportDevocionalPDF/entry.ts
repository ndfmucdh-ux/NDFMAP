import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';
import { jsPDF } from 'npm:jspdf@4.0.0';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { devocionalId } = await req.json();
    if (!devocionalId) return Response.json({ error: 'Missing devocionalId' }, { status: 400 });

    const devocional = await base44.entities.Devocional.get(devocionalId);
    if (!devocional) return Response.json({ error: 'Not found' }, { status: 404 });

    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 20;
    const maxWidth = pageWidth - margin * 2;
    let y = 25;

    // Helper to add text with word wrap and page breaks
    const addText = (text, fontSize, color, isBold = false, lineHeight = 7) => {
      doc.setFontSize(fontSize);
      if (color) doc.setTextColor(...color);
      if (isBold) doc.setFont('helvetica', 'bold');
      else doc.setFont('helvetica', 'normal');
      
      const lines = doc.splitTextToSize(text, maxWidth);
      for (const line of lines) {
        if (y > 275) { doc.addPage(); y = 20; }
        doc.text(line, margin, y);
        y += lineHeight;
      }
    };

    // Strip HTML tags
    const stripHTML = (html) => {
      if (!html) return '';
      return html.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#39;/g, "'").replace(/&quot;/g, '"').trim();
    };

    // Header line
    doc.setDrawColor(209, 171, 92);
    doc.setLineWidth(1);
    doc.line(margin, y, pageWidth - margin, y);
    y += 10;

    // Church name
    addText('NACIÓN DE FE MICHIGAN', 10, [209, 171, 92], true, 6);
    addText('DEVOCIONAL', 8, [150, 150, 150], false, 8);
    y += 5;

    // Title
    addText(devocional.title || 'Devocional', 22, [40, 40, 40], true, 10);
    y += 3;

    // Subtitle
    if (devocional.subtitulo) {
      addText(devocional.subtitulo, 11, [120, 120, 120], false, 6);
      y += 3;
    }

    // Category and date
    const meta = [devocional.categoria, devocional.fecha, devocional.dia].filter(Boolean).join(' · ');
    if (meta) {
      addText(meta, 9, [209, 171, 92], true, 5);
      y += 5;
    }

    // Separator
    doc.setDrawColor(209, 171, 92);
    doc.setLineWidth(0.5);
    doc.line(margin, y, margin + 30, y);
    y += 10;

    // Versículo
    if (devocional.versiculo) {
      addText('📖 VERSÍCULO CLAVE', 9, [209, 171, 92], true, 6);
      y += 2;
      addText(devocional.versiculo, 11, [80, 80, 80], false, 6);
      y += 8;
    }

    // Reflexión
    const reflexionText = stripHTML(devocional.reflexion);
    if (reflexionText) {
      addText('REFLEXIÓN', 9, [209, 171, 92], true, 6);
      y += 2;
      addText(reflexionText, 11, [60, 60, 60], false, 6);
      y += 8;
    }

    // Aplicación
    const aplicacionText = stripHTML(devocional.aplicacion);
    if (aplicacionText) {
      addText('APLICACIÓN PRÁCTICA', 9, [209, 171, 92], true, 6);
      y += 2;
      addText(aplicacionText, 11, [60, 60, 60], false, 6);
      y += 8;
    }

    // Footer
    if (y > 260) { doc.addPage(); y = 20; }
    y = Math.max(y, 270);
    doc.setDrawColor(209, 171, 92);
    doc.setLineWidth(0.3);
    doc.line(margin, y, pageWidth - margin, y);
    y += 5;
    addText(`Generado el ${new Date().toLocaleDateString('es-ES')} — Nación de Fe Michigan`, 7, [150, 150, 150], false, 4);

    const pdfBytes = doc.output('arraybuffer');
    return new Response(pdfBytes, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename=devocional-${devocionalId}.pdf`
      }
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});