ALTER TABLE "outbox_records" ADD COLUMN "last_error" text;--> statement-breakpoint
ALTER TABLE "outbox_records" ADD COLUMN "processed_at" timestamp with time zone;