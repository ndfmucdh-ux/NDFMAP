import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { secrets } from 'base44:runtime';
import { canUseDirectory, isHiddenFromDirectory } from '../../shared/directoryAccess.ts';

// Returns the directory without any email addresses; members are reached through contactDirectoryMember.
export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (!canUseDirectory(user, secrets.get('SUPER_ADMIN_EMAILS'))) {
      return Response.json({ error: 'Forbidden: Leadership role required' }, { status: 403 });
    }

    const [allUsers, shifts] = await Promise.all([
      base44.asServiceRole.entities.User.list('-created_date', 2000),
      base44.asServiceRole.entities.TurnoVoluntario.list('-created_date', 1000),
    ]);
    const visible = allUsers.filter((u) => !isHiddenFromDirectory(u));
    const nameByEmail = Object.fromEntries(visible.map((u) => [(u.email || '').toLowerCase(), u.profile_name || u.full_name]));

    const members = visible.map((u) => ({
      id: u.id,
      full_name: u.full_name,
      profile_name: u.profile_name,
      avatar_url: u.avatar_url,
      role: u.role,
      is_me: u.id === user.id,
    }));
    const volunteers = shifts.map((v) => ({
      id: v.id,
      area: v.area,
      status: v.status,
      name: nameByEmail[(v.voluntario_email || '').toLowerCase()] || null,
    }));

    return Response.json({ members, volunteers });
  } catch (error) {
    console.error('getDirectoryData failed', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}