ALTER TABLE "gifts" ADD COLUMN "giver_user_id" uuid;--> statement-breakpoint
ALTER TABLE "gifts" ADD CONSTRAINT "gifts_giver_user_id_users_id_fk" FOREIGN KEY ("giver_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "gifts_giver_uq" ON "gifts" USING btree ("giver_user_id") WHERE "gifts"."giver_user_id" is not null;