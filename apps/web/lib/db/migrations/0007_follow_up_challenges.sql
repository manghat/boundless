CREATE TABLE "broadly"."follow_ups" (
	"id" text PRIMARY KEY NOT NULL,
	"learner_id" text NOT NULL,
	"outcome_id" text NOT NULL,
	"node_id" text NOT NULL,
	"round" integer NOT NULL,
	"due_at" timestamp with time zone NOT NULL,
	"challenge" jsonb,
	"status" text DEFAULT 'scheduled' NOT NULL,
	"evidence_id" text,
	"completed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "broadly"."follow_ups" ADD CONSTRAINT "follow_ups_learner_id_user_id_fk" FOREIGN KEY ("learner_id") REFERENCES "broadly"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "broadly"."follow_ups" ADD CONSTRAINT "follow_ups_outcome_id_outcomes_id_fk" FOREIGN KEY ("outcome_id") REFERENCES "broadly"."outcomes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "broadly"."follow_ups" ADD CONSTRAINT "follow_ups_evidence_id_evidence_id_fk" FOREIGN KEY ("evidence_id") REFERENCES "broadly"."evidence"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "follow_ups_node_round" ON "broadly"."follow_ups" USING btree ("outcome_id","node_id","round");--> statement-breakpoint
CREATE INDEX "follow_ups_due" ON "broadly"."follow_ups" USING btree ("learner_id","status","due_at");