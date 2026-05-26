CREATE TABLE "ai_task_runs" (
	"run_id" text PRIMARY KEY NOT NULL,
	"task_name" text NOT NULL,
	"task_version" text NOT NULL,
	"prompt_version" text NOT NULL,
	"schema_version" text NOT NULL,
	"model" text NOT NULL,
	"workspace_id" text,
	"learner_id" text,
	"aggregate_id" text,
	"validation_status" text NOT NULL,
	"failure_class" text,
	"failure_message" text,
	"input_tokens" integer,
	"output_tokens" integer,
	"cost_usd" text,
	"latency_ms" integer NOT NULL,
	"trace_id" text NOT NULL,
	"span_id" text NOT NULL,
	"created_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE INDEX "ai_task_runs_workspace_created_at_idx" ON "ai_task_runs" USING btree ("workspace_id","created_at");--> statement-breakpoint
CREATE INDEX "ai_task_runs_task_created_at_idx" ON "ai_task_runs" USING btree ("task_name","created_at");