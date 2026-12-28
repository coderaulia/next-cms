/** Every design an invitation can have. Each has its own page in src/features/invitations/designs and files in public/invitations/<id>. */
export const invitationDesignIds = ['renda', 'melati', 'truntum', 'temu', 'mawar', 'mutiara', 'zamrud'] as const;
export type InvitationDesign = (typeof invitationDesignIds)[number];

/** Temu is no longer offered, but invitations that have it keep working. */
export type OfferedDesign = Exclude<InvitationDesign, 'temu'>;

/** The designs a couple can choose from. */
export const invitationDesigns: { id: OfferedDesign; name: string }[] = [
  { id: 'renda', name: 'Renda' },
  { id: 'mutiara', name: 'Mutiara' },
  { id: 'zamrud', name: 'Zamrud' },
  { id: 'mawar', name: 'Mawar' },
  { id: 'melati', name: 'Melati' },
  { id: 'truntum', name: 'Truntum' }
];

/** Whether a design is offered: for addresses and forms of new customers. */
export const isOfferedDesign = (value: unknown): value is OfferedDesign => invitationDesigns.some(({ id }) => id === value);

/** Renda and the designs that are Renda in other cloth: one page, with pictures and colours of their own. */
export const rendaLooks = ['renda', 'mawar', 'mutiara', 'zamrud'] as const satisfies readonly InvitationDesign[];
export type RendaLook = (typeof rendaLooks)[number];
export const isRendaLook = (id: InvitationDesign): id is RendaLook => (rendaLooks as readonly InvitationDesign[]).includes(id);

/** The cover of a design as a guest first sees it, 390 × 800. */
export const designPicture = (id: InvitationDesign) => `/invitations/screens/${id === 'renda' ? 'gate' : id}.webp`;
export const designExample = (id: InvitationDesign) => (id === 'renda' ? '/inv/contoh' : `/inv/contoh/${id}`);
