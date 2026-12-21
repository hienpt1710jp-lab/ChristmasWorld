CREATE TABLE "exchange_draws" (
	"seq" integer PRIMARY KEY NOT NULL,
	"recipient_user_id" uuid NOT NULL,
	"gift_number" integer,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"drawn_at" timestamp with time zone,
	"drawn_by" uuid,
	CONSTRAINT "exchange_draws_recipient_user_id_unique" UNIQUE("recipient_user_id"),
	CONSTRAINT "exchange_draws_gift_number_unique" UNIQUE("gift_number")
);
--> statement-breakpoint
CREATE TABLE "exchange_numbers" (
	"holder_hash" text PRIMARY KEY NOT NULL,
	"number" integer NOT NULL,
	"issued_at" timestamp with time zone DEFAULT now() NOT NULL,
	"ack_at" timestamp with time zone,
	CONSTRAINT "exchange_numbers_number_unique" UNIQUE("number")
);
--> statement-breakpoint
ALTER TABLE "exchange_draws" ADD CONSTRAINT "exchange_draws_recipient_user_id_users_id_fk" FOREIGN KEY ("recipient_user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;