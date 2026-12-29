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
  const serviceId = body?.serviceId;
  const teamView = String(body?.teamView || 'general').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32) || 'general';
  if (!serviceId) return Response.json({ error: 'Missing serviceId' }, { status: 400 });
  const services = await base44.asServiceRole.entities.ServicioSemanal.filter({ id: serviceId });
  if (!services.length) return Response.json({ error: 'Not found' }, { status: 404 });
  const s = services[0];

  const doc = new jsPDF();
  const gold = [209, 171, 92];
  const dark = [23, 20, 17];
  const white = [255, 255, 255];
  const gray = [112, 107, 97];
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();
  const m = 20;
  const cW = W - m * 2;

  // === COVER ===
  doc.setFillColor(...dark);
  doc.rect(0, 0, W, H, 'F');
  doc.setFillColor(...gold);
  doc.rect(0, 0, W, 4, 'F');

  doc.setDrawColor(...gold);
  doc.setLineWidth(0.5);
  doc.circle(W / 2, 55, 16);
  doc.setFontSize(10);
  doc.setTextColor(...gold);
  doc.text('NDFM', W / 2, 58, { align: 'center' });

  doc.setFontSize(8);
  doc.text('NACIÓN DE FE MICHIGAN', W / 2, 82, { align: 'center' });

  const viewLabels = { av: 'A/V TEAM', production: 'PRODUCTION TEAM', floor: 'FLOOR MANAGERS', full: 'PLAN COMPLETO' };
  doc.setFontSize(9);
  doc.setTextColor(180, 180, 180);
  doc.text(viewLabels[teamView] || 'CELEBRACIÓN SEMANAL', W / 2, 92, { align: 'center' });

  doc.setFontSize(22);
  doc.setTextColor(...white);
  const titleLines = doc.splitTextToSize(s.title || 'Servicio', cW);
  doc.text(titleLines, W / 2, 110, { align: 'center' });

  doc.setFillColor(...gold);
  doc.rect(W / 2 - 15, 118 + titleLines.length * 7, 30, 1, 'F');

  doc.setFontSize(12);
  doc.setTextColor(180, 180, 180);
  doc.text(`${s.date} — ${s.time || ''}`, W / 2, 132 + titleLines.length * 7, { align: 'center' });

  if (s.preacher_name) {
    doc.setFontSize(10);
    doc.text(`Predicador: ${s.preacher_name}`, W / 2, 144 + titleLines.length * 7, { align: 'center' });
  }

  doc.setFillColor(...gold);
  doc.rect(0, H - 4, W, 4, 'F');
  doc.setFontSize(7);
  doc.setTextColor(...gray);
  doc.text('Awaken Apostolic Network — Confidencial', W / 2, H - 10, { align: 'center' });

  // === CONTENT PAGES ===
  const addSection = (title, content, y) => {
    if (y > H - 40) { doc.addPage(); doc.setFillColor(250, 245, 235); doc.rect(0, 0, W, H, 'F'); doc.setFillColor(...gold); doc.rect(0, 0, W, 3, 'F'); y = 20; }
    doc.setFontSize(13);
    doc.setTextColor(...dark);
    doc.text(title, m, y);
    doc.setFillColor(...gold);
    doc.rect(m, y + 3, 25, 0.8, 'F');
    y += 12;
    doc.setFontSize(9);
    doc.setTextColor(60, 55, 50);
    const lines = doc.splitTextToSize(content, cW);
    lines.forEach(line => {
      if (y > H - 15) { doc.addPage(); doc.setFillColor(250, 245, 235); doc.rect(0, 0, W, H, 'F'); doc.setFillColor(...gold); doc.rect(0, 0, W, 3, 'F'); y = 20; }
      doc.text(line, m, y);
      y += 5;
    });
    return y + 8;
  };

  doc.addPage();
  doc.setFillColor(250, 245, 235);
  doc.rect(0, 0, W, H, 'F');
  doc.setFillColor(...gold);
  doc.rect(0, 0, W, 3, 'F');
  let y = 20;

  // Sermon info
  if (s.sermon_title) y = addSection('📖 Mensaje', `${s.sermon_title}${s.sermon_series ? ` (Serie: ${s.sermon_series})` : ''}\nEscritura: ${s.main_scripture || 'N/A'}${s.additional_scriptures?.length ? '\nAdicionales: ' + s.additional_scriptures.join(', ') : ''}${s.sermon_notes ? '\n\nNotas:\n' + s.sermon_notes : ''}`, y);

  // Run of Show
  if (s.run_of_show?.length) {
    const ros = s.run_of_show.map(i => `${i.time || '--:--'}  ${i.item}${i.responsible ? ' (' + i.responsible + ')' : ''}${i.notes ? ' — ' + i.notes : ''}`).join('\n');
    y = addSection('📋 Orden del Servicio', ros, y);
  }

  // Team-specific
  if (teamView === 'av' || teamView === 'full') {
    if (s.av_notes) y = addSection('🎬 Notas A/V', s.av_notes, y);
    if (s.graphics_slides?.length) y = addSection('🖥️ Slides / Gráficos', s.graphics_slides.map(sl => `[${sl.type || ''}] ${sl.content || ''}${sl.notes ? ' — ' + sl.notes : ''}`).join('\n'), y);
  }

  if (teamView === 'production' || teamView === 'full') {
    if (s.production_notes) y = addSection('🎛️ Notas de Producción', s.production_notes, y);
    if (s.lighting_cues) y = addSection('💡 Iluminación', s.lighting_cues, y);
    if (s.media_assets?.length) y = addSection('🎥 Media Assets', s.media_assets.map(a => `[${a.type || ''}] ${a.url || ''} — ${a.description || ''}`).join('\n'), y);
  }

  if (teamView === 'floor' || teamView === 'full') {
    if (s.floor_notes) y = addSection('🚪 Floor Notes', s.floor_notes, y);
    if (s.announcements?.length) y = addSection('📢 Anuncios', s.announcements.map((a, i) => `${i + 1}. ${a}`).join('\n'), y);
    if (s.special_needs) y = addSection('⚠️ Necesidades Especiales', s.special_needs, y);
  }

  // Worship
  if (s.worship_songs?.length) {
    const songs = s.worship_songs.map(ws => `♪ ${ws.title}${ws.key ? ' (Key: ' + ws.key + ')' : ''}${ws.bpm ? ' — ' + ws.bpm + ' BPM' : ''}`).join('\n');
    y = addSection('🎵 Adoración', `Líder: ${s.worship_leader || 'N/A'}\n\n${songs}`, y);
  }

  // Footer
  doc.setFillColor(...gold);
  doc.rect(0, H - 3, W, 3, 'F');

  const pdfBytes = doc.output('arraybuffer');
  return new Response(pdfBytes, {
    status: 200,
    headers: { 'Content-Type': 'application/pdf', 'Content-Disposition': `attachment; filename=servicio_${s.date}_${teamView}.pdf` }
  });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});