-- Guest mode is gone (#168) and its accounts were retired. Refuse to drop the flag while any guest is left (#274).
DO $$ BEGIN
	IF EXISTS (SELECT 1 FROM "broadly"."user" WHERE "is_anonymous") THEN
		RAISE EXCEPTION 'broadly.user still has guest accounts (is_anonymous = true); retire them before dropping the column';
	END IF;
END $$;--> statement-breakpoint
ALTER TABLE "broadly"."user" DROP COLUMN "is_anonymous";
