CREATE TABLE "broadly"."concept_edges" (
	"id" text PRIMARY KEY NOT NULL,
	"learner_id" text NOT NULL,
	"from_concept_id" text NOT NULL,
	"to_concept_id" text NOT NULL,
	"type" text NOT NULL,
	"source" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "broadly"."fact_chains" (
	"id" text PRIMARY KEY NOT NULL,
	"learner_id" text NOT NULL,
	"conclusion_fact_id" text NOT NULL,
	"premise_fact_ids" jsonb NOT NULL,
	"source" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "broadly"."learner_concepts" (
	"id" text PRIMARY KEY NOT NULL,
	"learner_id" text NOT NULL,
	"key" text NOT NULL,
	"label" text NOT NULL,
	"definition" text,
	"source" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "broadly"."learner_facts" (
	"id" text PRIMARY KEY NOT NULL,
	"learner_id" text NOT NULL,
	"concept_id" text NOT NULL,
	"key" text NOT NULL,
	"statement" text NOT NULL,
	"source" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "broadly"."map_aliases" (
	"id" text PRIMARY KEY NOT NULL,
	"learner_id" text NOT NULL,
	"kind" text NOT NULL,
	"alias_id" text NOT NULL,
	"canonical_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "broadly"."map_identity_verdicts" (
	"id" text PRIMARY KEY NOT NULL,
	"learner_id" text NOT NULL,
	"kind" text NOT NULL,
	"a_id" text NOT NULL,
	"b_id" text NOT NULL,
	"verdict" text NOT NULL,
	"by" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "broadly"."outcome_concepts" (
	"id" text PRIMARY KEY NOT NULL,
	"outcome_id" text NOT NULL,
	"concept_id" text NOT NULL,
	"role" text NOT NULL,
	"coverage" text NOT NULL,
	"wording" text NOT NULL,
	"bloom" text NOT NULL,
	"attachment_id" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "broadly"."progress_states" (
	"id" text PRIMARY KEY NOT NULL,
	"learner_id" text NOT NULL,
	"concept_id" text NOT NULL,
	"state" text NOT NULL,
	"evidence_ids" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"outcome_id" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "broadly"."watched_marks" (
	"id" text PRIMARY KEY NOT NULL,
	"learner_id" text NOT NULL,
	"concept_id" text NOT NULL,
	"resource_id" text NOT NULL,
	"segment_index" integer NOT NULL,
	"watched_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "broadly"."concept_edges" ADD CONSTRAINT "concept_edges_learner_id_user_id_fk" FOREIGN KEY ("learner_id") REFERENCES "broadly"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "broadly"."concept_edges" ADD CONSTRAINT "concept_edges_from_concept_id_learner_concepts_id_fk" FOREIGN KEY ("from_concept_id") REFERENCES "broadly"."learner_concepts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "broadly"."concept_edges" ADD CONSTRAINT "concept_edges_to_concept_id_learner_concepts_id_fk" FOREIGN KEY ("to_concept_id") REFERENCES "broadly"."learner_concepts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "broadly"."fact_chains" ADD CONSTRAINT "fact_chains_learner_id_user_id_fk" FOREIGN KEY ("learner_id") REFERENCES "broadly"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "broadly"."fact_chains" ADD CONSTRAINT "fact_chains_conclusion_fact_id_learner_facts_id_fk" FOREIGN KEY ("conclusion_fact_id") REFERENCES "broadly"."learner_facts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "broadly"."learner_concepts" ADD CONSTRAINT "learner_concepts_learner_id_user_id_fk" FOREIGN KEY ("learner_id") REFERENCES "broadly"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "broadly"."learner_facts" ADD CONSTRAINT "learner_facts_learner_id_user_id_fk" FOREIGN KEY ("learner_id") REFERENCES "broadly"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "broadly"."learner_facts" ADD CONSTRAINT "learner_facts_concept_id_learner_concepts_id_fk" FOREIGN KEY ("concept_id") REFERENCES "broadly"."learner_concepts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "broadly"."map_aliases" ADD CONSTRAINT "map_aliases_learner_id_user_id_fk" FOREIGN KEY ("learner_id") REFERENCES "broadly"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "broadly"."map_identity_verdicts" ADD CONSTRAINT "map_identity_verdicts_learner_id_user_id_fk" FOREIGN KEY ("learner_id") REFERENCES "broadly"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "broadly"."outcome_concepts" ADD CONSTRAINT "outcome_concepts_outcome_id_outcomes_id_fk" FOREIGN KEY ("outcome_id") REFERENCES "broadly"."outcomes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "broadly"."outcome_concepts" ADD CONSTRAINT "outcome_concepts_concept_id_learner_concepts_id_fk" FOREIGN KEY ("concept_id") REFERENCES "broadly"."learner_concepts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "broadly"."outcome_concepts" ADD CONSTRAINT "outcome_concepts_attachment_id_attachments_id_fk" FOREIGN KEY ("attachment_id") REFERENCES "broadly"."attachments"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "broadly"."progress_states" ADD CONSTRAINT "progress_states_learner_id_user_id_fk" FOREIGN KEY ("learner_id") REFERENCES "broadly"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "broadly"."progress_states" ADD CONSTRAINT "progress_states_concept_id_learner_concepts_id_fk" FOREIGN KEY ("concept_id") REFERENCES "broadly"."learner_concepts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "broadly"."progress_states" ADD CONSTRAINT "progress_states_outcome_id_outcomes_id_fk" FOREIGN KEY ("outcome_id") REFERENCES "broadly"."outcomes"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "broadly"."watched_marks" ADD CONSTRAINT "watched_marks_learner_id_user_id_fk" FOREIGN KEY ("learner_id") REFERENCES "broadly"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "broadly"."watched_marks" ADD CONSTRAINT "watched_marks_concept_id_learner_concepts_id_fk" FOREIGN KEY ("concept_id") REFERENCES "broadly"."learner_concepts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "broadly"."watched_marks" ADD CONSTRAINT "watched_marks_resource_id_resources_id_fk" FOREIGN KEY ("resource_id") REFERENCES "broadly"."resources"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "concept_edges_learner_from_to_type" ON "broadly"."concept_edges" USING btree ("learner_id","from_concept_id","to_concept_id","type");--> statement-breakpoint
CREATE INDEX "fact_chains_learner" ON "broadly"."fact_chains" USING btree ("learner_id");--> statement-breakpoint
CREATE UNIQUE INDEX "learner_concepts_learner_key" ON "broadly"."learner_concepts" USING btree ("learner_id","key");--> statement-breakpoint
CREATE UNIQUE INDEX "learner_facts_learner_key" ON "broadly"."learner_facts" USING btree ("learner_id","key");--> statement-breakpoint
CREATE INDEX "learner_facts_concept" ON "broadly"."learner_facts" USING btree ("concept_id");--> statement-breakpoint
CREATE UNIQUE INDEX "map_aliases_learner_alias" ON "broadly"."map_aliases" USING btree ("learner_id","kind","alias_id");--> statement-breakpoint
CREATE INDEX "map_identity_verdicts_pair" ON "broadly"."map_identity_verdicts" USING btree ("learner_id","a_id","b_id");--> statement-breakpoint
CREATE UNIQUE INDEX "outcome_concepts_outcome_concept" ON "broadly"."outcome_concepts" USING btree ("outcome_id","concept_id");--> statement-breakpoint
CREATE INDEX "outcome_concepts_concept" ON "broadly"."outcome_concepts" USING btree ("concept_id");--> statement-breakpoint
CREATE UNIQUE INDEX "progress_states_learner_concept" ON "broadly"."progress_states" USING btree ("learner_id","concept_id");--> statement-breakpoint
CREATE UNIQUE INDEX "watched_marks_learner_concept_segment" ON "broadly"."watched_marks" USING btree ("learner_id","concept_id","resource_id","segment_index");