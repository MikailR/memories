# Memories

A mobile-optimized web app for capturing and reliving memories through polaroid photography and vinyl-driven voice playback.

## Prerequisites

- [Node.js](https://nodejs.org/) 18+
- [pnpm](https://pnpm.io/) 9+
- A [Supabase](https://supabase.com/) project

## Getting Started

### 1. Install dependencies

```bash
pnpm install
```

### 2. Environment variables

Copy the template and fill in your Supabase credentials:

```bash
cp .env.local.example .env.local
```

Required variables:

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Your Supabase anon/public key |
| `SUPABASE_SERVICE_ROLE_KEY` | Your Supabase service role key (server-side only) |

### 3. Run database migrations

Execute the SQL migration files in your Supabase SQL editor, in order:

1. `supabase/migrations/001_create_profiles.sql`
2. `supabase/migrations/002_create_collections.sql`
3. `supabase/migrations/003_create_memories.sql`

These create the `profiles`, `collections`, and `memories` tables with RLS policies and triggers.

### 4. Start the dev server

```bash
pnpm dev
```

Visit [http://localhost:3000](http://localhost:3000). You'll be redirected to `/sign-in`.

## Scripts

| Command | Description |
|---|---|
| `pnpm dev` | Start development server |
| `pnpm build` | Production build |
| `pnpm start` | Start production server |
| `pnpm test` | Run tests in watch mode |
| `pnpm test:run` | Run tests once |
| `pnpm test:coverage` | Run tests with coverage |
| `pnpm lint` | Run ESLint |

## Project Structure

```
app/
  (auth)/              Auth pages (sign-in, sign-up)
  (main)/              Authenticated layout (collections)
  share/[token]/       Public shared collection (no auth)
components/
  ui/                  Generic UI (button, input, modal, dropdown, logo)
  auth/                Auth forms and user menu
  collection/          Collection cards, list, modal, context menu
lib/
  supabase/            Supabase client (browser, server, middleware)
hooks/                 Custom React hooks
types/                 TypeScript type definitions
supabase/
  migrations/          SQL migration files
__tests__/             Test files (mirrors source structure)
```

## Tech Stack

- **Framework:** Next.js 16 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS v4
- **Database & Auth:** Supabase
- **Testing:** Vitest + React Testing Library
- **Package Manager:** pnpm

## Design System

The visual identity is dark, warm, and nostalgic:

- **Background:** near-black (#0A0A0A)
- **Text:** off-white (#E8E0D8)
- **Accent:** warm gold (#D4A574)
- **Waveform:** pink/magenta (#FF4D8D)
- **Display font:** Playfair Display
- **Body font:** Inter
