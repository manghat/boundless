CREATE TABLE "broadly"."concept_ledger" (
	"id" text PRIMARY KEY NOT NULL,
	"learner_id" text NOT NULL,
	"concept_id" text NOT NULL,
	"label" text NOT NULL,
	"state" text NOT NULL,
	"evidence_ids" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"outcome_id" text NOT NULL,
	"reached_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "broadly"."concept_ledger" ADD CONSTRAINT "concept_ledger_learner_id_user_id_fk" FOREIGN KEY ("learner_id") REFERENCES "broadly"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "broadly"."concept_ledger" ADD CONSTRAINT "concept_ledger_outcome_id_outcomes_id_fk" FOREIGN KEY ("outcome_id") REFERENCES "broadly"."outcomes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "concept_ledger_learner_concept" ON "broadly"."concept_ledger" USING btree ("learner_id","concept_id");