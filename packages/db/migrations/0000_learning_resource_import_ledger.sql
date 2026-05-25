CREATE TABLE "learning_events" (
	"event_id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"workspace_id" text NOT NULL,
	"learner_id" text NOT NULL,
	"session_id" text NOT NULL,
	"actor_type" text NOT NULL,
	"aggregate_id" text NOT NULL,
	"occurred_at" timestamp with time zone NOT NULL,
	"payload" jsonb NOT NULL
);
--> statement-breakpoint
CREATE TABLE "learning_resource_projections" (
	"resource_id" text NOT NULL,
	"workspace_id" text NOT NULL,
	"learner_id" text NOT NULL,
	"projection_version" integer NOT NULL,
	"title" text NOT NULL,
	"url" text NOT NULL,
	"channel_name" text NOT NULL,
	"transcript_available" boolean NOT NULL,
	"imported_at" timestamp with time zone NOT NULL,
	"resource" jsonb NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "learning_resource_projections_pk" PRIMARY KEY("workspace_id","resource_id")
);
--> statement-breakpoint
CREATE TABLE "outbox_records" (
	"outbox_id" text PRIMARY KEY NOT NULL,
	"event_id" text NOT NULL,
	"event_name" text NOT NULL,
	"workspace_id" text NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"attempts" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone NOT NULL,
	"available_at" timestamp with time zone NOT NULL,
	"payload" jsonb NOT NULL
);
--> statement-breakpoint
ALTER TABLE "outbox_records" ADD CONSTRAINT "outbox_records_event_id_learning_events_event_id_fk" FOREIGN KEY ("event_id") REFERENCES "public"."learning_events"("event_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "learning_events_workspace_occurred_at_idx" ON "learning_events" USING btree ("workspace_id","occurred_at");--> statement-breakpoint
CREATE INDEX "learning_events_aggregate_idx" ON "learning_events" USING btree ("workspace_id","aggregate_id");--> statement-breakpoint
CREATE INDEX "learning_resource_projections_workspace_updated_at_idx" ON "learning_resource_projections" USING btree ("workspace_id","updated_at");--> statement-breakpoint
CREATE INDEX "outbox_records_pending_idx" ON "outbox_records" USING btree ("status","available_at");--> statement-breakpoint
CREATE INDEX "outbox_records_workspace_idx" ON "outbox_records" USING btree ("workspace_id");