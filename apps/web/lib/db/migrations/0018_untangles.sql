CREATE TABLE "broadly"."fact_evidence" (
	"id" text PRIMARY KEY NOT NULL,
	"learner_id" text NOT NULL,
	"fact_id" text NOT NULL,
	"outcome_id" text,
	"session_id" text,
	"mode" text NOT NULL,
	"verdict" text NOT NULL,
	"gut" text,
	"hint_rung" integer DEFAULT 0 NOT NULL,
	"recent" boolean NOT NULL,
	"came_to_mind_unprompted" boolean NOT NULL,
	"misconception" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "broadly"."untangles" (
	"id" text PRIMARY KEY NOT NULL,
	"learner_id" text NOT NULL,
	"outcome_id" text NOT NULL,
	"state" jsonb NOT NULL,
	"status" text NOT NULL,
	"rev" integer DEFAULT 0 NOT NULL,
	"last_activity_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "broadly"."fact_evidence" ADD CONSTRAINT "fact_evidence_learner_id_user_id_fk" FOREIGN KEY ("learner_id") REFERENCES "broadly"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "broadly"."fact_evidence" ADD CONSTRAINT "fact_evidence_fact_id_learner_facts_id_fk" FOREIGN KEY ("fact_id") REFERENCES "broadly"."learner_facts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "broadly"."fact_evidence" ADD CONSTRAINT "fact_evidence_outcome_id_outcomes_id_fk" FOREIGN KEY ("outcome_id") REFERENCES "broadly"."outcomes"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "broadly"."untangles" ADD CONSTRAINT "untangles_learner_id_user_id_fk" FOREIGN KEY ("learner_id") REFERENCES "broadly"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "broadly"."untangles" ADD CONSTRAINT "untangles_outcome_id_outcomes_id_fk" FOREIGN KEY ("outcome_id") REFERENCES "broadly"."outcomes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "fact_evidence_learner_fact" ON "broadly"."fact_evidence" USING btree ("learner_id","fact_id");--> statement-breakpoint
CREATE INDEX "fact_evidence_session" ON "broadly"."fact_evidence" USING btree ("session_id");--> statement-breakpoint
CREATE INDEX "untangles_learner" ON "broadly"."untangles" USING btree ("learner_id");--> statement-breakpoint
CREATE INDEX "untangles_outcome" ON "broadly"."untangles" USING btree ("outcome_id");