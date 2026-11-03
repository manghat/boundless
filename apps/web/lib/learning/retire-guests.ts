/**
 * Retiring guest mode (#168): every guest account goes, and its data goes with
 * it (every learner table cascades from `user`). A watched video is cached on
 * the learner's own `resources` row, so before that, one copy of each video
 * that only guests had watched moves to the video library, a user nobody can
 * sign in as (no account, no session). `findReusableUnderstanding` reads any
 * learner's row, so the next learner to open that video reuses it instead of
 * paying for a fresh watch.
 *
 * Run by the owner through `scripts/rollout.ts guests` and
 * `scripts/rollout.ts retire-guests --confirm`. It's safe to run again.
 */
import { sql } from "drizzle-orm";
import type { MapDb } from "./learner-map-store";

export const VIDEO_LIBRARY_ID = "usr_video_library";

/**
 * Which guests: all of them, or only `only` (so a test touches nothing but its
 * own rows on a shared dev database).
 */
type Scope = { only?: string[] };
const guest = (alias: string, { only }: Scope) =>
  only ? sql`${sql.raw(alias)}.is_anonymous and ${sql.raw(alias)}.id in ${only.length ? only : [""]}` : sql`${sql.raw(alias)}.is_anonymous`;

/** Guest-held, watched videos that no other learner (the library included) holds watched: one row each, the newest. */
const videosToKeep = (scope: Scope) => sql`
  select distinct on (r.provider, r.external_id) r.id
  from broadly.resources r
  join broadly."user" u on u.id = r.learner_id and ${guest("u", scope)}
  where r.status = 'ready' and r.understanding is not null
    and not exists (
      select 1 from broadly.resources o
      join broadly."user" ou on ou.id = o.learner_id and not coalesce(ou.is_anonymous, false)
      where o.provider = r.provider and o.external_id = r.external_id and o.status = 'ready' and o.understanding is not null)
  order by r.provider, r.external_id, r.updated_at desc`;

export type GuestCensus = { guests: number; sessions: number; resources: number; videosToKeep: number };

/** Read-only: what `retireGuests` would delete and keep. */
export async function guestCensus(db: MapDb, scope: Scope = {}): Promise<GuestCensus> {
  const [row] = (await db.execute(sql`select
    (select count(*)::int from broadly."user" u where ${guest("u", scope)}) as guests,
    (select count(*)::int from broadly.session s join broadly."user" u on u.id = s.user_id and ${guest("u", scope)}) as sessions,
    (select count(*)::int from broadly.resources r join broadly."user" u on u.id = r.learner_id and ${guest("u", scope)}) as resources,
    (select count(*)::int from (${videosToKeep(scope)}) k) as keep`)) as unknown as { guests: number; sessions: number; resources: number; keep: number }[];
  return { guests: row!.guests, sessions: row!.sessions, resources: row!.resources, videosToKeep: row!.keep };
}

/** Keeps guest-only watched videos in the library, then deletes every guest. One transaction. */
export async function retireGuests(db: MapDb, scope: Scope = {}): Promise<{ deletedGuests: number; keptVideos: number }> {
  return db.transaction(async (tx) => {
    await tx.execute(sql`insert into broadly."user" (id, name, email, email_verified, is_anonymous)
      values (${VIDEO_LIBRARY_ID}, 'Broadly video library', 'video-library@broadly.invalid', false, false)
      on conflict (id) do nothing`);
    const kept = (await tx.execute(sql`update broadly.resources set learner_id = ${VIDEO_LIBRARY_ID}
      where id in (${videosToKeep(scope)}) returning id`)) as unknown as unknown[];
    const deleted = (await tx.execute(sql`delete from broadly."user" u where ${guest("u", scope)} returning id`)) as unknown as unknown[];
    return { deletedGuests: deleted.length, keptVideos: kept.length };
  });
}
