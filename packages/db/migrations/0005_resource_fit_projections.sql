CREATE TABLE "resource_fit_projections" (
	"workspace_id" text NOT NULL,
	"resource_id" text NOT NULL,
	"outcome_id" text NOT NULL,
	"learner_id" text NOT NULL,
	"projection_version" integer NOT NULL,
	"status" text NOT NULL,
	"outcome_label" text NOT NULL,
	"outcome_bloom_level" text NOT NULL,
	"outcome_rationale" text NOT NULL,
	"calibration_snapshot" jsonb NOT NULL,
	"fit_output" jsonb,
	"failure_message" text,
	"computed_at" timestamp with time zone,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "resource_fit_projections_pk" PRIMARY KEY("workspace_id","resource_id","outcome_id")
);
--> statement-breakpoint
CREATE INDEX "resource_fit_projections_workspace_updated_at_idx" ON "resource_fit_projections" USING btree ("workspace_id","updated_at");