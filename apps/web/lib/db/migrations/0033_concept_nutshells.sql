CREATE TABLE "broadly"."concept_nutshells" (
	"id" text PRIMARY KEY NOT NULL,
	"learner_id" text NOT NULL,
	"concept_id" text NOT NULL,
	"text" text NOT NULL,
	"practice_session_id" text,
	"removed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "broadly"."concept_nutshells" ADD CONSTRAINT "concept_nutshells_learner_id_user_id_fk" FOREIGN KEY ("learner_id") REFERENCES "broadly"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "broadly"."concept_nutshells" ADD CONSTRAINT "concept_nutshells_concept_id_learner_concepts_id_fk" FOREIGN KEY ("concept_id") REFERENCES "broadly"."learner_concepts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "broadly"."concept_nutshells" ADD CONSTRAINT "concept_nutshells_practice_session_id_practice_sessions_id_fk" FOREIGN KEY ("practice_session_id") REFERENCES "broadly"."practice_sessions"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "concept_nutshells_learner_concept" ON "broadly"."concept_nutshells" USING btree ("learner_id","concept_id");