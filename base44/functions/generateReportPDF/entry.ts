import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';
import { jsPDF } from 'npm:jspdf@4.0.0';

Deno.serve(async (req) => {
  try {
  const base44 = createClientFromRequest(req);
  const user = await base44.auth.me();
  if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
  const LEADER_ROLES = ['master_admin', 'super_admin', 'admin', 'pastor', 'lider'];
  const SUPER_EMAILS = (Deno.env.get("SUPER_ADMIN_EMAILS") || "").split(",").map(e => e.trim().toLowerCase()).filter(Boolean);
  if (!LEADER_ROLES.includes(user.role) && !SUPER_EMAILS.includes((user.email || '').toLowerCase())) {
    return Response.json({ error: 'Forbidden: Leader access required' }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const reportId = String(body?.reportId || '').trim();
  if (!reportId) return Response.json({ error: 'Missing reportId' }, { status: 400 });
  const safeReportId = reportId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48) || 'report';
  const reports = await base44.asServiceRole.entities.ReporteGenerado.filter({ id: reportId });
  if (!reports.length) return Response.json({ error: 'Report not found' }, { status: 404 });
  const r = reports[0];

  const doc = new jsPDF();
  const gold = [209, 171, 92];
  const dark = [23, 20, 17];
  const white = [255, 255, 255];
  const gray = [112, 107, 97];
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();
  const margin = 20;
  const contentW = W - margin * 2;

  // === COVER PAGE ===
  doc.setFillColor(...dark);
  doc.rect(0, 0, W, H, 'F');

  // Gold header line
  doc.setFillColor(...gold);
  doc.rect(0, 0, W, 4, 'F');

  // Church watermark circle (simulated)
  doc.setDrawColor(209, 171, 92);
  doc.setLineWidth(0.3);
  doc.circle(W / 2, 60, 18);
  doc.setFontSize(10);
  doc.setTextColor(...gold);
  doc.text('NDFM', W / 2, 63, { align: 'center' });

  // Tag
  doc.setFontSize(9);
  doc.setTextColor(...gold);
  doc.text('NACIÓN DE FE MICHIGAN', W / 2, 90, { align: 'center' });

  // Title
  doc.setFontSize(24);
  doc.setTextColor(...white);
  const titleLines = doc.splitTextToSize(r.title || 'Reporte', contentW);
  doc.text(titleLines, W / 2, 110, { align: 'center' });

  // Divider
  doc.setFillColor(...gold);
  doc.rect(W / 2 - 20, 125 + titleLines.length * 8, 40, 1, 'F');

  // Period & metadata
  doc.setFontSize(11);
  doc.setTextColor(180, 180, 180);
  if (r.period) doc.text(r.period, W / 2, 140 + titleLines.length * 8, { align: 'center' });

  doc.setFontSize(9);
  doc.setTextColor(...gray);
  doc.text(`Generado por: ${r.generated_by_name || 'Admin'}`, W / 2, 155 + titleLines.length * 8, { align: 'center' });
  doc.text(`Fecha: ${new Date(r.created_date).toLocaleDateString('es-ES')}`, W / 2, 163 + titleLines.length * 8, { align: 'center' });

  // Footer gold line
  doc.setFillColor(...gold);
  doc.rect(0, H - 4, W, 4, 'F');
  doc.setFontSize(8);
  doc.setTextColor(...gray);
  doc.text('Awaken Apostolic Network', W / 2, H - 10, { align: 'center' });

  // === SUMMARY PAGE ===
  doc.addPage();
  doc.setFillColor(250, 245, 235);
  doc.rect(0, 0, W, H, 'F');
  doc.setFillColor(...gold);
  doc.rect(0, 0, W, 3, 'F');

  doc.setFontSize(16);
  doc.setTextColor(...dark);
  doc.text('Resumen Ejecutivo', margin, 25);
  doc.setFillColor(...gold);
  doc.rect(margin, 29, 30, 1, 'F');

  doc.setFontSize(11);
  doc.setTextColor(60, 55, 50);
  const summaryLines = doc.splitTextToSize(r.summary || '', contentW);
  doc.text(summaryLines, margin, 40);

  // Metrics section
  if (r.metrics && Object.keys(r.metrics).length > 0) {
    let y = 45 + summaryLines.length * 6;
    if (y > H - 60) { doc.addPage(); y = 25; doc.setFillColor(250, 245, 235); doc.rect(0, 0, W, H, 'F'); }
    
    doc.setFontSize(14);
    doc.setTextColor(...dark);
    doc.text('Métricas Clave', margin, y);
    doc.setFillColor(...gold);
    doc.rect(margin, y + 4, 25, 1, 'F');
    y += 14;

    doc.setFontSize(10);
    Object.entries(r.metrics).forEach(([key, val]) => {
      if (y > H - 20) { doc.addPage(); y = 25; doc.setFillColor(250, 245, 235); doc.rect(0, 0, W, H, 'F'); }
      // Metric box
      doc.setFillColor(240, 235, 225);
      doc.roundedRect(margin, y - 4, contentW, 12, 2, 2, 'F');
      doc.setTextColor(...gold);
      doc.setFontSize(10);
      doc.text(`${val}`, margin + 5, y + 3);
      doc.setTextColor(80, 75, 70);
      const label = key.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
      doc.text(label, margin + 35, y + 3);
      y += 16;
    });
  }

  // === CONTENT PAGES ===
  doc.addPage();
  doc.setFillColor(250, 245, 235);
  doc.rect(0, 0, W, H, 'F');
  doc.setFillColor(...gold);
  doc.rect(0, 0, W, 3, 'F');

  // Strip HTML tags for PDF
  const plainContent = (r.content_html || '').replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
  const contentLines = doc.splitTextToSize(plainContent, contentW);

  doc.setFontSize(14);
  doc.setTextColor(...dark);
  doc.text('Reporte Detallado', margin, 20);
  doc.setFillColor(...gold);
  doc.rect(margin, 24, 30, 1, 'F');

  doc.setFontSize(10);
  doc.setTextColor(60, 55, 50);
  let cy = 34;
  contentLines.forEach(line => {
    if (cy > H - 20) {
      doc.addPage();
      doc.setFillColor(250, 245, 235);
      doc.rect(0, 0, W, H, 'F');
      doc.setFillColor(...gold);
      doc.rect(0, 0, W, 3, 'F');
      cy = 20;
    }
    doc.text(line, margin, cy);
    cy += 5.5;
  });

  // Footer on last page
  doc.setFillColor(...gold);
  doc.rect(0, H - 4, W, 4, 'F');

  const pdfBytes = doc.output('arraybuffer');
  return new Response(pdfBytes, {
    status: 200,
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="reporte_${safeReportId}.pdf"`
    }
  });
  } catch (error) {
    console.error('generateReportPDF error:', error?.message || error);
    return Response.json({ error: error?.message || 'PDF report failed' }, { status: 500 });
  }
});