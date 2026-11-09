-- pgvector for Common Ground embeddings (spec #317). drizzle-kit does not generate this line; added by hand.
CREATE EXTENSION IF NOT EXISTS vector;--> statement-breakpoint
CREATE TABLE "broadly"."common_ground_concepts" (
	"id" text PRIMARY KEY NOT NULL,
	"external_id" text NOT NULL,
	"slug" text NOT NULL,
	"label" text NOT NULL,
	"description" text NOT NULL,
	"role" text NOT NULL,
	"text_hash" text NOT NULL,
	"embedding" vector(768),
	"embedding_model" text,
	"common_idea" text,
	"flag" text,
	"tried" integer DEFAULT 0 NOT NULL,
	"passed" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "broadly"."common_ground_rebuilds" (
	"id" text PRIMARY KEY NOT NULL,
	"seed" boolean DEFAULT false NOT NULL,
	"status" text DEFAULT 'running' NOT NULL,
	"started_at" timestamp with time zone DEFAULT now() NOT NULL,
	"heartbeat_at" timestamp with time zone DEFAULT now() NOT NULL,
	"finished_at" timestamp with time zone,
	"concepts" integer DEFAULT 0 NOT NULL,
	"common_ideas" integer DEFAULT 0 NOT NULL,
	"flagged" integer DEFAULT 0 NOT NULL,
	"pairs_judged" integer DEFAULT 0 NOT NULL,
	"pairs_left" integer DEFAULT 0 NOT NULL,
	"error" text
);
--> statement-breakpoint
CREATE TABLE "broadly"."common_ground_verdicts" (
	"id" text PRIMARY KEY NOT NULL,
	"a_key" text NOT NULL,
	"b_key" text NOT NULL,
	"pair_hash" text NOT NULL,
	"judge_model" text,
	"prompt_version" text,
	"verdict" text NOT NULL,
	"grain" text NOT NULL,
	"by" text NOT NULL,
	"reason" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "broadly"."ai_usage" ALTER COLUMN "learner_id" DROP NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX "common_ground_concepts_key" ON "broadly"."common_ground_concepts" USING btree ("external_id","slug");--> statement-breakpoint
CREATE INDEX "common_ground_concepts_idea" ON "broadly"."common_ground_concepts" USING btree ("common_idea");--> statement-breakpoint
CREATE INDEX "common_ground_verdicts_pair" ON "broadly"."common_ground_verdicts" USING btree ("a_key","b_key");