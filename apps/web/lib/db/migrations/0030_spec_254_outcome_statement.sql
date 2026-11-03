CREATE TABLE "broadly"."outcome_statements" (
	"id" text PRIMARY KEY NOT NULL,
	"outcome_id" text NOT NULL,
	"version" integer NOT NULL,
	"capability" text NOT NULL,
	"shown_by" text NOT NULL,
	"kind" text NOT NULL,
	"kind_source" text NOT NULL,
	"entry" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "broadly"."attachments" ADD COLUMN "plan_statement_id" text;--> statement-breakpoint
ALTER TABLE "broadly"."outcomes" ADD COLUMN "statement_id" text;--> statement-breakpoint
ALTER TABLE "broadly"."outcomes" ADD COLUMN "purpose" jsonb;--> statement-breakpoint
ALTER TABLE "broadly"."outcomes" ADD COLUMN "branched_from" text;--> statement-breakpoint
ALTER TABLE "broadly"."outcome_statements" ADD CONSTRAINT "outcome_statements_outcome_id_outcomes_id_fk" FOREIGN KEY ("outcome_id") REFERENCES "broadly"."outcomes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "outcome_statements_outcome_version" ON "broadly"."outcome_statements" USING btree ("outcome_id","version");--> statement-breakpoint
ALTER TABLE "broadly"."attachments" ADD CONSTRAINT "attachments_plan_statement_id_outcome_statements_id_fk" FOREIGN KEY ("plan_statement_id") REFERENCES "broadly"."outcome_statements"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "broadly"."outcomes" ADD CONSTRAINT "outcomes_statement_id_outcome_statements_id_fk" FOREIGN KEY ("statement_id") REFERENCES "broadly"."outcome_statements"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "broadly"."outcomes" ADD CONSTRAINT "outcomes_branched_from_outcomes_id_fk" FOREIGN KEY ("branched_from") REFERENCES "broadly"."outcomes"("id") ON DELETE set null ON UPDATE no action;