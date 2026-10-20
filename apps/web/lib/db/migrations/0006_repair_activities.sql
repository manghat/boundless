CREATE TABLE "broadly"."repairs" (
	"id" text PRIMARY KEY NOT NULL,
	"outcome_id" text NOT NULL,
	"evidence_id" text,
	"node_id" text,
	"belief" text NOT NULL,
	"activity" text NOT NULL,
	"status" text DEFAULT 'open' NOT NULL,
	"cleared_by" text,
	"cleared_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "broadly"."repairs" ADD CONSTRAINT "repairs_outcome_id_outcomes_id_fk" FOREIGN KEY ("outcome_id") REFERENCES "broadly"."outcomes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "broadly"."repairs" ADD CONSTRAINT "repairs_evidence_id_evidence_id_fk" FOREIGN KEY ("evidence_id") REFERENCES "broadly"."evidence"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "repairs_outcome" ON "broadly"."repairs" USING btree ("outcome_id","status");