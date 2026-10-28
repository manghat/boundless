ALTER TABLE "broadly"."fact_evidence" ADD COLUMN "diagnostic" boolean DEFAULT false NOT NULL;--> statement-breakpoint
-- Edge Finding is the only Untangle writer of tell-apart evidence: mark what it already wrote.
UPDATE "broadly"."fact_evidence" SET "diagnostic" = true WHERE "mode" = 'discrimination' AND "session_id" IN (SELECT "id" FROM "broadly"."untangles");
