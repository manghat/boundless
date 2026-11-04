CREATE TABLE "broadly"."learner_context" (
	"learner_id" text PRIMARY KEY NOT NULL,
	"text" text NOT NULL,
	"auto_add" boolean DEFAULT false NOT NULL,
	"additions" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "broadly"."learner_context" ADD CONSTRAINT "learner_context_learner_id_user_id_fk" FOREIGN KEY ("learner_id") REFERENCES "broadly"."user"("id") ON DELETE cascade ON UPDATE no action;