export type Role = "admin" | "manager" | "staff";

/**
 * Checks whether a user has one of the required roles.
 * The `user` object is expected to contain a `role` field populated from
 * Supabase auth metadata (e.g., `user.role`).
 */
export function hasRole(user: any, required: Role | Role[]): boolean {
  if (!user?.role) return false;
  const roles = Array.isArray(required) ? required : [required];
  return roles.includes(user.role);
}
