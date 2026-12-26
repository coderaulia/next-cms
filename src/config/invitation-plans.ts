/**
 * What a wedding invitation costs and includes. Everything reads this list: the public page, the limits a customer
 * meets while filling in the invitation, and the admin. Prices are in rupiah.
 */
export type InvitationPlanId = 'mini' | 'essential' | 'celebration' | 'signature';

export type InvitationPlan = {
  id: InvitationPlanId;
  name: string;
  price: number;
  /** Months the invitation stays online after the last event; null means it has no end date */
  months: number | null;
  photos: number;
  /** Links in the guest list, one for each guest or family; null means no limit */
  guests: number | null;
  /** Entry codes and the guest book at the door */
  door: boolean;
  recommended?: boolean;
};

export const invitationPlans: InvitationPlan[] = [
  { id: 'mini', name: 'Mini', price: 59_000, months: 1, photos: 10, guests: 50, door: false },
  { id: 'essential', name: 'Essential', price: 129_000, months: 3, photos: 15, guests: 150, door: false },
  { id: 'celebration', name: 'Celebration', price: 219_000, months: 12, photos: 20, guests: 500, door: true, recommended: true },
  { id: 'signature', name: 'Signature', price: 349_000, months: null, photos: 30, guests: null, door: true }
];

export const defaultPlan: InvitationPlanId = 'celebration';

export const planOf = (id: string): InvitationPlan =>
  invitationPlans.find((plan) => plan.id === id) ?? invitationPlans.find((plan) => plan.id === defaultPlan)!;

export const rupiah = (price: number) => `Rp ${price.toLocaleString('id-ID')}`;

/** What one account may do before it has paid, so that nobody can fill the storage for free. */
export const accountLimits = {
  unpaidInvitations: 2,
  /** For a plan without a guest limit */
  guestsBeforePaying: 1000
};
