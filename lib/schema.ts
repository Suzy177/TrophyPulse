import { boolean, date, integer, jsonb, pgTable, real, serial, text, timestamp } from 'drizzle-orm/pg-core'

export const REGIONS = {
  NA: 'North America',
  EU: 'Europe',
  MENA: 'Middle East',
  SEA: 'Southeast Asia',
  SA: 'South Asia',
  LATAM: 'Latin America',
  EA: 'East Asia',
} as const
export type Region = keyof typeof REGIONS

export const teams = pgTable('teams', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  tag: text('tag').notNull(),
  region: text('region').notNull(),
  color1: text('color1').notNull().default('#0f4a30'),
  color2: text('color2').notNull().default('#f6b80b'),
  elo: integer('elo').notNull().default(1500),
  earnings: integer('earnings').notNull().default(0),
  seasonPoints: integer('season_points').notNull().default(0),
  monthPoints: integer('month_points').notNull().default(0),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const players = pgTable('players', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  teamId: integer('team_id').references(() => teams.id, { onDelete: 'set null' }),
  role: text('role').notNull().default('Attacker'),
  townHall: integer('town_hall'),
  hitRate: integer('hit_rate'),
  accountTag: text('account_tag'),
  country: text('country'),
})

export const events = pgTable('events', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  startDate: date('start_date').notNull(),
  endDate: date('end_date').notNull(),
  prizePool: integer('prize_pool').notNull().default(0),
  teamCount: integer('team_count'),
  region: text('region').notNull().default('Global'),
  organizer: text('organizer'),
  format: text('format'),
  link: text('link'),
  winnerTeamId: integer('winner_team_id').references(() => teams.id, { onDelete: 'set null' }),
})

export const matches = pgTable('matches', {
  id: serial('id').primaryKey(),
  eventId: integer('event_id').references(() => events.id, { onDelete: 'set null' }),
  round: text('round'),
  teamAId: integer('team_a_id').notNull().references(() => teams.id, { onDelete: 'cascade' }),
  teamBId: integer('team_b_id').notNull().references(() => teams.id, { onDelete: 'cascade' }),
  startsAt: timestamp('starts_at', { withTimezone: true }).notNull(),
  endsAt: timestamp('ends_at', { withTimezone: true }),
  status: text('status').notNull().default('scheduled'), // scheduled | live | final
  starsA: integer('stars_a'),
  starsB: integer('stars_b'),
  destructionA: real('destruction_a'),
  destructionB: real('destruction_b'),
  attacksA: integer('attacks_a'),
  attacksB: integer('attacks_b'),
  basesA: jsonb('bases_a').$type<(number | null)[]>(),
  basesB: jsonb('bases_b').$type<(number | null)[]>(),
  ranked: boolean('ranked').notNull().default(true),
  eloDeltaA: integer('elo_delta_a'),
  eloDeltaB: integer('elo_delta_b'),
  featured: boolean('featured').notNull().default(false),
})

export const freeAgents = pgTable('free_agents', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  accountTag: text('account_tag'),
  townHall: integer('town_hall'),
  region: text('region').notNull(),
  hitRate: integer('hit_rate'),
  discord: text('discord'),
  note: text('note'),
  approved: boolean('approved').notNull().default(false),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const news = pgTable('news', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  tag: text('tag').notNull().default('News'),
  summary: text('summary'),
  body: text('body').notNull(),
  publishedAt: timestamp('published_at', { withTimezone: true }).notNull().defaultNow(),
})

export type Team = typeof teams.$inferSelect
export type Player = typeof players.$inferSelect
export type Event = typeof events.$inferSelect
export type Match = typeof matches.$inferSelect
export type FreeAgent = typeof freeAgents.$inferSelect
export type NewsItem = typeof news.$inferSelect
