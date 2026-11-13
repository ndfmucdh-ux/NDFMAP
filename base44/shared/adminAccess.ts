import { secrets } from 'base44:runtime';

const ADMIN_ROLES = ['admin', 'master_admin', 'super_admin', 'pastor'];

/** Returns the signed-in user if they are church staff, otherwise a Response to send back. */
export async function requireStaff(base44) {
  const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
  if (!user) return { error: Response.json({ error: 'Unauthorized' }, { status: 401 }) };
  const supers = (secrets.get('SUPER_ADMIN_EMAILS') || '').split(',').map((s) => s.trim().toLowerCase());
  if (!ADMIN_ROLES.includes(user.role) && !supers.includes(String(user.email).toLowerCase())) {
    return { error: Response.json({ error: 'Forbidden' }, { status: 403 }) };
  }
  return { user };
}