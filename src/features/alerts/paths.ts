/** The admin page an alert opens. Used in the browser and on the server. */
export function alertPath(entityType: string | null, entityId: string | null): string | null {
  if (entityType === 'lead') return '/admin/contact-submissions';
  if (entityType === 'customer') return '/admin/invitations';
  if (entityType === 'invitation' && entityId) return `/admin/invitations/${encodeURIComponent(entityId)}`;
  return null;
}
