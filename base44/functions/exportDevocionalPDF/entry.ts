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
    .replace(/¿/g, '?').replace(/¡/g, '!')
    .replace(/«/g, '"').replace(/»/g, '"')
    .replace(/\u201C/g, '"').replace(/\u201D/g, '"')
    .replace(/\u2018/g, "'").replace(/\u2019/g, "'")
    .replace(/\u2014/g, ' - ').replace(/\u2013/g, '-')
    .replace(/\u2026/g, '...')
    // Fix word-spacing: ensure space after sentence-ending punctuation
    .replace(/\.([A-Za-z])/g, '. $1')
    .replace(/:([A-Za-z])/g, ': $1')
    .replace(/,([A-Za-z])/g, ', $1')
    .replace(/;([A-Za-z])/g, '; $1')
    // Normalize multiple spaces to single
    .replace(/  +/g, ' ')
    .replace(/[^\x20-\x7E\n\r\t]/g, '');
}

// Strip HTML tags and convert to clean text with proper spacing
function stripHTML(html) {
  if (!html) return '';
  return html
    // Replace block elements with double newlines
    .replace(/<\/?(p|div|h[1-6]|br|li|ul|ol|blockquote|hr)[^>]*>/gi, (match) => {
      if (match.startsWith('</')) return '\n\n';
      if (match.toLowerCase().startsWith('<br')) return '\n';
      if (match.toLowerCase().startsWith('<li')) return '\n- ';
      return '\n';
    })
    // Remove remaining tags
    .replace(/<[^>]*>/g, '')
    // Decode entities
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    // Fix multiple spaces
    .replace(/[ \t]+/g, ' ')
    // Fix multiple newlines (max 2)
    .replace(/\n{3,}/g, '\n\n')
    // Fix space after punctuation where next word starts (lowercase and uppercase)
    .replace(/\.([A-Za-z])/g, '. $1')
    .replace(/:([A-Za-z])/g, ': $1')
    .replace(/,([A-Za-z])/g, ', $1')
    .replace(/;([A-Za-z])/g, '; $1')
    .replace(/-([A-Za-z])/g, '- $1')
    .trim();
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
      
      const sanitized = sanitize(text);
      const lines = doc.splitTextToSize(sanitized, maxWidth);
      for (const line of lines) {
        if (y > 275) { doc.addPage(); y = 20; }
        doc.text(line, margin, y);
        y += lineHeight;
      }
    };

    // Adds multi-paragraph text with proper spacing
    const addParagraphs = (text, fontSize, color, isBold = false, lineHeight = 6.5) => {
      const paragraphs = text.split(/\n\n+/);
      for (let i = 0; i < paragraphs.length; i++) {
        const para = paragraphs[i].trim();
        if (!para) continue;
        
        // Check if it's a list item
        if (para.startsWith('- ')) {
          const items = para.split('\n').filter(l => l.trim());
          for (const item of items) {
            addText(item, fontSize, color, isBold, lineHeight);
          }
        } else {
          addText(para, fontSize, color, isBold, lineHeight);
        }
        
        if (i < paragraphs.length - 1) y += 3; // gap between paragraphs
      }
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
      y += 3;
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
      y += 3;
      addParagraphs(reflexionText, 10.5, [60, 60, 60], false, 6);
      y += 8;
    }

    const aplicacionText = stripHTML(devocional.aplicacion);
    if (aplicacionText) {
      addText('APLICACION PRACTICA', 9, [209, 171, 92], true, 6);
      y += 3;
      addParagraphs(aplicacionText, 10.5, [60, 60, 60], false, 6);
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