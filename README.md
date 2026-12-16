# PixelMart — Digital Product Marketplace (Client)

PixelMart is a multi-vendor digital marketplace where creators sell digital products and buyers discover, purchase, and download them. This repository contains the **Next.js frontend**. The backend (Express + MongoDB + Better Auth) runs separately.

## Live URL

- Frontend: _add deployed client URL here_
- Backend API: `http://localhost:5000` (local development)

## Purpose

Provide a modern, role-aware marketplace experience for three roles:

- **Buyer** — browse products, purchase, review, and manage orders/profile.
- **Seller** — manage own products, track sales, and view seller analytics.
- **Admin** — oversee users, products, and platform activity.

## Features (Phase 0 foundation)

- Next.js App Router + TypeScript project structure.
- PixelMart theme (Tailwind CSS v4 tokens, custom typography, consistent UI primitives).
- Typed API client (`src/lib/api.ts`) with credentialed requests.
- Better Auth client configured with the Express backend (`src/lib/auth-client.ts`).
- Role-aware auth provider/hook (`AuthProvider`, `useAuth`).
- Route guards:
  - `ProtectedRoute` (auth + optional role checks, blocks blocked users, waits for session load before redirecting).
  - `GuestOnly` (keeps signed-in users out of auth pages).
- Base/shared UI: shadcn Button/Card/Skeleton + `ProductCard`, `Pagination`, `EmptyState`, `Logo`.
- Global states: `loading.tsx`, `error.tsx`, `not-found.tsx`, `unauthorized` page.
- Environment-driven configuration (`NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_APP_URL`).

> Marketplace pages (landing, catalog, dashboards, checkout, etc.) are built in subsequent phases.

## Tech Stack

- **Framework:** Next.js 16 (App Router), React 19, TypeScript
- **Styling:** Tailwind CSS v4, shadcn/ui (base-nova), tw-animate-css
- **Animation:** motion
- **Auth:** better-auth (React client) + server-side Better Auth on Express
- **Forms/Validation:** react-hook-form, zod, @hookform/resolvers
- **Data/HTTP:** fetch wrapper (credentialed), axios (available)
- **Charts:** recharts
- **UI/Utils:** lucide-react, sonner, cmdk, class-variance-authority, clsx/cn, tailwind-merge
- **State (available):** zustand

## Environment Variables

Create `.env.local` (or `.env`) in the client root:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_APP_URL=http://localhost:3000
# Optional (for imgbb uploads when used):
# NEXT_PUBLIC_IMGBB_API_KEY=your_key
```

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```
2. Make sure the backend is running at `NEXT_PUBLIC_API_URL`.
3. Run the dev server:
   ```bash
   npm run dev
   ```
4. Open [http://localhost:3000](http://localhost:3000).

## Scripts

- `npm run dev` — start development server
- `npm run build` — production build
- `npm run start` — start production server
- `npm run lint` — run ESLint

## Project Structure (key paths)

```text
src/
  app/                    # App Router routes, layouts, global states
  components/
    ui/                   # shadcn/ui primitives
    shared/               # reusable UI (Logo, ProductCard, Pagination, EmptyState)
    providers/            # AuthProvider
    guards/               # ProtectedRoute, GuestOnly
  hooks/                  # useAuth
  lib/                    # env, api client, auth client, utils
  types/                  # shared TypeScript types
```

## Notes

- Role/status is always read from the server session; the client never trusts role input.
- Protected routes wait for session resolution before redirecting to avoid login bounces on reload.
- API URLs are never hardcoded; they come from environment variables.
