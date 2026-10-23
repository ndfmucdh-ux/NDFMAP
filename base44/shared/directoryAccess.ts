// Who may browse and contact the member directory. Shared by getDirectoryData and contactDirectoryMember.
const ALLOWED_ROLES = ['admin', 'master_admin', 'super_admin', 'group_leader', 'casa_vida_leader', 'mentor', 'pastoral_care'];

export function canUseDirectory(user, superAdminEmails) {
  const list = (superAdminEmails || '').split(',').map((e) => e.trim().toLowerCase()).filter(Boolean);
  return list.includes((user.email || '').toLowerCase()) || ALLOWED_ROLES.includes(user.role);
}

export function isHiddenFromDirectory(u) {
  return /luis\s*querales|querales/i.test(`${u.full_name || ''} ${u.email || ''}`);
}