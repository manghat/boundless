ALTER TABLE "broadly"."attachments" ADD COLUMN "focus" jsonb;--> statement-breakpoint
ALTER TABLE "broadly"."gap_finds" ADD COLUMN "attachment_id" text;--> statement-breakpoint
ALTER TABLE "broadly"."resource_candidates" ADD COLUMN "attachment_id" text;--> statement-breakpoint
ALTER TABLE "broadly"."gap_finds" ADD CONSTRAINT "gap_finds_attachment_id_attachments_id_fk" FOREIGN KEY ("attachment_id") REFERENCES "broadly"."attachments"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "broadly"."resource_candidates" ADD CONSTRAINT "resource_candidates_attachment_id_attachments_id_fk" FOREIGN KEY ("attachment_id") REFERENCES "broadly"."attachments"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "gap_finds_attachment_gap" ON "broadly"."gap_finds" USING btree ("attachment_id","gap_id");