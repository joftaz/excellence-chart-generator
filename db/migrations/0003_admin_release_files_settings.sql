CREATE TABLE "release" (
	"id" serial PRIMARY KEY NOT NULL,
	"year" smallint NOT NULL,
	"status" text NOT NULL,
	"source_name" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"published_at" timestamp with time zone,
	"report" jsonb,
	"staged" jsonb,
	"previous" jsonb
);
--> statement-breakpoint
CREATE TABLE "setting" (
	"key" text PRIMARY KEY NOT NULL,
	"value" jsonb NOT NULL
);
--> statement-breakpoint
CREATE TABLE "site_file" (
	"id" serial PRIMARY KEY NOT NULL,
	"year" smallint NOT NULL,
	"kind" text NOT NULL,
	"slot" text,
	"name" text NOT NULL,
	"mime" text NOT NULL,
	"size" integer NOT NULL,
	"data" "bytea" NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
