CREATE TABLE "broadly"."fact_due_dates" (
	"id" text PRIMARY KEY NOT NULL,
	"learner_id" text NOT NULL,
	"fact_id" text NOT NULL,
	"round" integer NOT NULL,
	"due_at" timestamp with time zone NOT NULL,
	"source" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "broadly"."fact_due_dates" ADD CONSTRAINT "fact_due_dates_learner_id_user_id_fk" FOREIGN KEY ("learner_id") REFERENCES "broadly"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "broadly"."fact_due_dates" ADD CONSTRAINT "fact_due_dates_fact_id_learner_facts_id_fk" FOREIGN KEY ("fact_id") REFERENCES "broadly"."learner_facts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "fact_due_dates_learner_fact" ON "broadly"."fact_due_dates" USING btree ("learner_id","fact_id");--> statement-breakpoint
CREATE INDEX "fact_due_dates_due" ON "broadly"."fact_due_dates" USING btree ("learner_id","due_at");