import type { UserRole } from '@/types/domain';

export function isAdminRole(role?: string | null): boolean {
  return role === 'ADMIN' || role === 'SUPERADMIN';
}

export function isSuperAdminRole(role?: string | null): boolean {
  return role === 'SUPERADMIN';
}

export function normalizeUserRole(role?: string | null): UserRole {
  if (role === 'SUPERADMIN') return 'SUPERADMIN';
  if (role === 'ADMIN') return 'ADMIN';
  return 'USER';
}

export function getRoleLabel(role: UserRole): string {
  if (role === 'SUPERADMIN') return 'SUPERADMIN';
  if (role === 'ADMIN') return 'ADMIN';
  return 'USUARIO';
}
