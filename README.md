# Gupta Investment Zone

Next.js application for market education, Angel One account-opening guidance, course
sales, enquiries, and Jamshedpur office information.

**Production:** [gupta-investment-zone.vercel.app](https://gupta-investment-zone.vercel.app/)

## Stack

- Next.js 15, React 19, TypeScript
- Tailwind CSS 4
- MongoDB
- NextAuth.js with Google OAuth
- EmailJS
- OpenAI-compatible chat API
- Razorpay
- YouTube public channel feed

## Features

- Responsive marketing and education pages
- Google authentication
- MongoDB-backed enquiries and account activity
- EmailJS enquiry notifications
- OpenAI-backed website assistant with request and rate limits
- Razorpay course checkout, signature verification, and payment webhooks
- Latest YouTube Short feed with a 15-minute cache
- SEO metadata, canonical URLs, sitemap, robots, and structured data

## Requirements

- Node.js 18.18 or newer
- npm
- MongoDB database
- Google OAuth credentials
- EmailJS account
- OpenAI API key
- Razorpay account for course payments

## Local development

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

Restart the development server after changing environment variables.

## Environment configuration

Copy [`.env.example`](./.env.example) and provide environment-specific values.

| Variable | Scope | Required | Purpose |
| --- | --- | --- | --- |
| `MONGODB_URI` | Server | Yes | MongoDB connection string |
| `MONGODB_DB` | Server | No | Database name; defaults to `gupta_investment_zone` |
| `GOOGLE_CLIENT_ID` | Server | Yes | Google OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | Server | Yes | Google OAuth client secret |
| `NEXTAUTH_SECRET` or `AUTH_SECRET` | Server | Yes | Session signing secret |
| `NEXTAUTH_URL` | Server | Recommended | Canonical application origin |
| `EMAILJS_SERVICE_ID` | Server | For enquiries | EmailJS service ID |
| `EMAILJS_TEMPLATE_ID` | Server | For enquiries | EmailJS template ID |
| `EMAILJS_PUBLIC_KEY` | Server | For enquiries | EmailJS public key |
| `EMAILJS_PRIVATE_KEY` | Server | For enquiries | EmailJS private key |
| `OPENAI_API_KEY` | Server | For chat | OpenAI API key |
| `OPENAI_MODEL` | Server | No | Model name; defaults to `gpt-4o-mini` |
| `RAZORPAY_KEY_ID` | Server | For payments | Razorpay public key ID |
| `RAZORPAY_KEY_SECRET` | Server | For payments | Razorpay secret key |
| `RAZORPAY_WEBHOOK_SECRET` | Server | For payments | Razorpay webhook signing secret |

Never commit secrets or use `NEXT_PUBLIC_*` variables for credentials.

Generate a session secret:

```bash
openssl rand -base64 32
```

### Google OAuth

Register the following callback URL for local development:

```text
http://localhost:3000/api/auth/callback/google
```

Add the production equivalent to the Google OAuth client:

```text
https://<production-domain>/api/auth/callback/google
```

Set `NEXTAUTH_URL` to the public origin in production.

### MongoDB

Use a least-privilege database user and an Atlas URI appropriate for the deployment
network. For serverless hosting, configure MongoDB IP/network access for the platform's
outbound network and avoid broad public allowlists where private networking is available.
The application caches one MongoDB client per warm runtime.

### Razorpay

Configure the webhook endpoint:

```text
https://gupta-investment-zone.vercel.app/api/razorpay/webhook
```

Subscribe to `payment.captured` and set `RAZORPAY_WEBHOOK_SECRET` to the signing secret
generated for that endpoint.

## Data and integrations

| Collection / integration | Behavior |
| --- | --- |
| `contact_enquiries` | Stores validated contact submissions, including phone and submission time |
| `users` | Upserts Google profile details; persistence failure does not block sign-in |
| `course_payments` | Records pending, paid, and expired Razorpay course orders |
| `account_open_clicks` | Records account-opening link activity |
| EmailJS | Sends contact notifications; failed delivery does not delete the saved enquiry |
| OpenAI | Generates chat responses from server-side business context; transcripts are not stored |
| YouTube | Loads the configured channel feed; no API key is required |

The chat API limits requests in memory per process. Limits are not shared across
serverless instances or nodes. Configure provider spend limits and alerts for OpenAI,
and configure rate protection at the hosting or proxy layer for production traffic.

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
4. Configure MongoDB network access for the deployment.
5. Configure and activate the Razorpay webhook.
6. Run `npm run lint && npm run build`.
7. Deploy and verify authentication, enquiry delivery, chat, payments, and account links.

No checkout or authentication secrets should be bundled into client code. Payment access
is determined by server-side signed session and MongoDB course-payment records.

## Project layout

| Path | Responsibility |
| --- | --- |
| `src/app/` | Pages, layouts, metadata, and API routes |
| `src/components/` | Shared UI and interactive components |
| `src/data/siteConfig.ts` | Business contacts, social links, videos, and account URL |
| `src/lib/auth.ts` | Authentication configuration |
| `src/lib/mongodb.ts` | MongoDB connection management |
| `src/lib/course-plans.ts` | Course offerings and fixed prices |
| `src/lib/course-payments.ts` | Course payment persistence |
| `src/lib/razorpay.ts` | Razorpay order and verification helpers |
| `src/app/api/course/` | Checkout, verification, and webhook routes |

