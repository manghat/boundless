CREATE TABLE "broadly"."practice_sessions" (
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
ALTER TABLE "broadly"."practice_sessions" ADD CONSTRAINT "practice_sessions_learner_id_user_id_fk" FOREIGN KEY ("learner_id") REFERENCES "broadly"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "broadly"."practice_sessions" ADD CONSTRAINT "practice_sessions_outcome_id_outcomes_id_fk" FOREIGN KEY ("outcome_id") REFERENCES "broadly"."outcomes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "practice_sessions_learner" ON "broadly"."practice_sessions" USING btree ("learner_id");--> statement-breakpoint
CREATE INDEX "practice_sessions_outcome" ON "broadly"."practice_sessions" USING btree ("outcome_id");