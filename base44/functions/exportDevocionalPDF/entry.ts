import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';
import { jsPDF } from 'npm:jspdf@4.0.0';

// Helper to normalize UTF-8 to ASCII-compatible for jsPDF default fonts
function sanitize(text) {
  if (!text) return '';
  return text
    .replace(/á/g, 'a').replace(/Á/g, 'A')
    .replace(/é/g, 'e').replace(/É/g, 'E')
    .replace(/í/g, 'i').replace(/Í/g, 'I')
    .replace(/ó/g, 'o').replace(/Ó/g, 'O')
    .replace(/ú/g, 'u').replace(/Ú/g, 'U')
    .replace(/ñ/g, 'n').replace(/Ñ/g, 'N')
    .replace(/ü/g, 'u').replace(/Ü/g, 'U')
    .replace(/¿/g, '').replace(/¡/g, '')
    .replace(/«/g, '"').replace(/»/g, '"')
    .replace(/"/g, '"').replace(/"/g, '"')
    .replace(/'/g, "'").replace(/'/g, "'")
    .replace(/—/g, ' - ').replace(/–/g, '-')
    .replace(/…/g, '...')
    .replace(/[^\x20-\x7E\n\r\t]/g, '');
}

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

    const addText = (text, fontSize, color, isBold = false, lineHeight = 7) => {
      doc.setFontSize(fontSize);
      if (color) doc.setTextColor(...color);
      if (isBold) doc.setFont('helvetica', 'bold');
      else doc.setFont('helvetica', 'normal');
      
      const lines = doc.splitTextToSize(sanitize(text), maxWidth);
      for (const line of lines) {
        if (y > 275) { doc.addPage(); y = 20; }
        doc.text(line, margin, y);
        y += lineHeight;
      }
    };

    const stripHTML = (html) => {
      if (!html) return '';
      return html.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#39;/g, "'").replace(/&quot;/g, '"').trim();
    };

    // Header line
    doc.setDrawColor(209, 171, 92);
    doc.setLineWidth(1);
    doc.line(margin, y, pageWidth - margin, y);
    y += 10;

    addText('NACION DE FE MICHIGAN', 10, [209, 171, 92], true, 6);
    addText('DEVOCIONAL', 8, [150, 150, 150], false, 8);
    y += 5;

    addText(devocional.title || 'Devocional', 22, [40, 40, 40], true, 10);
    y += 3;

    if (devocional.subtitulo) {
      addText(devocional.subtitulo, 11, [120, 120, 120], false, 6);
      y += 3;
    }

    const meta = [devocional.categoria, devocional.fecha, devocional.dia].filter(Boolean).join(' - ');
    if (meta) {
      addText(meta, 9, [209, 171, 92], true, 5);
      y += 5;
    }

    doc.setDrawColor(209, 171, 92);
    doc.setLineWidth(0.5);
    doc.line(margin, y, margin + 30, y);
    y += 10;

    if (devocional.versiculo) {
      addText('VERSICULO CLAVE', 9, [209, 171, 92], true, 6);
      y += 2;
      addText(devocional.versiculo, 11, [80, 80, 80], false, 6);
      y += 3;
      if (devocional.texto) {
        addText(devocional.texto, 10, [100, 100, 100], false, 5.5);
      }
      y += 8;
    }

    const reflexionText = stripHTML(devocional.reflexion);
    if (reflexionText) {
      addText('REFLEXION', 9, [209, 171, 92], true, 6);
      y += 2;
      addText(reflexionText, 11, [60, 60, 60], false, 6);
      y += 8;
    }

    const aplicacionText = stripHTML(devocional.aplicacion);
    if (aplicacionText) {
      addText('APLICACION PRACTICA', 9, [209, 171, 92], true, 6);
      y += 2;
      addText(aplicacionText, 11, [60, 60, 60], false, 6);
      y += 8;
    }

    if (y > 260) { doc.addPage(); y = 20; }
    y = Math.max(y, 270);
    doc.setDrawColor(209, 171, 92);
    doc.setLineWidth(0.3);
    doc.line(margin, y, pageWidth - margin, y);
    y += 5;
    addText(`Generado el ${new Date().toLocaleDateString('es-ES')} - Nacion de Fe Michigan`, 7, [150, 150, 150], false, 4);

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