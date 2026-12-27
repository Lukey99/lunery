CREATE TABLE "expenses" (
	"id" uuid PRIMARY KEY NOT NULL,
	"party_id" uuid NOT NULL,
	"created_at" bigint NOT NULL,
	"label" text NOT NULL,
	"category" text NOT NULL,
	"amount" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "guests" (
	"id" uuid PRIMARY KEY NOT NULL,
	"party_id" uuid NOT NULL,
	"created_at" bigint NOT NULL,
	"name" text NOT NULL,
	"reply" text NOT NULL,
	"companions" integer DEFAULT 0 NOT NULL,
	"message" text DEFAULT '' NOT NULL
);
--> statement-breakpoint
CREATE TABLE "links" (
	"id" uuid PRIMARY KEY NOT NULL,
	"party_id" uuid NOT NULL,
	"created_at" bigint NOT NULL,
	"title" text NOT NULL,
	"url" text NOT NULL,
	"added_by" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "parties" (
	"id" uuid PRIMARY KEY NOT NULL,
	"workspace_id" uuid NOT NULL,
	"invite_token" uuid NOT NULL,
	"title" text NOT NULL,
	"occasion" text NOT NULL,
	"theme_id" text NOT NULL,
	"date" date NOT NULL,
	"time" text NOT NULL,
	"place" text DEFAULT '' NOT NULL,
	"dress_code" text DEFAULT '' NOT NULL,
	"capacity" integer NOT NULL,
	"budget" integer NOT NULL,
	"organizers" text[] NOT NULL,
	"playlist_url" text DEFAULT '' NOT NULL,
	"kept_ideas" text[] DEFAULT '{}' NOT NULL,
	"review" jsonb,
	"lessons" jsonb,
	CONSTRAINT "parties_inviteToken_unique" UNIQUE("invite_token")
);
--> statement-breakpoint
CREATE TABLE "tasks" (
	"id" uuid PRIMARY KEY NOT NULL,
	"party_id" uuid NOT NULL,
	"created_at" bigint NOT NULL,
	"title" text NOT NULL,
	"due_date" date NOT NULL,
	"assignee" text DEFAULT '' NOT NULL,
	"done" boolean DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE TABLE "workspaces" (
	"id" uuid PRIMARY KEY NOT NULL,
	"favorites" text[] DEFAULT '{}' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "expenses" ADD CONSTRAINT "expenses_party_id_parties_id_fk" FOREIGN KEY ("party_id") REFERENCES "public"."parties"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "guests" ADD CONSTRAINT "guests_party_id_parties_id_fk" FOREIGN KEY ("party_id") REFERENCES "public"."parties"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "links" ADD CONSTRAINT "links_party_id_parties_id_fk" FOREIGN KEY ("party_id") REFERENCES "public"."parties"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "parties" ADD CONSTRAINT "parties_workspace_id_workspaces_id_fk" FOREIGN KEY ("workspace_id") REFERENCES "public"."workspaces"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tasks" ADD CONSTRAINT "tasks_party_id_parties_id_fk" FOREIGN KEY ("party_id") REFERENCES "public"."parties"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "expenses_party_idx" ON "expenses" USING btree ("party_id");--> statement-breakpoint
CREATE INDEX "guests_party_idx" ON "guests" USING btree ("party_id");--> statement-breakpoint
CREATE INDEX "links_party_idx" ON "links" USING btree ("party_id");--> statement-breakpoint
CREATE INDEX "parties_workspace_idx" ON "parties" USING btree ("workspace_id");--> statement-breakpoint
CREATE INDEX "tasks_party_idx" ON "tasks" USING btree ("party_id");