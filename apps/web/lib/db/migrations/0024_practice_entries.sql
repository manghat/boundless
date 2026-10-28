ALTER TABLE "broadly"."practice_sessions" ALTER COLUMN "outcome_id" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "broadly"."fact_evidence" ADD COLUMN "cold_start" boolean DEFAULT false NOT NULL;