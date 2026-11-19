CREATE TABLE "authority" (
	"code" integer PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"district" text NOT NULL,
	"sector" text NOT NULL,
	"sub_sector" text,
	"size_class" text,
	"population" integer,
	"cluster" smallint
);
--> statement-breakpoint
CREATE TABLE "authority_year" (
	"authority_code" integer NOT NULL,
	"year" smallint NOT NULL,
	"learners" integer,
	"learners_girls" integer,
	"eligible" integer,
	"eligible_girls" integer,
	"excellent" integer,
	"excellent_girls" integer,
	"english5" integer,
	"english5_girls" integer,
	"math5" integer,
	"math5_girls" integer,
	"physics5" integer,
	"physics5_girls" integer,
	"cs5" integer,
	"cs5_girls" integer,
	"tech" integer,
	"tech_girls" integer,
	"p550" integer,
	"p550_girls" integer,
	"p554" integer,
	"p554_girls" integer,
	"p_english4" integer,
	"p_english4_girls" integer,
	CONSTRAINT "authority_year_authority_code_year_pk" PRIMARY KEY("authority_code","year")
);
--> statement-breakpoint
ALTER TABLE "authority_year" ADD CONSTRAINT "authority_year_authority_code_authority_code_fk" FOREIGN KEY ("authority_code") REFERENCES "public"."authority"("code") ON DELETE no action ON UPDATE no action;