CREATE TABLE "broadly"."gap_finds" (
	"id" text PRIMARY KEY NOT NULL,
	"outcome_id" text NOT NULL,
	"gap_id" text NOT NULL,
	"gap_target_hash" text NOT NULL,
	"searched_for" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"checked" integer DEFAULT 0 NOT NULL,
	"model" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "broadly"."resource_candidates" (
	"id" text PRIMARY KEY NOT NULL,
	"find_id" text NOT NULL,
	"outcome_id" text NOT NULL,
	"gap_id" text NOT NULL,
	"gap_target_hash" text NOT NULL,
	"external_id" text NOT NULL,
	"status" text DEFAULT 'offered' NOT NULL,
	"candidate" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "broadly"."gap_finds" ADD CONSTRAINT "gap_finds_outcome_id_outcomes_id_fk" FOREIGN KEY ("outcome_id") REFERENCES "broadly"."outcomes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "broadly"."resource_candidates" ADD CONSTRAINT "resource_candidates_find_id_gap_finds_id_fk" FOREIGN KEY ("find_id") REFERENCES "broadly"."gap_finds"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "broadly"."resource_candidates" ADD CONSTRAINT "resource_candidates_outcome_id_outcomes_id_fk" FOREIGN KEY ("outcome_id") REFERENCES "broadly"."outcomes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "gap_finds_outcome_gap" ON "broadly"."gap_finds" USING btree ("outcome_id","gap_id","created_at");--> statement-breakpoint
CREATE INDEX "resource_candidates_outcome_gap" ON "broadly"."resource_candidates" USING btree ("outcome_id","gap_id");