// ═══ NDFM Role Helpers ═══
// The app owner (endofchaos77@gmail.com) cannot have their role changed
// by the platform, so we normalize it client-side.

export const SUPER_ADMIN_EMAILS = ["pastords@me.com", "endofchaos77@gmail.com"];

export const LEADER_ROLES = [
  "super_admin", "master_admin", "admin", "pastor", "pastoral_care", "lider",
  "worship_leader", "av_team", "production", "floor_manager"
];

/**
 * Returns the effective role for a user, treating SUPER_ADMIN_EMAILS as super_admin.
 */
export function getEffectiveRole(user) {
  if (!user) return null;
  if (SUPER_ADMIN_EMAILS.includes(user.email)) return "super_admin";
  return user.role || "user";
}

/**
 * Checks if a user has admin-level access (super_admin, master_admin, or admin).
 */
export function isAdminRole(user) {
  const role = getEffectiveRole(user);
  return ["super_admin", "master_admin", "admin"].includes(role);
}

/**
 * Checks if a user is a super admin (highest level).
 */
export function isSuperAdmin(user) {
  return getEffectiveRole(user) === "super_admin";
}

/**
 * Checks if a user has any leadership-level role.
 */
export function isLeaderRole(user) {
  const role = getEffectiveRole(user);
  return LEADER_ROLES.includes(role);
}