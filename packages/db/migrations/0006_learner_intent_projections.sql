CREATE TABLE "learner_intent_projections" (
	"workspace_id" text NOT NULL,
	"resource_id" text NOT NULL,
	"learner_id" text NOT NULL,
	"selected_outcome_id" text,
	"selected_outcome_label" text,
	"selected_outcome_bloom_level" text,
	"selected_outcome_rationale" text,
	"refined_primary_label" text,
	"outcome_selected_at" timestamp with time zone,
	"calibration_familiarity" text,
	"calibration_intended_use" text,
	"calibration_preferred_path" text,
	"calibration_prior_application" text,
	"calibration_completed_at" timestamp with time zone,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "learner_intent_projections_pk" PRIMARY KEY("workspace_id","resource_id","learner_id")
);
--> statement-breakpoint
CREATE INDEX "learner_intent_projections_workspace_updated_at_idx" ON "learner_intent_projections" USING btree ("workspace_id","updated_at");