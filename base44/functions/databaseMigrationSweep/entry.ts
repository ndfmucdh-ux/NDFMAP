import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

const PRIVILEGED_ROLES = new Set(['admin', 'master_admin', 'super_admin']);

async function readJson(req) {
  try {
    return await req.json();
  } catch {
    return {};
  }
}

function makeReportItem(entity, action, details) {
  return { entity, action, details };
}

function findDuplicateKeys(records, keyFields) {
  const seen = new Map();
  const duplicates = [];

  for (const record of records) {
    const key = keyFields.map((field) => record[field] || '').join('::');
    if (keyFields.some((field) => !record[field])) continue;
    if (seen.has(key)) {
      duplicates.push({ key, first_id: seen.get(key), duplicate_id: record.id });
    } else {
      seen.set(key, record.id);
    }
  }

  return duplicates;
}

async function maybeUpdate(base44, dryRun, entityName, recordId, patch, report) {
  report.pending_updates += 1;
  if (!dryRun) {
    await base44.asServiceRole.entities[entityName].update(recordId, patch);
    report.applied_updates += 1;
  }
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user || !PRIVILEGED_ROLES.has(user.role)) {
      return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
    }

    const body = await readJson(req);
    const dryRun = body.dryRun !== false;
    const limit = Math.min(Number(body.limit) || 500, 1000);

    const report = {
      dryRun,
      limit,
      pending_updates: 0,
      applied_updates: 0,
      scanned: {},
      relationship_backfills: [],
      consistency_warnings: [],
      orphan_references: [],
      duplicate_keys: [],
    };

    const [casas, casaAsistencias, casaMiembros, casaClases, solicitudesMentoria, mentoriaSesiones, eventos, registrosEvento, sermonFavorites, sermons, claseProgresos, clasesDiscipulado, planProgresos, planesLectura, bibliotecaProgresos, bibliotecaMedia] = await Promise.all([
      base44.asServiceRole.entities.CasaDeVida.list('-created_date', limit),
      base44.asServiceRole.entities.CasaAsistencia.list('-created_date', limit),
      base44.asServiceRole.entities.CasaMiembro.list('-created_date', limit),
      base44.asServiceRole.entities.CasaClase.list('-created_date', limit),
      base44.asServiceRole.entities.SolicitudMentoria.list('-created_date', limit),
      base44.asServiceRole.entities.MentoriaSesion.list('-created_date', limit),
      base44.asServiceRole.entities.Evento.list('-date', limit),
      base44.asServiceRole.entities.RegistroEvento.list('-created_date', limit),
      base44.asServiceRole.entities.SermonFavorite.list('-created_date', limit),
      base44.asServiceRole.entities.Sermon.list('-created_date', limit),
      base44.asServiceRole.entities.ClaseProgreso.list('-created_date', limit),
      base44.asServiceRole.entities.ClaseDiscipulado.list('-created_date', limit),
      base44.asServiceRole.entities.PlanLecturaProgreso.list('-created_date', limit),
      base44.asServiceRole.entities.PlanLectura.list('-created_date', limit),
      base44.asServiceRole.entities.BibliotecaProgreso.list('-created_date', limit),
      base44.asServiceRole.entities.BibliotecaMedia.list('-created_date', limit),
    ]);

    report.scanned = {
      CasaDeVida: casas.length,
      CasaAsistencia: casaAsistencias.length,
      CasaMiembro: casaMiembros.length,
      CasaClase: casaClases.length,
      SolicitudMentoria: solicitudesMentoria.length,
      MentoriaSesion: mentoriaSesiones.length,
      Evento: eventos.length,
      RegistroEvento: registrosEvento.length,
      SermonFavorite: sermonFavorites.length,
      Sermon: sermons.length,
      ClaseProgreso: claseProgresos.length,
      ClaseDiscipulado: clasesDiscipulado.length,
      PlanLecturaProgreso: planProgresos.length,
      PlanLectura: planesLectura.length,
      BibliotecaProgreso: bibliotecaProgresos.length,
      BibliotecaMedia: bibliotecaMedia.length,
    };

    const casaById = new Map(casas.map((casa) => [casa.id, casa]));
    const casaIds = new Set(casas.map((casa) => casa.id));
    const casaMiembroIds = new Set(casaMiembros.map((member) => member.id));
    const casaClaseIds = new Set(casaClases.map((clase) => clase.id));
    const eventoIds = new Set(eventos.map((evento) => evento.id));
    const sermonIds = new Set(sermons.map((sermon) => sermon.id));
    const claseIds = new Set(clasesDiscipulado.map((clase) => clase.id));
    const planIds = new Set(planesLectura.map((plan) => plan.id));
    const mediaIds = new Set(bibliotecaMedia.map((media) => media.id));
    for (const record of casaAsistencias) {
      if (record.casa_id && !casaIds.has(record.casa_id)) {
        report.orphan_references.push(makeReportItem('CasaAsistencia', 'missing CasaDeVida parent', { id: record.id, casa_id: record.casa_id }));
      }
      if (record.member_id && !casaMiembroIds.has(record.member_id)) {
        report.orphan_references.push(makeReportItem('CasaAsistencia', 'missing CasaMiembro parent', { id: record.id, member_id: record.member_id }));
      }
      if (record.clase_id && !casaClaseIds.has(record.clase_id)) {
        report.orphan_references.push(makeReportItem('CasaAsistencia', 'missing CasaClase parent', { id: record.id, clase_id: record.clase_id }));
      }

      if (!record.casa_leader_email && record.casa_id) {
        const casa = casaById.get(record.casa_id);
        if (casa?.leader_email) {
          await maybeUpdate(base44, dryRun, 'CasaAsistencia', record.id, { casa_leader_email: casa.leader_email }, report);
          report.relationship_backfills.push(makeReportItem('CasaAsistencia', 'stamp casa_leader_email', { id: record.id, casa_id: record.casa_id }));
        }
      }
    }

    const solicitudById = new Map(solicitudesMentoria.map((solicitud) => [solicitud.id, solicitud]));
    for (const session of mentoriaSesiones) {
      const solicitud = solicitudById.get(session.solicitud_id);
      if (!solicitud) {
        if (session.solicitud_id) {
          report.orphan_references.push(makeReportItem('MentoriaSesion', 'missing SolicitudMentoria parent', { id: session.id, solicitud_id: session.solicitud_id }));
        }
        continue;
      }

      const patch = {};
      if (!session.mentor_email && solicitud.mentor_email) patch.mentor_email = solicitud.mentor_email;
      if (!session.mentee_email && solicitud.user_email) patch.mentee_email = solicitud.user_email;

      if (Object.keys(patch).length > 0) {
        await maybeUpdate(base44, dryRun, 'MentoriaSesion', session.id, patch, report);
        report.relationship_backfills.push(makeReportItem('MentoriaSesion', 'stamp participant emails', { id: session.id, solicitud_id: session.solicitud_id }));
      }
    }

    const eventosByTitle = new Map();
    for (const evento of eventos) {
      if (!evento.title) continue;
      if (!eventosByTitle.has(evento.title)) eventosByTitle.set(evento.title, []);
      eventosByTitle.get(evento.title).push(evento);
    }

    for (const registro of registrosEvento) {
      if (registro.evento_id && !eventoIds.has(registro.evento_id)) {
        report.orphan_references.push(makeReportItem('RegistroEvento', 'missing Evento parent', { id: registro.id, evento_id: registro.evento_id, evento: registro.evento }));
      }
      if (registro.evento_id || !registro.evento) continue;
      const matches = eventosByTitle.get(registro.evento) || [];
      if (matches.length === 1) {
        const evento = matches[0];
        await maybeUpdate(base44, dryRun, 'RegistroEvento', registro.id, {
          evento_id: evento.id,
          evento_date: evento.date || '',
          status: registro.status || 'registrado',
        }, report);
        report.relationship_backfills.push(makeReportItem('RegistroEvento', 'stamp evento_id/evento_date', { id: registro.id, evento: registro.evento }));
      } else if (matches.length > 1) {
        report.consistency_warnings.push(makeReportItem('RegistroEvento', 'ambiguous event title', { id: registro.id, evento: registro.evento, matches: matches.length }));
      }
    }

    for (const favorite of sermonFavorites) {
      if (favorite.sermon_id && !sermonIds.has(favorite.sermon_id)) {
        report.orphan_references.push(makeReportItem('SermonFavorite', 'missing Sermon parent', { id: favorite.id, sermon_id: favorite.sermon_id }));
      }
    }

    for (const progress of claseProgresos) {
      if (progress.clase_id && !claseIds.has(progress.clase_id)) {
        report.orphan_references.push(makeReportItem('ClaseProgreso', 'missing ClaseDiscipulado parent', { id: progress.id, clase_id: progress.clase_id }));
      }
    }

    for (const progress of bibliotecaProgresos) {
      if (progress.media_id && !mediaIds.has(progress.media_id)) {
        report.orphan_references.push(makeReportItem('BibliotecaProgreso', 'missing BibliotecaMedia parent', { id: progress.id, media_id: progress.media_id }));
      }
    }

    report.duplicate_keys.push(
      { entity: 'SermonFavorite', key: ['sermon_id', 'user_email'], duplicates: findDuplicateKeys(sermonFavorites, ['sermon_id', 'user_email']) },
      { entity: 'ClaseProgreso', key: ['clase_id', 'user_email'], duplicates: findDuplicateKeys(claseProgresos, ['clase_id', 'user_email']) },
      { entity: 'PlanLecturaProgreso', key: ['plan_id', 'user_email'], duplicates: findDuplicateKeys(planProgresos, ['plan_id', 'user_email']) },
      { entity: 'BibliotecaProgreso', key: ['media_id', 'user_email'], duplicates: findDuplicateKeys(bibliotecaProgresos, ['media_id', 'user_email']) },
    );

    console.log('[databaseMigrationSweep]', JSON.stringify({ dryRun, pending_updates: report.pending_updates, applied_updates: report.applied_updates }));

    return Response.json({ success: true, report });
  } catch (error) {
    console.error('[databaseMigrationSweep] failed', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});