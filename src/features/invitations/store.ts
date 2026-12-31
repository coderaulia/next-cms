import { and, asc, desc, eq, gte, inArray, isNotNull, isNull, ne, sql } from 'drizzle-orm';

import { accountLimits, defaultPlan, planOf } from '@/config/invitation-plans';
import { getDb } from '@/db/client';
import {
  invitationAlbumTable as album,
  invitationCodesTable as codes,
  invitationCustomersTable as customers,
  invitationGuestsTable as guests,
  invitationPhotosTable as photos,
  invitationSongsTable as songs,
  invitationsTable as invitations
} from '@/db/schema';
import { forgetAlerts } from '@/features/cms/notifications';
import { nowIso } from '@/features/cms/storeShared';
import { env } from '@/services/env';
import { deleteUploadedMedia, saveUploadedMedia } from '@/services/mediaStorage';

import { isKey, newKey, newPhotoName } from './keys';
import {
  picturesOf,
  timeZones,
  withNewChoices,
  type GuestInput,
  type Invitation,
  type InvitationCustomer,
  type InvitationData,
  type InvitationGuest,
  type InvitationSummary
} from './types';
import type { ReplyInput } from './validators';

/** Invitations hold guest lists, so like contact messages they need a database. */
export const invitationsAvailable = () => Boolean(env.databaseUrl);

/**
 * The live site has no step that updates its database, so the tables are made the first time someone registers or
 * opens Invitations in the admin. Keep this in line with src/db/schema.ts. Row level security keeps Supabase's public API out.
 */
let tables: Promise<void> | null = null;
export function ensureInvitationTables() {
  tables ??= makeTables().catch((error) => {
    tables = null;
    throw error;
  });
  return tables;
}

async function makeTables() {
  await getDb().transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(724501)`);
    const found = await tx.execute<{ name: string | null }>(sql`select to_regclass('public.invitation_guests')::text as name`);
    if (found.rows[0]?.name) return;
    await tx.execute(sql`
      create table public.invitation_customers (
        id text primary key not null,
        name text not null,
        email text not null constraint invitation_customers_email_unique unique,
        phone text not null,
        password_hash text not null,
        blocked boolean not null default false,
        reset_hash text,
        reset_until timestamptz,
        created_at timestamptz not null
      )`);
    await tx.execute(sql`
      create table public.invitation_sessions (
        token_hash text primary key not null,
        customer_id text not null constraint invitation_sessions_customer_id_invitation_customers_id_fk
          references public.invitation_customers(id) on delete cascade,
        expires_at timestamptz not null
      )`);
    await tx.execute(sql`create index invitation_sessions_customer_idx on public.invitation_sessions using btree (customer_id)`);
    await tx.execute(sql`
      create table public.invitations (
        id text primary key not null,
        customer_id text constraint invitations_customer_id_invitation_customers_id_fk
          references public.invitation_customers(id) on delete cascade,
        title text not null,
        status text not null default 'draft',
        plan text not null,
        online_until text not null default '',
        door_key text not null constraint invitations_door_key_unique unique,
        data jsonb not null,
        ordered_at timestamptz,
        published_at timestamptz,
        created_at timestamptz not null,
        updated_at timestamptz not null
      )`);
    await tx.execute(sql`create index invitations_customer_idx on public.invitations using btree (customer_id)`);
    await tx.execute(sql`
      create table public.invitation_photos (
        id text primary key not null,
        invitation_id text not null constraint invitation_photos_invitation_id_invitations_id_fk
          references public.invitations(id) on delete cascade,
        url text not null,
        storage_key text not null,
        storage_provider text not null,
        created_at timestamptz not null
      )`);
    await tx.execute(sql`create index invitation_photos_invitation_idx on public.invitation_photos using btree (invitation_id)`);
    await tx.execute(sql`
      create table public.invitation_guests (
        id text primary key not null,
        invitation_id text not null constraint invitation_guests_invitation_id_invitations_id_fk
          references public.invitations(id) on delete cascade,
        key text not null constraint invitation_guests_key_unique unique,
        name text not null,
        seats integer not null default 1,
        group_name text not null default '',
        phone text not null default '',
        sent_at timestamptz,
        opened_at timestamptz,
        reply text,
        coming integer not null default 0,
        replied_at timestamptz,
        wish text not null default '',
        wish_hidden boolean not null default false,
        arrived_at timestamptz,
        arrived integer not null default 0,
        created_at timestamptz not null
      )`);
    await tx.execute(sql`create index invitation_guests_invitation_idx on public.invitation_guests using btree (invitation_id)`);
    for (const table of ['customers', 'sessions', 'photos', 'guests']) {
      await tx.execute(sql.raw(`alter table public.invitation_${table} enable row level security`));
    }
    await tx.execute(sql`alter table public.invitations enable row level security`);
  });
}

/**
 * The photobooth album and the couples' own songs came later, so a database that already has invitations gets these
 * two tables on first use. Also in line with src/db/schema.ts.
 */
let extra: Promise<void> | null = null;
export function ensureExtraTables() {
  extra ??= makeExtraTables().catch((error) => {
    extra = null;
    throw error;
  });
  return extra;
}

async function makeExtraTables() {
  await ensureInvitationTables();
  await getDb().transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(724503)`);
    const found = await tx.execute<{ name: string | null }>(sql`select to_regclass('public.invitation_songs')::text as name`);
    if (found.rows[0]?.name) return;
    await tx.execute(sql`
      create table public.invitation_album (
        id text primary key not null,
        invitation_id text not null constraint invitation_album_invitation_id_invitations_id_fk
          references public.invitations(id) on delete cascade,
        guest_id text not null constraint invitation_album_guest_id_invitation_guests_id_fk
          references public.invitation_guests(id) on delete cascade,
        url text not null,
        storage_key text not null,
        storage_provider text not null,
        kind text not null,
        hidden boolean not null default false,
        created_at timestamptz not null
      )`);
    await tx.execute(sql`create index invitation_album_invitation_idx on public.invitation_album using btree (invitation_id)`);
    await tx.execute(sql`create index invitation_album_guest_idx on public.invitation_album using btree (guest_id)`);
    await tx.execute(sql`
      create table public.invitation_songs (
        id text primary key not null,
        invitation_id text not null constraint invitation_songs_invitation_id_invitations_id_fk
          references public.invitations(id) on delete cascade,
        url text not null,
        storage_key text not null,
        storage_provider text not null,
        confirmed_by text not null,
        created_at timestamptz not null
      )`);
    await tx.execute(sql`create index invitation_songs_invitation_idx on public.invitation_songs using btree (invitation_id)`);
    await tx.execute(sql`alter table public.invitation_album enable row level security`);
    await tx.execute(sql`alter table public.invitation_songs enable row level security`);
  });
}

/** The unique amounts came later still. Also in line with src/db/schema.ts. */
let codesTable: Promise<void> | null = null;
function ensureCodesTable() {
  codesTable ??= makeCodesTable().catch((error) => {
    codesTable = null;
    throw error;
  });
  return codesTable;
}

async function makeCodesTable() {
  await ensureInvitationTables();
  await getDb().transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(724504)`);
    const found = await tx.execute<{ name: string | null }>(sql`select to_regclass('public.invitation_codes')::text as name`);
    if (found.rows[0]?.name) return;
    await tx.execute(sql`
      create table public.invitation_codes (
        invitation_id text primary key not null constraint invitation_codes_invitation_id_invitations_id_fk
          references public.invitations(id) on delete cascade,
        digits integer not null constraint invitation_codes_digits_unique unique
      )`);
    await tx.execute(sql`alter table public.invitation_codes enable row level security`);
  });
}

// Postgres answers "2027-06-12 08:00:00+00", which Safari cannot read.
const iso = (value: string) => new Date(value).toISOString();
const isoOrNull = (value: string | null) => (value ? iso(value) : null);

const toInvitation = (row: typeof invitations.$inferSelect): Invitation => ({
  ...row,
  data: withNewChoices(row.data),
  status: row.status === 'live' || row.status === 'waiting' ? row.status : 'draft',
  plan: planOf(row.plan).id,
  orderedAt: isoOrNull(row.orderedAt),
  publishedAt: isoOrNull(row.publishedAt),
  createdAt: iso(row.createdAt),
  updatedAt: iso(row.updatedAt)
});

const toGuest = (row: typeof guests.$inferSelect): InvitationGuest => ({
  ...row,
  sentAt: isoOrNull(row.sentAt),
  openedAt: isoOrNull(row.openedAt),
  repliedAt: isoOrNull(row.repliedAt),
  arrivedAt: isoOrNull(row.arrivedAt),
  createdAt: iso(row.createdAt)
});

export const toCustomer = ({ id, name, email, phone, blocked, createdAt }: typeof customers.$inferSelect): InvitationCustomer => ({
  id, name, email, phone, blocked, createdAt: iso(createdAt)
});

/** Before the first invitation the tables do not exist yet; for a visitor that is simply an unknown link. */
async function orNothing<T>(work: Promise<T>, nothing: T): Promise<T> {
  try {
    return await work;
  } catch (error) {
    const cause = (error as { cause?: { code?: string } }).cause ?? (error as { code?: string });
    if (cause?.code === '42P01') return nothing;
    throw error;
  }
}

// --- the couple and the admin ----------------------------------------------------------------------------------------

/** All invitations for the admin, or those of one customer. */
export async function listInvitations(customerId?: string): Promise<InvitationSummary[]> {
  await ensureCodesTable();
  const rows = await getDb()
    .select({
      invitation: invitations,
      customer: customers,
      digits: sql<number>`coalesce(${codes.digits}, 0)::int`,
      guests: sql<number>`count(${guests.id})::int`,
      replied: sql<number>`count(${guests.repliedAt})::int`,
      coming: sql<number>`coalesce(sum(${guests.coming}), 0)::int`
    })
    .from(invitations)
    .leftJoin(customers, eq(customers.id, invitations.customerId))
    .leftJoin(codes, eq(codes.invitationId, invitations.id))
    .leftJoin(guests, eq(guests.invitationId, invitations.id))
    .where(customerId ? eq(invitations.customerId, customerId) : undefined)
    .groupBy(invitations.id, customers.id, codes.invitationId)
    .orderBy(desc(invitations.createdAt));
  return rows.map(({ invitation, customer, ...counts }) => {
    const { data, ...rest } = toInvitation(invitation);
    return { ...rest, date: data.events[0]?.date ?? '', ...counts, customer: customer && toCustomer(customer) };
  });
}

const titleOf = (data: InvitationData) =>
  [data.bride.short, data.groom.short].map((name) => name.trim()).filter(Boolean).join(' & ') || 'Undangan baru';

/** Returns null when the customer already has as many unpaid invitations as an account may have. */
export async function createInvitation(data: InvitationData, customerId: string | null): Promise<Invitation | null> {
  await ensureInvitationTables();
  const now = nowIso();
  return getDb().transaction(async (tx) => {
    if (customerId) {
      // Locks the customer, so two requests at once cannot both pass the count.
      await tx.select({ id: customers.id }).from(customers).where(eq(customers.id, customerId)).for('update');
      const [{ unpaid }] = await tx
        .select({ unpaid: sql<number>`count(*)::int` })
        .from(invitations)
        .where(and(eq(invitations.customerId, customerId), isNull(invitations.publishedAt)));
      if (unpaid >= accountLimits.unpaidInvitations) return null;
    }
    const [row] = await tx
      .insert(invitations)
      .values({ id: crypto.randomUUID(), customerId, title: titleOf(data), plan: defaultPlan, doorKey: newKey(), data, createdAt: now, updatedAt: now })
      .returning();
    return toInvitation(row);
  });
}

export async function getInvitation(id: string): Promise<Invitation | null> {
  await ensureInvitationTables();
  const [row] = await getDb().select().from(invitations).where(eq(invitations.id, id)).limit(1);
  return row ? toInvitation(row) : null;
}

/**
 * The 1 to 999 rupiah on top of the price that tell one order's transfer from another's. An order that waits for its
 * payment gets them once and keeps them. No two orders share them; when all are taken, those of the invitation
 * published longest ago (at least 60 days) are used again. 0 means none: the customer then pays the plain price.
 */
export async function paymentDigits({ id, status }: Pick<Invitation, 'id' | 'status'>): Promise<number> {
  await ensureCodesTable();
  const read = async (db: Pick<ReturnType<typeof getDb>, 'select'>) =>
    (await db.select({ digits: codes.digits }).from(codes).where(eq(codes.invitationId, id)).limit(1))[0]?.digits;
  const known = await read(getDb());
  if (known || status !== 'waiting') return known ?? 0;
  return getDb().transaction(async (tx) => {
    // One at a time, so two orders in the same second cannot pick the same number.
    await tx.execute(sql`select pg_advisory_xact_lock(724505)`);
    const mine = await read(tx);
    if (mine) return mine;
    const free = await tx.execute<{ digits: number }>(sql`
      select n as digits from generate_series(1, 999) n
      where not exists (select 1 from public.invitation_codes c where c.digits = n) order by random() limit 1`);
    const digits = free.rows[0]?.digits ?? (await tx.execute<{ digits: number }>(sql`
      delete from public.invitation_codes where invitation_id = (
        select c.invitation_id from public.invitation_codes c join public.invitations i on i.id = c.invitation_id
        where i.status = 'live' and i.published_at < now() - interval '60 days' order by i.published_at limit 1
      ) returning digits`)).rows[0]?.digits;
    if (!digits) return 0;
    await tx.insert(codes).values({ invitationId: id, digits });
    return digits;
  });
}

export async function listGuests(invitationId: string): Promise<InvitationGuest[]> {
  const rows = await getDb()
    .select()
    .from(guests)
    .where(eq(guests.invitationId, invitationId))
    .orderBy(asc(guests.groupName), asc(guests.name));
  return rows.map(toGuest);
}

export async function listPhotos(invitationId: string) {
  return getDb().select().from(photos).where(eq(photos.invitationId, invitationId));
}

export type InvitationChange = Partial<Pick<Invitation, 'status' | 'plan' | 'onlineUntil'>> & {
  data?: InvitationData;
  newDoorKey?: boolean;
};

/** Returns null when it is gone, or when the new package is too small for the guest list. */
export async function updateInvitation(id: string, change: InvitationChange): Promise<Invitation | null> {
  const { data, newDoorKey, status, ...rest } = change;
  const now = nowIso();
  const write = async (db: Pick<ReturnType<typeof getDb>, 'update'>) => db
    .update(invitations)
    .set({
      ...rest,
      ...(data ? { data, title: titleOf(data) } : {}),
      ...(status ? { status } : {}),
      ...(status === 'waiting' ? { orderedAt: now } : {}),
      ...(status === 'live' ? { publishedAt: sql`coalesce(${invitations.publishedAt}, ${now}::timestamptz)` } : {}),
      ...(newDoorKey ? { doorKey: newKey() } : {}),
      updatedAt: now
    })
    .where(eq(invitations.id, id))
    .returning();
  const [row] = !rest.plan
    ? await write(getDb())
    : await getDb().transaction(async (tx) => {
        // Guests may be added at the same moment, so they wait for this and are counted here.
        const [before] = await tx.select({ publishedAt: invitations.publishedAt }).from(invitations).where(eq(invitations.id, id)).for('update');
        if (!before) return [];
        const [{ count }] = await tx.select({ count: sql<number>`count(*)::int` }).from(guests).where(eq(guests.invitationId, id));
        return count > guestLimit(rest.plan!, before.publishedAt !== null) ? [] : write(tx);
      });
  return row ? toInvitation(row) : null;
}

/** Deletes the invitation with its guests, and every file it has: photos, the guests' album and songs. */
export async function deleteInvitation(id: string) {
  await ensureExtraTables();
  const files = await getDb().transaction(async (tx) => {
    // Uploads lock this row too, so no file can be added between reading the list and deleting.
    const [row] = await tx.select({ id: invitations.id }).from(invitations).where(eq(invitations.id, id)).for('update');
    if (!row) return null;
    const owned: StoredFile[] = [];
    for (const table of [photos, album, songs]) {
      owned.push(...(await tx.select({ storageKey: table.storageKey, storageProvider: table.storageProvider }).from(table).where(eq(table.invitationId, id))));
    }
    await tx.delete(invitations).where(eq(invitations.id, id));
    return owned;
  });
  if (files) {
    await forgetAlerts('invitation', id);
    await removeFiles(files);
  }
  return files !== null;
}

export async function deleteInvitationsOf(customerId: string) {
  const rows = await getDb().select({ id: invitations.id }).from(invitations).where(eq(invitations.customerId, customerId));
  for (const { id } of rows) await deleteInvitation(id);
}

type StoredFile = { storageKey: string; storageProvider: string };

export async function removeFiles(files: StoredFile[]) {
  // A file that stays behind is a small waste, not a reason to fail.
  await Promise.allSettled(files.map((file) => deleteUploadedMedia(file.storageKey, file.storageProvider)));
}

export async function storeFile(file: File, extension: string, song = false) {
  // The name of the file says nothing: guests see this address.
  const stored = await saveUploadedMedia(file, { storageKey: `media/invitations/${newPhotoName()}.${extension}`, shownBySite: true, song });
  // Files this website shows itself get an address without the domain, which also works while testing.
  const site = env.siteUrl.replace(/\/+$/, '');
  return { ...stored, url: stored.url.startsWith(`${site}/`) ? stored.url.slice(site.length) : stored.url };
}

const uploadsFor = (plan: string) => planOf(plan).photos + accountLimits.sparePhotos;

/** Returns null when this invitation has too many photos. */
export async function addPhoto(invitation: Invitation, file: File): Promise<string | null> {
  const owned = await listPhotos(invitation.id);
  if (owned.length >= uploadsFor(invitation.plan)) {
    await cleanPhotos(invitation.id, picturesOf(invitation.data), 120_000);
    if ((await listPhotos(invitation.id)).length >= uploadsFor(invitation.plan)) return null;
  }
  const extension = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }[file.type] ?? 'jpg';
  const stored = await storeFile(file, extension);
  const { url } = stored;
  // Counted again one at a time: many photos sent at the same moment all saw room above.
  const added = await getDb().transaction(async (tx) => {
    const [row] = await tx.select({ plan: invitations.plan }).from(invitations).where(eq(invitations.id, invitation.id)).for('update');
    if (!row) return false;
    const [{ count }] = await tx.select({ count: sql<number>`count(*)::int` }).from(photos).where(eq(photos.invitationId, invitation.id));
    if (count >= uploadsFor(row.plan)) return false;
    await tx.insert(photos).values({
      id: crypto.randomUUID(), invitationId: invitation.id, url,
      storageKey: stored.storageKey, storageProvider: stored.storageProvider, createdAt: nowIso()
    });
    return true;
  });
  if (!added) await removeFiles([stored]);
  return added ? url : null;
}

/** Deletes photos the invitation no longer uses. New ones are left alone: they may not be saved in the texts yet. */
export async function cleanPhotos(invitationId: string, used: string[], olderThanMs = 15 * 60_000) {
  const old = (await listPhotos(invitationId)).filter(
    (photo) => !used.includes(photo.url) && Date.now() - new Date(photo.createdAt).getTime() >= olderThanMs
  );
  if (!old.length) return;
  await getDb().delete(photos).where(inArray(photos.id, old.map((photo) => photo.id)));
  await removeFiles(old);
}

/** A package without a limit gets one until it is paid for. */
export const guestLimit = (plan: string, published: boolean) =>
  planOf(plan).guests ?? (published ? Infinity : accountLimits.guestsBeforePaying);

/** Returns null when the list would become longer than the plan allows. */
export async function addGuests(invitationId: string, list: GuestInput[]): Promise<InvitationGuest[] | null> {
  const now = nowIso();
  return getDb().transaction(async (tx) => {
    const [row] = await tx.select({ plan: invitations.plan, publishedAt: invitations.publishedAt }).from(invitations).where(eq(invitations.id, invitationId)).for('update');
    if (!row) return null;
    const [{ count }] = await tx.select({ count: sql<number>`count(*)::int` }).from(guests).where(eq(guests.invitationId, invitationId));
    if (count + list.length > guestLimit(row.plan, row.publishedAt !== null)) return null;
    const rows = await tx
      .insert(guests)
      .values(list.map((guest) => ({ id: crypto.randomUUID(), invitationId, key: newKey(), createdAt: now, ...guest })))
      .returning();
    return rows.map(toGuest);
  });
}

export type GuestChange = { guest?: GuestInput; wishHidden?: boolean; sent?: boolean; newKey?: boolean };

export async function updateGuest(invitationId: string, id: string, change: GuestChange) {
  const [row] = await getDb()
    .update(guests)
    .set({
      ...(change.guest ? { ...change.guest, coming: sql`least(${guests.coming}, ${change.guest.seats}::int)` } : {}),
      ...(change.wishHidden === undefined ? {} : { wishHidden: change.wishHidden }),
      ...(change.sent === undefined ? {} : { sentAt: change.sent ? nowIso() : null }),
      // The old link stops working at once.
      ...(change.newKey ? { key: newKey(), openedAt: null, sentAt: null } : {})
    })
    .where(and(eq(guests.id, id), eq(guests.invitationId, invitationId)))
    .returning();
  return row ? toGuest(row) : null;
}

export async function deleteGuest(invitationId: string, id: string) {
  await ensureExtraTables();
  const files = await getDb().transaction(async (tx) => {
    // The same lock as an upload to the album, so none of the guest's photos is missed.
    await tx.select({ id: invitations.id }).from(invitations).where(eq(invitations.id, invitationId)).for('update');
    const owned = await tx
      .select({ storageKey: album.storageKey, storageProvider: album.storageProvider })
      .from(album)
      .where(and(eq(album.guestId, id), eq(album.invitationId, invitationId)));
    const rows = await tx
      .delete(guests)
      .where(and(eq(guests.id, id), eq(guests.invitationId, invitationId)))
      .returning({ id: guests.id });
    return rows.length ? owned : null;
  });
  if (files) await removeFiles(files);
  return files !== null;
}

// --- guests --------------------------------------------------------------------------------------------------------

/** Today where the wedding is, as 2027-06-12. */
export function todayAt(data: InvitationData, now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: timeZones[data.events[0]?.zone ?? 'WIB'] }).format(now);
}

/** The last day an invitation is online: set by the admin, or counted from the last event. '' means no end. */
export function lastDayOnline(invitation: Pick<Invitation, 'plan' | 'onlineUntil' | 'data'>): string {
  if (invitation.onlineUntil) return invitation.onlineUntil;
  const { months } = planOf(invitation.plan);
  const last = invitation.data.events.map((event) => event.date).filter(Boolean).sort().at(-1);
  if (months === null || !last) return '';
  const [year, month, day] = last.split('-').map(Number);
  // 31 January plus one month is the last day of February, not the start of March.
  const end = new Date(Date.UTC(year, month - 1 + months + 1, 0));
  if (day < end.getUTCDate()) end.setUTCDate(day);
  return end.toISOString().slice(0, 10);
}

export function isOnline(invitation: Invitation, now = new Date()) {
  const last = lastDayOnline(invitation);
  return invitation.status === 'live' && (!last || todayAt(invitation.data, now) <= last);
}

export const takesReplies = (data: InvitationData, now = new Date()) =>
  !data.replyUntil || todayAt(data, now) <= data.replyUntil;

export type Wish = { name: string; text: string };

/** The guest behind a link, or null when the key is not exactly one we gave out. */
export async function findGuest(key: string): Promise<{ invitation: Invitation; guest: InvitationGuest } | null> {
  if (!invitationsAvailable() || !isKey(key)) return null;
  const rows = await orNothing(
    getDb()
      .select({ invitation: invitations, guest: guests })
      .from(guests)
      .innerJoin(invitations, eq(guests.invitationId, invitations.id))
      .where(eq(guests.key, key))
      .limit(1),
    []
  );
  return rows[0] ? { invitation: toInvitation(rows[0].invitation), guest: toGuest(rows[0].guest) } : null;
}

export async function listWishes(invitationId: string): Promise<Wish[]> {
  return getDb()
    .select({ name: guests.name, text: guests.wish })
    .from(guests)
    .where(and(eq(guests.invitationId, invitationId), eq(guests.wishHidden, false), ne(guests.wish, '')))
    .orderBy(desc(guests.repliedAt))
    .limit(100);
}

export async function markOpened(guestId: string) {
  await getDb().update(guests).set({ openedAt: nowIso() }).where(and(eq(guests.id, guestId), isNull(guests.openedAt)));
}

/** One answer per link: a second one replaces the first, until the guest has arrived. Never more people than seats. */
export async function saveReply(guestId: string, reply: ReplyInput): Promise<InvitationGuest | null> {
  const [row] = await getDb()
    .update(guests)
    .set({ reply: reply.yes ? 'yes' : 'no', coming: reply.coming, wish: reply.wish, repliedAt: nowIso() })
    .where(and(eq(guests.id, guestId), isNull(guests.arrivedAt), gte(guests.seats, reply.coming)))
    .returning();
  return row ? toGuest(row) : null;
}

// --- at the door ---------------------------------------------------------------------------------------------------

/** What the people at the door see: no links and no phone numbers. */
export type DoorGuest = Pick<InvitationGuest, 'id' | 'name' | 'seats' | 'groupName' | 'reply' | 'coming' | 'arrivedAt' | 'arrived'>;

const toDoorGuest = ({ id, name, seats, groupName, reply, coming, arrivedAt, arrived }: InvitationGuest): DoorGuest => ({
  id, name, seats, groupName, reply, coming, arrivedAt, arrived
});

export async function findDoor(doorKey: string): Promise<Invitation | null> {
  if (!invitationsAvailable() || !isKey(doorKey)) return null;
  const rows = await orNothing(getDb().select().from(invitations).where(eq(invitations.doorKey, doorKey)).limit(1), []);
  // The guest book is part of the larger plans.
  return rows[0] && planOf(rows[0].plan).door ? toInvitation(rows[0]) : null;
}

export async function listDoorGuests(invitationId: string): Promise<DoorGuest[]> {
  const rows = await getDb().select().from(guests).where(eq(guests.invitationId, invitationId)).orderBy(asc(guests.name));
  return rows.map((row) => toDoorGuest(toGuest(row)));
}

export async function findDoorGuest(invitationId: string, key: string): Promise<DoorGuest | null> {
  if (!isKey(key)) return null;
  const [row] = await getDb()
    .select()
    .from(guests)
    .where(and(eq(guests.key, key), eq(guests.invitationId, invitationId)))
    .limit(1);
  return row ? toDoorGuest(toGuest(row)) : null;
}

/**
 * Lets a guest in, once. Two phones at two doors can scan the same code in the same second: the database lets only the
 * first one through, and the other gets `entered: false` with the time of the first.
 */
export async function enterGuest(invitationId: string, id: string, count: number) {
  const mine = and(eq(guests.id, id), eq(guests.invitationId, invitationId));
  const [row] = await getDb()
    .update(guests)
    .set({ arrivedAt: nowIso(), arrived: count })
    .where(and(mine, isNull(guests.arrivedAt), gte(guests.seats, count)))
    .returning();
  if (row) return { entered: true, guest: toDoorGuest(toGuest(row)) };
  const [other] = await getDb().select().from(guests).where(mine).limit(1);
  return other ? { entered: false, guest: toDoorGuest(toGuest(other)) } : null;
}

export async function undoEntry(invitationId: string, id: string) {
  const [row] = await getDb()
    .update(guests)
    .set({ arrivedAt: null, arrived: 0 })
    .where(and(eq(guests.id, id), eq(guests.invitationId, invitationId), isNotNull(guests.arrivedAt)))
    .returning();
  return row ? toDoorGuest(toGuest(row)) : null;
}
