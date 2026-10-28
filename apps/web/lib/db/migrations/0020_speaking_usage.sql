CREATE TABLE "broadly"."speaking_usage" (
	"id" text PRIMARY KEY NOT NULL,
	"learner_id" text NOT NULL,
	"mode" text NOT NULL,
	"grant_seconds" integer NOT NULL,
	"seconds" integer,
	"filed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "broadly"."speaking_usage" ADD CONSTRAINT "speaking_usage_learner_id_user_id_fk" FOREIGN KEY ("learner_id") REFERENCES "broadly"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "speaking_usage_learner_created" ON "broadly"."speaking_usage" USING btree ("learner_id","created_at");