# Gupta Investment Zone

Next.js application for market education, Angel One account-opening guidance,
enquiries, and Jamshedpur office information. Course sales and learning access run
in the separate [`giz-course`](../giz-course/README.md) app.

**Production:** [gupta-investment-zone.vercel.app](https://gupta-investment-zone.vercel.app/)

## Stack

- Next.js 15, React 19, TypeScript
- Tailwind CSS 4
- Supabase PostgreSQL
- NextAuth.js sessions with Google and email/password authentication through Supabase
- EmailJS
- OpenAI-compatible chat API
- YouTube public channel feed

## Features

- Responsive marketing and education pages
- Google authentication
- Supabase-backed Google profiles, enquiries, and account activity
- EmailJS enquiry notifications
- OpenAI-backed website assistant with request and rate limits
- Links to the standalone course app
- Latest YouTube Short feed with a 15-minute cache
- SEO metadata, canonical URLs, sitemap, robots, and structured data

## Requirements

- Node.js 18.18 or newer
- npm
- Supabase project
- Google OAuth credentials
- EmailJS account for contact-form notifications
- OpenAI API key for the website chatbot
- Upstash Redis REST URL and token for shared chat rate limits and response caching

## Local development

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

Restart the development server after changing environment variables.

## Environment configuration

Copy [`.env.example`](./.env.example) to `.env.local`. This is the landing
app's environment file; it does not need Cashfree credentials.

| Variable | Applies to | Required for | Purpose |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Both apps | Database features | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Both apps | Database features | Public Supabase key; RLS restricts database access |
| `SUPABASE_SERVICE_ROLE_KEY` | Both apps | Server-side Google profile writes | Privileged key used only by the server; bypasses RLS |
| `GOOGLE_CLIENT_ID` | Both apps | Google sign-in | Use the client ID configured for Google in Supabase Auth |
| `NEXTAUTH_SECRET` or `AUTH_SECRET` | Both apps | Authentication | Use the same session-signing secret in both apps |
| `NEXTAUTH_URL` | Each app separately | Production auth/canonical URLs | This app's public origin |
| `COURSE_URL` | Landing only | Course links | Course app URL; defaults to `http://localhost:3001` |
| `EMAILJS_SERVICE_ID`, `EMAILJS_TEMPLATE_ID`, `EMAILJS_PUBLIC_KEY`, `EMAILJS_PRIVATE_KEY` | Landing only | Contact notifications | EmailJS configuration |
| `OPENAI_API_KEY` | Landing only | Chatbot | OpenAI API key |
| `OPENAI_MODEL` | Landing only | Optional | Defaults to `gpt-6-luna` |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Landing only | Chatbot | HTTPS Upstash Redis REST endpoint and bearer token for shared rate limits and answer cache |

Never commit secrets or use `NEXT_PUBLIC_*` variables for Google, EmailJS, or
OpenAI credentials. The Supabase publishable key is designed to be public. The
Google client secret belongs in Supabase Auth provider settings, not either app's
environment. `SUPABASE_SERVICE_ROLE_KEY` is a secret that bypasses RLS; keep it
server-side only and never prefix it with `NEXT_PUBLIC_`.

The course app has its own `.env.local`: it shares Supabase and Google auth
settings, but needs Cashfree variables instead of EmailJS/OpenAI. See the
[`giz-course` environment example](../giz-course/.env.example).

Generate a session secret:

```bash
openssl rand -base64 32
```

### Google sign-in

Enable Google and Email in Supabase Auth. Configure the Google client ID and
secret in Supabase, then set the same client ID as `GOOGLE_CLIENT_ID` in both
apps. In Google Cloud, authorize each app's local and production origins for
Google Identity Services and configure the Supabase-provided callback URL as an
authorized redirect URI. Locally, authorize `http://localhost:3000` and
`http://localhost:3001` as JavaScript origins. The Google client secret stays in
Supabase and is not needed by either app. The sign-in dialog opens only when
the user clicks Sign in and uses Google's popup button instead of automatic
One Tap prompting. Email confirmation
behavior follows the Email provider settings in Supabase. Set `NEXTAUTH_URL` to
each app's public origin in production.

### Supabase

Use the same Supabase project URL and publishable key in both this app and
`giz-course`. Run
[`supabase/migrations/20261210143800_initial_schema.sql`](../supabase/migrations/20261210143800_initial_schema.sql)
and
[`supabase/migrations/20261210195500_server_only_user_profile_writes.sql`](../supabase/migrations/20261210195500_server_only_user_profile_writes.sql)
and
[`supabase/migrations/20261210233000_course_subscriptions.sql`](../supabase/migrations/20261210233000_course_subscriptions.sql)
in the Supabase SQL Editor. Contact and activity writes are validated under RLS;
Google profile and course subscription writes use the server-only service role key.

### Course app

Set `COURSE_URL` to `http://localhost:3001` locally. In production, set it to the
deployed course app origin (for example, `https://giz-course.vercel.app`). The course
app uses the same Supabase project. See its
[`README.md`](../giz-course/README.md) for authentication and Cashfree setup.

## Data and integrations

| Table / integration | Behavior |
| --- | --- |
| `contact_enquiries` | Stores validated contact submissions, including phone and submission time; insert-only under RLS |
| `users` | Stores first-seen Google profile details; server-only insert |
| `account_open_clicks` | Records account-opening link activity; insert-only under RLS |
| EmailJS | Sends contact notifications; failed delivery does not delete the saved enquiry |
| OpenAI | Generates chat responses from server-side business context; transcripts are not stored |
| YouTube | Loads the configured channel feed; no API key is required |

The chat API uses Upstash Redis for shared visitor and IP limits (5/minute and
40/day per visitor; 20/minute and 100/day per IP). Predefined FAQ replies bypass
OpenAI. One-question AI replies are cached for 24 hours using a hashed question
key; raw questions are not stored in Redis. Redis errors prevent new chat requests
so rate limits cannot silently fall back to per-instance memory. Configure provider
spend limits and alerts for OpenAI, and configure rate protection at the hosting or
proxy layer for production traffic.

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Next.js development server |
| `npm run lint` | Run ESLint |
| `npm run build` | Create the production build |
| `npm run start` | Serve the production build |

## Deployment

1. Configure all required environment variables in the hosting provider.
2. Set `NEXTAUTH_URL` to the canonical HTTPS origin.
3. Register the production Google OAuth callback.
4. Set the Supabase project URL and publishable key in the deployment environment.
5. Set `COURSE_URL` to the deployed course app origin.
6. Run `npm run lint && npm run build`.
7. Deploy and verify authentication, enquiry delivery, chat, course links, and account links.

Do not bundle authentication or integration secrets into client code. Course checkout
and payment access are handled by the separate course app.

## Project layout

| Path | Responsibility |
| --- | --- |
| `src/app/` | Pages, layouts, metadata, and API routes |
| `src/components/` | Shared UI and interactive components |
| `src/data/siteConfig.ts` | Business contacts, social links, videos, account URL, and course URL |
| `src/lib/auth.ts` | Authentication configuration |
| `src/lib/supabase.ts` | Supabase client configuration |

