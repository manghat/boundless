ALTER TABLE "broadly"."learner_concepts" ADD COLUMN "embedding" real[];--> statement-breakpoint
ALTER TABLE "broadly"."learner_concepts" ADD COLUMN "embedding_model" text;--> statement-breakpoint
ALTER TABLE "broadly"."learner_concepts" ADD COLUMN "identity_checked_at" timestamp with time zone;