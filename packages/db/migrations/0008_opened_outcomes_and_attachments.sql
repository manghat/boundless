CREATE TABLE "opened_learning_outcomes" (
	"workspace_id" text NOT NULL,
	"opened_outcome_id" text NOT NULL,
	"learner_id" text NOT NULL,
	"selected_outcome_id" text NOT NULL,
	"label" text NOT NULL,
	"bloom_level" text NOT NULL,
	"rationale" text NOT NULL,
	"refined_label" text,
	"opened_at" timestamp with time zone NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "opened_learning_outcomes_pk" PRIMARY KEY("workspace_id","opened_outcome_id")
);
--> statement-breakpoint
CREATE TABLE "resource_attachments" (
	"workspace_id" text NOT NULL,
	"opened_outcome_id" text NOT NULL,
	"resource_id" text NOT NULL,
	"learner_id" text NOT NULL,
	"state" text NOT NULL,
	"failure_message" text,
	"attached_at" timestamp with time zone NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "resource_attachments_pk" PRIMARY KEY("workspace_id","opened_outcome_id","resource_id")
);
--> statement-breakpoint
CREATE UNIQUE INDEX "opened_learning_outcomes_learner_selected_uq" ON "opened_learning_outcomes" USING btree ("workspace_id","learner_id","selected_outcome_id");--> statement-breakpoint
CREATE INDEX "opened_learning_outcomes_workspace_updated_at_idx" ON "opened_learning_outcomes" USING btree ("workspace_id","updated_at");--> statement-breakpoint
CREATE INDEX "resource_attachments_workspace_updated_at_idx" ON "resource_attachments" USING btree ("workspace_id","updated_at");--> statement-breakpoint
CREATE INDEX "resource_attachments_outcome_idx" ON "resource_attachments" USING btree ("workspace_id","opened_outcome_id");