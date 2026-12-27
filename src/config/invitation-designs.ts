/** The designs a couple can choose from. Each has its own page in src/features/invitations/designs and files in public/invitations/<id>. */
export const invitationDesignIds = ['renda', 'melati', 'truntum', 'temu', 'mawar'] as const;
export type InvitationDesign = (typeof invitationDesignIds)[number];

export const invitationDesigns: { id: InvitationDesign; name: string }[] = [
  { id: 'melati', name: 'Melati' },
  { id: 'truntum', name: 'Truntum' },
  { id: 'temu', name: 'Temu' },
  { id: 'renda', name: 'Renda' },
  { id: 'mawar', name: 'Mawar' }
];

export const isInvitationDesign = (value: unknown): value is InvitationDesign => (invitationDesignIds as readonly unknown[]).includes(value);

/** The cover of a design as a guest first sees it, 390 × 800. */
export const designPicture = (id: InvitationDesign) => `/invitations/screens/${id === 'renda' ? 'gate' : id}.webp`;
export const designExample = (id: InvitationDesign) => (id === 'renda' ? '/inv/contoh' : `/inv/contoh/${id}`);
