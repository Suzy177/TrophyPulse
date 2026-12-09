CREATE TABLE "events" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"start_date" date NOT NULL,
	"end_date" date NOT NULL,
	"prize_pool" integer DEFAULT 0 NOT NULL,
	"team_count" integer,
	"region" text DEFAULT 'Global' NOT NULL,
	"organizer" text,
	"format" text,
	"link" text,
	"winner_team_id" integer,
	CONSTRAINT "events_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "free_agents" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"account_tag" text,
	"town_hall" integer,
	"region" text NOT NULL,
	"hit_rate" integer,
	"discord" text,
	"note" text,
	"approved" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "matches" (
	"id" serial PRIMARY KEY NOT NULL,
	"event_id" integer,
	"round" text,
	"team_a_id" integer NOT NULL,
	"team_b_id" integer NOT NULL,
	"starts_at" timestamp with time zone NOT NULL,
	"ends_at" timestamp with time zone,
	"status" text DEFAULT 'scheduled' NOT NULL,
	"stars_a" integer,
	"stars_b" integer,
	"destruction_a" real,
	"destruction_b" real,
	"attacks_a" integer,
	"attacks_b" integer,
	"bases_a" jsonb,
	"bases_b" jsonb,
	"ranked" boolean DEFAULT true NOT NULL,
	"elo_delta_a" integer,
	"elo_delta_b" integer,
	"featured" boolean DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE TABLE "news" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"title" text NOT NULL,
	"tag" text DEFAULT 'News' NOT NULL,
	"summary" text,
	"body" text NOT NULL,
	"published_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "news_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "players" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"team_id" integer,
	"role" text DEFAULT 'Attacker' NOT NULL,
	"town_hall" integer,
	"hit_rate" integer,
	"account_tag" text,
	"country" text
);
--> statement-breakpoint
CREATE TABLE "teams" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"tag" text NOT NULL,
	"region" text NOT NULL,
	"color1" text DEFAULT '#0f4a30' NOT NULL,
	"color2" text DEFAULT '#f6b80b' NOT NULL,
	"elo" integer DEFAULT 1500 NOT NULL,
	"earnings" integer DEFAULT 0 NOT NULL,
	"season_points" integer DEFAULT 0 NOT NULL,
	"month_points" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "teams_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
ALTER TABLE "events" ADD CONSTRAINT "events_winner_team_id_teams_id_fk" FOREIGN KEY ("winner_team_id") REFERENCES "public"."teams"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "matches" ADD CONSTRAINT "matches_event_id_events_id_fk" FOREIGN KEY ("event_id") REFERENCES "public"."events"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "matches" ADD CONSTRAINT "matches_team_a_id_teams_id_fk" FOREIGN KEY ("team_a_id") REFERENCES "public"."teams"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "matches" ADD CONSTRAINT "matches_team_b_id_teams_id_fk" FOREIGN KEY ("team_b_id") REFERENCES "public"."teams"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "players" ADD CONSTRAINT "players_team_id_teams_id_fk" FOREIGN KEY ("team_id") REFERENCES "public"."teams"("id") ON DELETE set null ON UPDATE no action;