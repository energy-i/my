# Energy-i web app

Vite + React 19 + TypeScript front-end for **Energy-i**. It has no direct
database access — all data and authentication are served by the platform API
(`../platform/apps/api`).

## Architecture

- **Web app (this repo)** — Vite SPA, TanStack Router (file-based), TanStack
  Query, Better Auth client, shadcn/ui, Tailwind v4.
- **Platform API (Hono)** — owns Prisma, the database and Better Auth. Exposed
  at `http://localhost:3001/v1`.

In dev the Vite server proxies same-origin `/api/*` to the API so session
cookies stay on the web-app host:

```
/api/:path*  ->  ${API_BASE_URL}/:path*   (default: http://localhost:3001/v1)
```

In production, set `VITE_API_BASE_URL` to the API's public URL. The API must
send CORS headers and allow cross-site cookies.

The sidebar Help link opens PostHog Conversations when enabled for the project
configured by `VITE_PUBLIC_POSTHOG_PROJECT_TOKEN`. If chat is unavailable, the
link opens a support email instead.
The dashboard's locked-alerts notice includes a "Speak to us" button
that opens the same chat and sends an Optimise upgrade enquiry. If chat is
unavailable, it opens a support email with the enquiry prefilled instead.
The button label stays the same, and failed sends show an error in the app.

The Alerts page has Active, Snoozed and Resolved views. The Resolved view lists
resolved detections regardless of snooze timestamps, and alert cards show a
Resolved badge. Resolved alerts are excluded from the default dashboard and
site alert listings and counts.

## Getting started

1. Start the platform API (see `apps/api/README.md`).
2. Install dependencies and run the dev server:

   ```
   npm install
   npm run dev
   ```

3. Open [http://localhost:3000](http://localhost:3000).

## Component development

Run `npm run storybook` and open [http://localhost:6006](http://localhost:6006).
Stories live alongside every component in `src/components`, excluding the
`ui` primitives. Add a colocated `*.stories.tsx` file for new app components.

Storybook loads the app's Tailwind styles and self-hosted Montserrat Variable
font from `@fontsource-variable/montserrat`, and provides isolated in-memory
routing and query caching. The app and Storybook share the same font files
(weights 100–900), with no requests to Google Fonts.
Alert updates and sign-out requests are intercepted by MSW;
no platform API or signed-in session is needed, and these actions do not modify
real data. Date-range and pagination stories update interactively.

The Dashboard stories preview the full dashboard content with sample data,
including onboarding, no-alerts, locked-alerts and missing-site-metrics states.
The dashboard route handles data fetching and passes the results to the component.
The locked-alerts state shows a non-interactive sample with a fade-out overlay above its upgrade
message; organisations with Optimise access and no active alerts keep the normal
empty state.

The map stories use `VITE_GOOGLE_MAPS_API_KEY` from your local `.env`, just like
the app. Without a key, they show the component's configuration message. With a
key, allow `localhost:6006` as a referrer and use an internet connection.

Use the Controls panel to adjust props and the Docs tab to browse variants.
Some stories include interaction checks that run when opened.
`npm run build-storybook` writes a standalone build to `storybook-static`.

## Scripts

- `npm run dev` — start the Vite dev server on port 3000.
- `npm run build` — production build.
- `npm run preview` — preview the production build locally.
- `npm run storybook` — start Storybook on port 6006.
- `npm run build-storybook` — build the standalone component explorer.
- `npm run lint` — lint the codebase.
- `npm run typecheck` — regenerate the route tree and run `tsc --noEmit`.
- `npm run generate:routes` — regenerate `src/routeTree.gen.ts`.
