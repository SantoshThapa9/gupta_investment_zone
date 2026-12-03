# Gupta Investment Zone

**A digital-first experience for discovering investment tools, learning about markets, and connecting with local guidance.**

Based in Jamshedpur, Gupta Investment Zone helps visitors take the next step toward opening an Angel One account. Eligibility and service availability are subject to Angel One's requirements.

## Built for business growth

- **Turn interest into action:** clear account-opening calls to action and an easy-to-use enquiry form.
- **Build trust:** useful market information, video content, FAQs, and a business presence across four social channels.
- **Stay connected:** contact enquiries capture name, email, phone number, and message, then save them in MongoDB and notify the team through EmailJS.
- **Answer questions:** a website assistant uses approved site information to respond to visitors.
- **Reach more people:** responsive layouts, search metadata, and the latest YouTube Short support discovery across devices.

## Technology

Next.js 15 · React 19 · TypeScript · Tailwind CSS 4 · MongoDB · OpenAI · Google OAuth · EmailJS

## Run locally

**Requirements:** Node.js 18.18+ and npm.

```bash
git clone <repository-url>
cd gupta-investment-zone
npm install
```

Create `.env.local` in the project root:

```env
EMAILJS_SERVICE_ID=your_service_id
EMAILJS_TEMPLATE_ID=your_template_id
EMAILJS_PUBLIC_KEY=your_public_key
EMAILJS_PRIVATE_KEY=your_private_key

MONGODB_URI=your_mongodb_connection_string
MONGODB_DB=gupta_investment_zone
OPENAI_API_KEY=your_openai_api_key
GOOGLE_CLIENT_ID=your_google_oauth_client_id
GOOGLE_CLIENT_SECRET=your_google_oauth_client_secret
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your_random_auth_secret

RAZORPAY_KEY_ID=rzp_test_replace_with_your_key_id
RAZORPAY_KEY_SECRET=replace_with_your_key_secret
RAZORPAY_WEBHOOK_SECRET=replace_with_your_webhook_secret
```

An example environment file is available in [`.env.example`](./.env.example). Replace the sample Razorpay values with keys from your Razorpay dashboard. Configure a webhook to `https://your-domain/api/course/webhook` and subscribe to the `payment.captured` event; use its webhook secret for `RAZORPAY_WEBHOOK_SECRET`. `MONGODB_DB` is optional (defaults to `gupta_investment_zone`), and `OPENAI_MODEL` is optional (defaults to `gpt-4o-mini`). Keep secrets server-side; never expose them as `NEXT_PUBLIC_*` variables. Restart the dev server after changing environment variables.

In Google Cloud Console, allow this redirect URI for local development:

```text
http://localhost:3000/api/auth/callback/google
```

Start the app:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Business and data flow

- **Enquiries:** `/api/contact` saves each form submission—including phone number and submission time—to `contact_enquiries`, then sends an EmailJS notification. If notification delivery fails, the saved enquiry is retained. Add `{{phone}}` to the EmailJS template to include the number in the email.
- **Google sign-in:** user profile details are upserted into the `users` collection. Sessions use signed JWT cookies.
- **Course payments:** `/course` requires Google sign-in. Basic (₹5,000) and Advanced (₹20,000) purchases are one-time payments with lifetime access. The server creates fixed-amount Razorpay orders, confirms the order signature and captured payment with Razorpay, and stores course access in MongoDB's `course_payments` collection. The signed `payment.captured` webhook is a second confirmation path.
- **Chat assistant:** requests use the server-side OpenAI API with business facts and `siteConfig` provided in the chat API prompt. Chat transcripts and rate-limit data are not stored in MongoDB. The API requires a same-origin request, caps request size and message history, and applies in-memory per-process visitor and IP limits (5/minute and 40/day per visitor; 20/minute and 100/day per IP). These limits are not shared across server instances. Ensure your hosting proxy sets a trustworthy client IP in `x-real-ip` or `x-forwarded-for`; also configure OpenAI spend limits and alerts.
- **Account links:** point directly to Angel One; account-link clicks are not tracked or stored.
- **Latest Short:** loaded from the configured channel's public YouTube feed and cached for 15 minutes; no YouTube API key is needed.

The site informs visitors that contact details and enquiries are stored, and that Google profile details are stored when they sign in. Do not send financial credentials or account passwords through the contact form.

Example contact request:

```bash
curl -X POST http://localhost:3000/api/contact \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","phone":"+91 98765 43210","message":"I want to open a demat account"}'
```

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run lint` | Check code with ESLint |
| `npm run build` | Create a production build |
| `npm run start` | Run the production build |

## Customize

- Business details, contact links, social channels, account-opening URL, and video settings: `src/data/siteConfig.ts`
- Homepage content and conversion flow: `src/app/page.tsx`
- Chatbot greeting and suggested questions: `src/components/Chatbot.tsx`; business facts: `src/app/api/chat/route.ts`
- SEO metadata and structured data: `src/app/layout.tsx` and `src/app/page.tsx`
- Contact, chat, and authentication APIs: `src/app/api/`
- Course plans, payment verification, and course access: `src/lib/course-plans.ts`, `src/app/api/course/`, and `src/app/course/page.tsx`

## Deploy

Deploy to any platform that supports Next.js. Add the environment variables above to the hosting provider, set `NEXTAUTH_URL` to the production origin, and add the production callback URI to Google Cloud Console:

```text
https://your-production-domain/api/auth/callback/google
```

Before launch, run `npm run build` and verify contact submission, EmailJS delivery, Google sign-in, the assistant, and account-opening links. The current production URL used in site metadata is [gupta-investment-zone.vercel.app](https://gupta-investment-zone.vercel.app/).

