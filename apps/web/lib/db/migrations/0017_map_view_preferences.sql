CREATE TABLE "broadly"."map_view_preferences" (
	"learner_id" text PRIMARY KEY NOT NULL,
	"lens" text DEFAULT 'pillars' NOT NULL,
	"settings" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "broadly"."map_view_preferences" ADD CONSTRAINT "map_view_preferences_learner_id_user_id_fk" FOREIGN KEY ("learner_id") REFERENCES "broadly"."user"("id") ON DELETE cascade ON UPDATE no action;