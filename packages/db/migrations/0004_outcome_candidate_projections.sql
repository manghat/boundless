CREATE TABLE "outcome_candidate_projections" (
	"resource_id" text NOT NULL,
	"workspace_id" text NOT NULL,
	"learner_id" text NOT NULL,
	"projection_version" integer NOT NULL,
	"status" text NOT NULL,
	"candidates" jsonb,
	"failure_message" text,
	"generated_at" timestamp with time zone,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "outcome_candidate_projections_pk" PRIMARY KEY("workspace_id","resource_id")
);
--> statement-breakpoint
CREATE INDEX "outcome_candidate_projections_workspace_updated_at_idx" ON "outcome_candidate_projections" USING btree ("workspace_id","updated_at");