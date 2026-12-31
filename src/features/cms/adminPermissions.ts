import type { AdminPermission, AdminRole } from './types';

const permissionsByRole: Record<AdminRole, AdminPermission[]> = {
  super_admin: [
    'dashboard:view',
    'analytics:view',
    'audit:view',
    'content:read',
    'content:edit',
    'content:publish',
    'content:delete',
    'settings:edit',
    'media:edit',
    'taxonomy:edit',
    'team:manage',
    'data:manage',
    'apps:view',
    'mail:manage'
  ],
  admin: [
    'dashboard:view',
    'analytics:view',
    'audit:view',
    'content:read',
    'content:edit',
    'content:publish',
    'content:delete',
    'settings:edit',
    'media:edit',
    'taxonomy:edit',
    'data:manage',
    'apps:view',
    'mail:manage'
  ],
  editor: ['dashboard:view', 'content:read', 'content:edit', 'media:edit'],
  analyst: ['dashboard:view', 'analytics:view', 'audit:view']
};

export function normalizeAdminRole(value: string | null | undefined): AdminRole {
  const normalized = (value ?? '').trim().toLowerCase();
  if (normalized === 'super_admin' || normalized === 'admin' || normalized === 'editor' || normalized === 'analyst') {
    return normalized as AdminRole;
  }
  return 'analyst';
}

export function permissionsForRole(role: AdminRole): AdminPermission[] {
  return permissionsByRole[role];
}

export function hasAdminPermission(role: AdminRole, permission: AdminPermission) {
  return permissionsByRole[role].includes(permission);
}

export function formatAdminRoleLabel(role: AdminRole) {
  return role.replace(/_/g, ' ');
}

type Published = { status?: string; scheduledPublishAt?: string | null; scheduledUnpublishAt?: string | null };

/** Whether saving this puts something online or offline, now or later, which asks for `content:publish`. */
export const changesPublishing = (before: Published, after: Published) =>
  before.status !== after.status ||
  (before.scheduledPublishAt ?? null) !== (after.scheduledPublishAt ?? null) ||
  (before.scheduledUnpublishAt ?? null) !== (after.scheduledUnpublishAt ?? null);

/** How something new starts when it is made by someone who may not publish. */
export const draftOnly = { status: 'draft', scheduledPublishAt: null, scheduledUnpublishAt: null } as const;
