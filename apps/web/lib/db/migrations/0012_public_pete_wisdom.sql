ALTER TABLE "broadly"."ai_usage" ADD COLUMN "model" text;--> statement-breakpoint
ALTER TABLE "broadly"."ai_usage" ADD COLUMN "input_tokens" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "broadly"."ai_usage" ADD COLUMN "cached_input_tokens" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "broadly"."ai_usage" ADD COLUMN "output_tokens" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "broadly"."ai_usage" ADD COLUMN "search_queries" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "broadly"."ai_usage" ADD COLUMN "session_id" text;