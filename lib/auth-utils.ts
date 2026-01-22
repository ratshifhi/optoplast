// Authentication and authorization utilities
import { getServerSession } from 'next-auth';
import { authOptions } from './auth-config';

export type UserRole = 'admin' | 'manager' | 'user';

// Admin email - this user gets admin privileges
export const ADMIN_EMAIL = 'optoplast315@gmail.com';

// Role hierarchy for permission checking
export const ROLE_HIERARCHY: Record<UserRole, number> = {
  admin: 3,
  manager: 2,
  user: 1,
};

// Check if user has required role or higher
export function hasRole(userRole: UserRole, requiredRole: UserRole): boolean {
  return ROLE_HIERARCHY[userRole] >= ROLE_HIERARCHY[requiredRole];
}

// Check if user can manage other users
export function canManageUsers(userRole: UserRole): boolean {
  return hasRole(userRole, 'manager');
}

// Check if user can access reports
export function canAccessReports(userRole: UserRole): boolean {
  return hasRole(userRole, 'manager');
}

// Check if user can create admin/manager users
export function canCreateRole(userRole: UserRole, targetRole: UserRole): boolean {
  if (userRole === 'admin') {
    return true; // Admin can create any role
  }
  if (userRole === 'manager') {
    return true; // Manager can create any role (admin, manager, user)
  }
  return false; // Normal users can't create users
}

// Check if user can edit other users (including role changes)
export function canEditUsers(userRole: UserRole): boolean {
  return hasRole(userRole, 'manager');
}

// Get user role from session
export function getUserRole(session: any): UserRole {
  return session?.user?.role || 'user';
}

// Check if user is admin
export function isAdmin(email: string): boolean {
  return email === ADMIN_EMAIL;
}

// Server-side role check
export async function requireRole(requiredRole: UserRole) {
  const session = await getServerSession(authOptions);
  
  if (!session) {
    throw new Error('Unauthorized');
  }

  const userRole = getUserRole(session);
  
  if (!hasRole(userRole, requiredRole)) {
    throw new Error('Insufficient permissions');
  }

  return { session, userRole };
}

// Client-side role check hook
export function useRoleCheck() {
  // This would be implemented as a React hook for client-side components
  // For now, we'll handle role checks in components directly
}