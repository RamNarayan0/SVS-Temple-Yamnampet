import { Request, Response, NextFunction } from 'express';
import { UserRole } from '../types/index.js';

/**
 * Permission definitions for each role
 */
const ROLE_PERMISSIONS: Record<string, string[]> = {
  [UserRole.SUPER_ADMIN]: ['*'], // all permissions
  [UserRole.TEMPLE_ADMIN]: [
    'sevas:read', 'sevas:write',
    'slots:read', 'slots:write',
    'bookings:read', 'bookings:write',
    'schedule:read', 'schedule:write',
    'festivals:read', 'festivals:write',
    'announcements:read', 'announcements:write',
    'donations:read',
    'gallery:read', 'gallery:write',
    'faqs:read', 'faqs:write',
    'contact:read', 'contact:write',
    'settings:read', 'settings:write',
    'pages:read', 'pages:write',
    'reports:read',
    'audit:read',
    'users:read',
  ],
  [UserRole.BOOKING_MANAGER]: [
    'sevas:read',
    'slots:read', 'slots:write',
    'bookings:read', 'bookings:write',
    'schedule:read',
    'reports:read',
  ],
  [UserRole.CONTENT_EDITOR]: [
    'sevas:read', 'sevas:write',
    'festivals:read', 'festivals:write',
    'announcements:read', 'announcements:write',
    'faqs:read', 'faqs:write',
    'pages:read', 'pages:write',
  ],
  [UserRole.FINANCE_VIEWER]: [
    'bookings:read',
    'donations:read',
    'reports:read',
  ],
  [UserRole.GALLERY_MANAGER]: [
    'gallery:read', 'gallery:write',
  ],
  [UserRole.STAFF_VERIFIER]: [
    'bookings:read',
    'bookings:verify',
  ],
  [UserRole.USER]: [],
};

/**
 * Check if a role has a specific permission
 */
function hasPermission(role: string, permission: string): boolean {
  const perms = ROLE_PERMISSIONS[role] || [];
  if (perms.includes('*')) return true;
  return perms.includes(permission);
}

/**
 * Middleware factory to require specific permissions
 */
export function requirePermission(...permissions: string[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: { code: 'UNAUTHORIZED', message: 'Authentication required' },
      });
      return;
    }
    
    const userRole = req.user.role;
    const hasAll = permissions.every(p => hasPermission(userRole, p));
    
    if (!hasAll) {
      res.status(403).json({
        success: false,
        error: { code: 'FORBIDDEN', message: 'Insufficient permissions' },
      });
      return;
    }
    
    next();
  };
}

/**
 * Require any one of the specified permissions
 */
export function requireAnyPermission(...permissions: string[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: { code: 'UNAUTHORIZED', message: 'Authentication required' },
      });
      return;
    }
    
    const userRole = req.user.role;
    const hasAny = permissions.some(p => hasPermission(userRole, p));
    
    if (!hasAny) {
      res.status(403).json({
        success: false,
        error: { code: 'FORBIDDEN', message: 'Insufficient permissions' },
      });
      return;
    }
    
    next();
  };
}