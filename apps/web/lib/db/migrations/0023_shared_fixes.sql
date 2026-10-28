CREATE TABLE "broadly"."shared_fixes" (
	"id" text PRIMARY KEY NOT NULL,
	"external_id" text NOT NULL,
	"a_slug" text NOT NULL,
	"b_slug" text NOT NULL,
	"same" integer DEFAULT 0 NOT NULL,
	"different" integer DEFAULT 0 NOT NULL,
	"fix" text,
	"fixed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX "shared_fixes_pair" ON "broadly"."shared_fixes" USING btree ("external_id","a_slug","b_slug");