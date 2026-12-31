import { sql } from 'drizzle-orm';

import { getDb } from '@/db/client';

/**
 * The live site has no step that updates its database, so the tables are made on first use.
 * Keep this in line with src/db/schema.ts.
 */
let ready: Promise<void> | null = null;
export function ensureAlertTables() {
  ready ??= makeTables().catch((error) => {
    ready = null;
    throw error;
  });
  return ready;
}

async function makeTables() {
  await getDb().transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(724520)`);
    const missing = async (table: string) => {
      const found = await tx.execute<{ name: string | null }>(sql`select to_regclass(${`public.${table}`})::text as name`);
      return !found.rows[0]?.name;
    };
    if (await missing('notifications')) {
      await tx.execute(sql`
        create table public.notifications (
          id text primary key not null,
          user_id text not null,
          type text not null,
          title text not null,
          message text not null,
          entity_type text,
          entity_id text,
          read boolean not null default false,
          created_at timestamptz not null
        )`);
      await tx.execute(sql`create index notifications_user_id_idx on public.notifications using btree (user_id)`);
      await tx.execute(sql`create index notifications_read_idx on public.notifications using btree (read)`);
      await tx.execute(sql`create index notifications_created_at_idx on public.notifications using btree (created_at)`);
      await tx.execute(sql`alter table public.notifications enable row level security`);
    }
    if (await missing('push_keys')) {
      await tx.execute(sql`
        create table public.push_keys (
          id text primary key not null,
          public_key text not null,
          private_key text not null,
          created_at timestamptz not null
        )`);
      await tx.execute(sql`alter table public.push_keys enable row level security`);
    }
    if (await missing('push_devices')) {
      await tx.execute(sql`
        create table public.push_devices (
          id text primary key not null,
          user_id text not null constraint push_devices_user_id_admin_users_id_fk
            references public.admin_users(id) on delete cascade,
          endpoint text not null,
          p256dh text not null,
          auth text not null,
          created_at timestamptz not null
        )`);
      await tx.execute(sql`create index push_devices_user_idx on public.push_devices using btree (user_id)`);
      await tx.execute(sql`alter table public.push_devices enable row level security`);
    }
  });
}
