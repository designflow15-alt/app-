# 90D — 90 Day Transformation

A premium, mobile-first web app for a structured 90-day self-improvement program:
fitness, reading, grooming, business, social confidence, conversation practice,
healthy dating, personal branding, and daily discipline.

90D does not promise or guarantee a romantic outcome. The goal is to become
healthier, more confident, socially skilled, and better at forming genuine
relationships.

## Stack

- Next.js 14 (App Router) + TypeScript
- Tailwind CSS, Framer Motion, next-themes (dark/light)
- Prisma + SQLite (swap the datasource for Postgres/MySQL in production)
- NextAuth (email/password via Credentials, optional Google OAuth)
- Recharts for progress charts

## Getting started

```bash
npm install
cp .env.example .env   # then set NEXTAUTH_SECRET (openssl rand -base64 32)
npm run db:push        # create the SQLite schema
npm run db:seed        # seed a realistic demo user (Day 17/90)
npm run dev
```

Demo login: `designflow15@gmail.com` / `Demo12345!`

### Optional: Google sign-in

Set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in `.env` to enable the
"Continue with Google" button on the login page. It's hidden automatically
when unset.

## Scripts

- `npm run dev` — start the dev server
- `npm run build` / `npm run start` — production build/run
- `npm run db:push` — sync the Prisma schema to the database
- `npm run db:seed` — seed the demo account
- `npm run db:reset` — wipe and reseed the database

## Project structure

- `src/app/(auth)` — login, signup, password reset
- `src/app/onboarding` — 13-question onboarding wizard
- `src/app/(app)` — the authenticated app (dashboard, train, read, social,
  dating, progress, business, instagram, AI coach, conversation coach,
  grooming, weekly review, achievements, settings)
- `src/lib` — program logic: phases, workout plans, scoring, streaks, XP,
  achievements, the AI coach heuristic, and the conversation-practice engine
- `src/actions` — server actions (CRUD for every module)
- `prisma/schema.prisma` — data model
- `prisma/seed.ts` — realistic demo data generator

## Notes on the "AI" features

The AI Coach and Conversation Coach are rule-based systems that analyze the
user's own tracked data (no external LLM call is wired up). They're built so
a real model could be dropped in behind the same interfaces later.
