CREATE TABLE "broadly"."problem_reports" (
	"id" text PRIMARY KEY NOT NULL,
	"learner_id" text NOT NULL,
	"untangle_id" text NOT NULL,
	"step_index" integer NOT NULL,
	"about" text NOT NULL,
	"reason" text NOT NULL,
	"note" text,
	"snapshot" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "broadly"."fact_evidence" ADD COLUMN "picked_option" text;--> statement-breakpoint
ALTER TABLE "broadly"."fact_evidence" ADD COLUMN "wrong_idea" text;--> statement-breakpoint
ALTER TABLE "broadly"."fact_evidence" ADD COLUMN "answered" text;--> statement-breakpoint
ALTER TABLE "broadly"."problem_reports" ADD CONSTRAINT "problem_reports_learner_id_user_id_fk" FOREIGN KEY ("learner_id") REFERENCES "broadly"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "broadly"."problem_reports" ADD CONSTRAINT "problem_reports_untangle_id_untangles_id_fk" FOREIGN KEY ("untangle_id") REFERENCES "broadly"."untangles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "problem_reports_untangle" ON "broadly"."problem_reports" USING btree ("untangle_id");--> statement-breakpoint
CREATE INDEX "problem_reports_reason" ON "broadly"."problem_reports" USING btree ("reason");