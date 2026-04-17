import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';
import { jsPDF } from 'npm:jspdf@4.0.0';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { format, itemIds } = await req.json();

    // Get user's items (owned or shared with them)
    const allItems = await base44.entities.SharedItem.filter({});
    const myItems = allItems.filter(item => {
      if (itemIds && itemIds.length > 0) return itemIds.includes(item.id);
      return item.owner_email === user.email || (item.shared_with || []).some(s => s.email === user.email);
    });

    if (format === 'csv') {
      const headers = ['Título', 'Categoría', 'Descripción', 'Propietario', 'Compartido con', 'Fecha de creación'];
      const rows = myItems.map(item => [
        `"${(item.title || '').replace(/"/g, '""')}"`,
        item.category || '',
        `"${(item.description || '').replace(/"/g, '""')}"`,
        item.owner_name || item.owner_email || '',
        (item.shared_with || []).map(s => `${s.email}(${s.role})`).join('; '),
        item.created_date || ''
      ]);
      const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
      return new Response(csv, {
        headers: {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': 'attachment; filename=datos-compartidos.csv'
        }
      });
    }

    // PDF format
    const doc = new jsPDF();
    doc.setFillColor(23, 20, 17);
    doc.rect(0, 0, 210, 297, 'F');

    doc.setTextColor(209, 171, 92);
    doc.setFontSize(24);
    doc.text('NDFM — Datos Compartidos', 105, 30, { align: 'center' });

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(10);
    doc.text(`Generado por: ${user.full_name || user.email}`, 105, 40, { align: 'center' });
    doc.text(`Fecha: ${new Date().toLocaleDateString('es-US')}`, 105, 47, { align: 'center' });

    let y = 65;
    for (const item of myItems) {
      if (y > 260) { doc.addPage(); doc.setFillColor(23, 20, 17); doc.rect(0, 0, 210, 297, 'F'); y = 20; }
      doc.setTextColor(209, 171, 92);
      doc.setFontSize(13);
      doc.text(item.title || 'Sin título', 20, y);
      y += 7;

      doc.setTextColor(180, 180, 180);
      doc.setFontSize(9);
      doc.text(`Categoría: ${item.category || '—'} | Propietario: ${item.owner_name || item.owner_email || '—'}`, 20, y);
      y += 6;

      if (item.description) {
        doc.setTextColor(200, 200, 200);
        doc.setFontSize(9);
        const lines = doc.splitTextToSize(item.description, 170);
        doc.text(lines, 20, y);
        y += lines.length * 5;
      }

      if (item.content) {
        doc.setTextColor(160, 160, 160);
        doc.setFontSize(8);
        const contentLines = doc.splitTextToSize(item.content.substring(0, 500), 170);
        doc.text(contentLines, 20, y);
        y += contentLines.length * 4.5;
      }

      const shared = (item.shared_with || []).filter(s => s.email);
      if (shared.length > 0) {
        doc.setTextColor(150, 150, 150);
        doc.setFontSize(8);
        doc.text(`Compartido con: ${shared.map(s => `${s.email} (${s.role})`).join(', ')}`, 20, y);
        y += 5;
      }

      doc.setDrawColor(50, 50, 50);
      doc.line(20, y + 2, 190, y + 2);
      y += 10;
    }

    const pdfBytes = doc.output('arraybuffer');
    return new Response(pdfBytes, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': 'attachment; filename=datos-compartidos.pdf'
      }
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});