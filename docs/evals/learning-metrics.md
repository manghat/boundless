# Is it working? Two learning numbers

The eval harness (`docs/evals/README.md`) measures how the tutor behaves with simulated learners. It cannot say whether a real person remembers anything. These two numbers can. They are computed from evidence Broadly already stores, with no model in the loop, and are shown to owners at `/dev/learning`.

Code: `apps/web/lib/learning/retention.ts` (pure, tested in `retention.test.ts`) and `retention-store.ts` (the query).

## Held at three days

Of the Facts that landed in an Untangle (a check called "that's it", not an Edge Finding answer), take each one's **first practice answer after it landed**. Held is the share of those that came to mind unprompted.

- Since 2026-11-13, every Fact that lands in an Untangle is first due for practice three days later (`storeUntangleShakyDue` in `due-store.ts`). Before that, landed Facts got no due date until their concept was Demonstrated, so most never came back at all.
- Landed Facts that are due but have never been practised are reported beside the share and **not** counted as forgotten. Facts not yet due are reported too.
- Under 20 in the denominator, the page shows counts and "too few to read", never a percentage.

## Came back

Of the learners whose first closed Untangle was at least three days ago, the share who answered any practice question after closing it. This is the number most self-paced learning loses on.

## What would count as a result

- **Held** is only meaningful beside a comparison. The next step is a standing plain-explanation arm: a random tenth of sessions get the same route and teaching text with no Hunch and no checks, disclosed to the learner, measured by the same first practice. If Untangle does not beat reading on Held at three days, that is the most important thing to know.
- Learning research would treat a difference smaller than about 10 points on a few hundred Facts as noise. Expect to need hundreds of Facts per arm.

## Limits

- Learners who come back are self-selected. Held says what returners kept, not what everyone kept. Read it beside Came back.
- Practice questions are new situations for the same Fact, written by a model, and judged by a model. A judging error moves Held directly.
- Owners are left out by default.

This replaces issues #32 (product analytics) and #269 (fit metrics) as the first measurement.
