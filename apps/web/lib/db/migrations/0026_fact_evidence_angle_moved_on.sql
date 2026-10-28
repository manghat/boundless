ALTER TABLE "broadly"."fact_evidence" ADD COLUMN "angle" text;--> statement-breakpoint
ALTER TABLE "broadly"."fact_evidence" ADD COLUMN "moved_on" boolean DEFAULT false NOT NULL;