/**
 * A guest who signs in with Google keeps everything they built: their rows
 * move to the account. Where the account already holds the same thing (a
 * concept or Fact with the same key, a Progress State, a ledger entry), the
 * account's copy wins and the guest's references follow it; the guest's
 * duplicates go when the guest is deleted.
 */
import { and, eq, notExists, notInArray, sql } from "drizzle-orm";
import { aiUsage, conceptLedger, followUps, learningEvents, mapViewPreferences, outcomes, practiceSessions, resources, untangles } from "@/lib/db/schema";
import type { MapDb } from "./learner-map-store";

export async function reparentGuest(db: MapDb, from: string, to: string) {
  await db.transaction(async (tx) => {
    await tx.update(resources).set({ learnerId: to }).where(eq(resources.learnerId, from));
    await tx.update(outcomes).set({ learnerId: to }).where(eq(outcomes.learnerId, from));
    await tx.update(learningEvents).set({ learnerId: to }).where(eq(learningEvents.learnerId, from));
    await tx.update(followUps).set({ learnerId: to }).where(eq(followUps.learnerId, from));
    // What the guest spent counts against the account's allowance: signing in doesn't reset it.
    await tx.update(aiUsage).set({ learnerId: to }).where(eq(aiUsage.learnerId, from));
    // An Untangle's state names concepts by key, so it moves as it is.
    await tx.update(untangles).set({ learnerId: to }).where(eq(untangles.learnerId, from));
    // Guests can't practise (no guest mode for practice), but a session moves like an Untangle if one exists.
    await tx.update(practiceSessions).set({ learnerId: to }).where(eq(practiceSessions.learnerId, from));
    // Concepts the account already holds keep their entry; the guest's copy goes with the guest.
    await tx
      .update(conceptLedger)
      .set({ learnerId: to })
      .where(
        and(
          eq(conceptLedger.learnerId, from),
          notInArray(conceptLedger.conceptId, tx.select({ id: conceptLedger.conceptId }).from(conceptLedger).where(eq(conceptLedger.learnerId, to))),
        ),
      );
    await reparentLearnerMap(tx, from, to);
    // The guest's whole-map view comes along unless the account already chose its own.
    await tx
      .update(mapViewPreferences)
      .set({ learnerId: to })
      .where(and(eq(mapViewPreferences.learnerId, from), notExists(tx.select({ id: mapViewPreferences.learnerId }).from(mapViewPreferences).where(eq(mapViewPreferences.learnerId, to)))));
  });
}

/** The guest's Learning Map joins the account's, matched by arrival key. */
async function reparentLearnerMap(tx: MapDb, from: string, to: string) {
  // Guest concept → the account's concept with the same key; likewise for Facts.
  const concepts = sql`(select g.id as gid, a.id as aid from broadly.learner_concepts g
    join broadly.learner_concepts a on a.learner_id = ${to} and a.key = g.key where g.learner_id = ${from})`;
  const facts = sql`(select g.id as gid, a.id as aid from broadly.learner_facts g
    join broadly.learner_facts a on a.learner_id = ${to} and a.key = g.key where g.learner_id = ${from})`;
  const concept = (col: string) => sql.raw(`coalesce((select m.aid from cm m where m.gid = ${col}), ${col})`);
  const fact = (col: string) => sql.raw(`coalesce((select m.aid from fm m where m.gid = ${col}), ${col})`);
  /** An id in a row whose `kind` says whether it names a concept or a Fact. */
  const either = (row: string, col: string) => sql`case ${sql.raw(`${row}.kind`)} when 'fact' then ${fact(`${row}.${col}`)} else ${concept(`${row}.${col}`)} end`;
  const run = (q: ReturnType<typeof sql>) => tx.execute(sql`with cm as ${concepts}, fm as ${facts} ${q}`);

  // Links from the guest's outcomes (already the account's) follow the concept.
  await run(sql`update broadly.outcome_concepts oc set concept_id = m.aid from cm m where oc.concept_id = m.gid
    and not exists (select 1 from broadly.outcome_concepts x where x.outcome_id = oc.outcome_id and x.concept_id = m.aid)`);
  await run(sql`update broadly.learner_facts f set concept_id = m.aid from cm m where f.concept_id = m.gid`);

  await run(sql`update broadly.concept_edges e set learner_id = ${to},
      from_concept_id = ${concept("e.from_concept_id")}, to_concept_id = ${concept("e.to_concept_id")}
    where e.learner_id = ${from} and not exists (select 1 from broadly.concept_edges x where x.learner_id = ${to}
      and x.from_concept_id = ${concept("e.from_concept_id")} and x.to_concept_id = ${concept("e.to_concept_id")} and x.type = e.type)`);
  await run(sql`update broadly.watched_marks w set learner_id = ${to}, concept_id = ${concept("w.concept_id")}
    where w.learner_id = ${from} and not exists (select 1 from broadly.watched_marks x where x.learner_id = ${to}
      and x.concept_id = ${concept("w.concept_id")} and x.resource_id = w.resource_id and x.segment_index = w.segment_index)`);
  // The account's own Progress State for a concept it already held wins.
  await run(sql`update broadly.progress_states p set learner_id = ${to}, concept_id = ${concept("p.concept_id")}
    where p.learner_id = ${from} and not exists (select 1 from broadly.progress_states x where x.learner_id = ${to} and x.concept_id = ${concept("p.concept_id")})`);

  await run(sql`update broadly.fact_due_dates d set learner_id = ${to}, fact_id = ${fact("d.fact_id")}
    where d.learner_id = ${from} and not exists (select 1 from broadly.fact_due_dates x where x.learner_id = ${to} and x.fact_id = ${fact("d.fact_id")})`);
  await run(sql`update broadly.fact_evidence v set learner_id = ${to}, fact_id = ${fact("v.fact_id")} where v.learner_id = ${from}`);
  await run(sql`update broadly.fact_chains c set learner_id = ${to}, conclusion_fact_id = ${fact("c.conclusion_fact_id")},
      premise_fact_ids = coalesce((select jsonb_agg(coalesce((select m.aid from fm m where m.gid = p.id), p.id) order by p.n)
        from jsonb_array_elements_text(c.premise_fact_ids) with ordinality as p(id, n)), '[]'::jsonb)
    where c.learner_id = ${from}`);
  await run(sql`update broadly.map_aliases a set learner_id = ${to}, alias_id = ${either("a", "alias_id")}, canonical_id = ${either("a", "canonical_id")}
    where a.learner_id = ${from} and not exists (select 1 from broadly.map_aliases x where x.learner_id = ${to} and x.kind = a.kind
      and x.alias_id = ${either("a", "alias_id")})`);
  // A pair the account already gave a verdict on keeps the account's; the guest's copy goes with the guest.
  await run(sql`update broadly.map_identity_verdicts v set learner_id = ${to}, a_id = ${either("v", "a_id")}, b_id = ${either("v", "b_id")}
    where v.learner_id = ${from} and not exists (select 1 from broadly.map_identity_verdicts x where x.learner_id = ${to} and x.kind = v.kind
      and x.a_id = ${either("v", "a_id")} and x.b_id = ${either("v", "b_id")})`);

  // Last, the guest's own concepts and Facts; duplicates stay behind and go with the guest.
  await run(sql`update broadly.learner_facts f set learner_id = ${to} where f.learner_id = ${from} and f.id not in (select gid from fm)`);
  await run(sql`update broadly.learner_concepts c set learner_id = ${to} where c.learner_id = ${from} and c.id not in (select gid from cm)`);
}
