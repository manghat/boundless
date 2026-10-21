CREATE TABLE "broadly"."ai_usage" (
	"id" text PRIMARY KEY NOT NULL,
	"learner_id" text NOT NULL,
	"kind" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "broadly"."ai_usage" ADD CONSTRAINT "ai_usage_learner_id_user_id_fk" FOREIGN KEY ("learner_id") REFERENCES "broadly"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "ai_usage_learner_created" ON "broadly"."ai_usage" USING btree ("learner_id","created_at");