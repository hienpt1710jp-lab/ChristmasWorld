CREATE TABLE "posts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"content" text NOT NULL,
	"ornament_shape" text NOT NULL,
	"ornament_color" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"author_user_id" uuid,
	"bonus_day" text
);
--> statement-breakpoint
DROP INDEX "daily_opens_user_day_uq";--> statement-breakpoint
ALTER TABLE "daily_opens" ADD COLUMN "draw_no" integer DEFAULT 1 NOT NULL;--> statement-breakpoint
ALTER TABLE "daily_opens" ADD COLUMN "is_bonus" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "posts" ADD CONSTRAINT "posts_author_user_id_users_id_fk" FOREIGN KEY ("author_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "posts_created_idx" ON "posts" USING btree ("created_at","id");--> statement-breakpoint
CREATE UNIQUE INDEX "posts_bonus_user_day_uq" ON "posts" USING btree ("author_user_id","bonus_day") WHERE "posts"."bonus_day" is not null;--> statement-breakpoint
CREATE UNIQUE INDEX "daily_opens_user_day_draw_uq" ON "daily_opens" USING btree ("user_id","day","draw_no");