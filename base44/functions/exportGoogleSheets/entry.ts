import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

/**
 * Exports prayer requests, users, volunteers, worship team, and group members
 * as structured JSON data for Google Sheets or CSV download.
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user || !['admin', 'master_admin', 'pastor', 'lider'].includes(user.role)) {
      return Response.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { report } = await req.json();

    // Helper: format date
    const fmtDate = (d) => d ? new Date(d).toLocaleDateString() : '';

    if (report === 'prayer_requests') {
      const peticiones = await base44.asServiceRole.entities.PeticionOracion.list('-created_date', 500);
      const rows = peticiones.map(p => ({
        Nombre: p.anonimo ? 'Anónimo' : (p.nombre || 'Sin nombre'),
        Categoría: p.categoria || '',
        Petición: p.texto || '',
        Privacidad: p.privacy || 'publica',
        Estado: p.status || 'activa',
        'Orando por ti': p.praying_count || 0,
        'Intercesor Asignado': p.assigned_intercessor || '',
        Fecha: fmtDate(p.created_date),
        Email_Creador: p.created_by || '',
      }));
      return Response.json({ success: true, report: 'prayer_requests', rows, count: rows.length });
    }

    if (report === 'all_users') {
      const users = await base44.asServiceRole.entities.User.list('-created_date', 2000);
      const rows = users.map(u => ({
        Nombre: u.full_name || '',
        Email: u.email || '',
        Rol: u.role || 'user',
        Teléfono: u.phone || '',
        Campus: u.campus || '',
        'Fecha Registro': fmtDate(u.created_date),
        'Breeze ID': u.breeze_id || '',
      }));
      return Response.json({ success: true, report: 'all_users', rows, count: rows.length });
    }

    if (report === 'volunteers') {
      const turnos = await base44.asServiceRole.entities.TurnoVoluntario.list('-date', 2000);
      const rows = turnos.map(t => ({
        Email: t.voluntario_email || '',
        Área: t.area || '',
        Fecha: t.date || '',
        Hora: t.time || '',
        Estado: t.status || '',
        Campus: t.campus_id || '',
      }));
      return Response.json({ success: true, report: 'volunteers', rows, count: rows.length });
    }

    if (report === 'worship_team') {
      const services = await base44.asServiceRole.entities.ServicioSemanal.list('-date', 500);
      const members = new Map();
      for (const s of services) {
        if (s.worship_list) {
          const songs = typeof s.worship_list === 'string' ? s.worship_list.split('\n') : [];
          songs.forEach(song => {
            if (song.trim()) members.set(song.trim(), (members.get(song.trim()) || 0) + 1);
          });
        }
        if (s.worship_leader) members.set(s.worship_leader, (members.get(s.worship_leader) || 0) + 1);
      }
      // Also get equipo miembros
      const equipo = await base44.asServiceRole.entities.EquipoMiembro.list('-created_date', 500);
      const rows = equipo.map(e => ({
        Nombre: e.name || '',
        Email: e.email || '',
        Rol: e.role || '',
        Área: e.area || '',
        Estado: e.status || '',
        Teléfono: e.phone || '',
      }));
      return Response.json({ success: true, report: 'worship_team', rows, count: rows.length });
    }

    if (report === 'group_members') {
      const casas = await base44.asServiceRole.entities.CasaMiembro.list('-created_date', 2000);
      const rows = casas.map(c => ({
        'Casa de Vida': c.casa_id || '',
        Nombre: c.name || '',
        Email: c.email || '',
        Teléfono: c.phone || '',
        Rol: c.role || '',
        'Fecha Ingreso': fmtDate(c.created_date),
      }));
      return Response.json({ success: true, report: 'group_members', rows, count: rows.length });
    }

    if (report === 'donations') {
      const donaciones = await base44.asServiceRole.entities.Donacion.list('-date', 2000);
      const rows = donaciones.map(d => ({
        Nombre: d.user_name || '',
        Email: d.user_email || '',
        Monto: d.amount || 0,
        Fecha: d.date || '',
        Proyecto: d.project_name || 'General',
        Estado: d.status || '',
        Método: d.type || '',
        Referencia: d.reference || '',
      }));
      return Response.json({ success: true, report: 'donations', rows, count: rows.length });
    }

    return Response.json({ error: 'Invalid report type. Options: prayer_requests, all_users, volunteers, worship_team, group_members, donations' }, { status: 400 });
  } catch (error) {
    console.error('[ExportSheets] Error:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
});