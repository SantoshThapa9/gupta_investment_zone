import type { Metadata } from "next";
import Link from "next/link";

const pageTitle = "Trading Basics: Orders, Costs and Risks Explained";
const pageDescription =
  "A beginner-friendly guide to stock trading in India: market and limit orders, delivery and intraday trades, charges, and trading risks.";
const pageUrl = "https://gupta-investment-zone.vercel.app/learn/trading-basics";
const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Article",
      "@id": `${pageUrl}#article`,
      headline: pageTitle,
      description: pageDescription,
      inLanguage: "en-IN",
      author: {
        "@id": "https://gupta-investment-zone.vercel.app/#organization",
      },
      publisher: {
        "@id": "https://gupta-investment-zone.vercel.app/#organization",
      },
      mainEntityOfPage: pageUrl,
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://gupta-investment-zone.vercel.app/" },
        { "@type": "ListItem", position: 2, name: "Trading basics", item: pageUrl },
      ],
    },
  ],
};

export const metadata: Metadata = {
  title: pageTitle,
  description: pageDescription,
  alternates: {
    canonical: "/learn/trading-basics",
  },
  openGraph: {
    type: "article",
    title: pageTitle,
    description: pageDescription,
    url: "/learn/trading-basics",
    siteName: "Gupta Investment Zone",
    locale: "en_IN",
    images: [{ url: "/darkLogo.png", alt: "Gupta Investment Zone" }],
  },
  twitter: {
    card: "summary_large_image",
    title: pageTitle,
    description: pageDescription,
    images: ["/darkLogo.png"],
  },
};

export default function TradingBasicsPage() {
  return (
    <main className="mx-auto max-w-4xl px-5 py-14 sm:px-8 sm:py-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />
      <nav aria-label="Breadcrumb" className="mb-8 text-sm text-foreground/60">
        <Link href="/" className="hover:text-primary">Home</Link>
        <span aria-hidden="true"> / </span>
        <span>Trading basics</span>
      </nav>

      <article>
        <header className="mb-12">
          <p className="section-kicker"><span>LEARN</span> TRADING FOUNDATIONS</p>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">
            Trading basics: orders, costs, and risks
          </h1>
          <p className="mt-6 text-lg leading-8 text-foreground/70">
            Trading means buying and selling financial securities through a
            broker and an exchange. Learn what common order instructions mean,
            how delivery differs from intraday trading, and why execution,
            costs, and risk matter. This guide is educational—not a trading
            strategy or a recommendation.
          </p>
        </header>

        <div className="space-y-10 text-base leading-7 text-foreground/75">
          <section aria-labelledby="investing-vs-trading">
            <h2 id="investing-vs-trading" className="text-2xl font-semibold text-foreground">
              Investing and trading are different activities
            </h2>
            <p className="mt-3">
              Investing generally involves holding assets with a longer-term
              view, while trading usually involves buying and selling over
              shorter periods. Neither approach guarantees a gain. Shorter
              time horizons can expose a trader to rapid price changes,
              execution uncertainty, and frequent transaction costs.
            </p>
          </section>

          <section aria-labelledby="common-order-types">
            <h2 id="common-order-types" className="text-2xl font-semibold text-foreground">
              Common stock order types
            </h2>
            <dl className="mt-4 space-y-4">
              <div>
                <dt className="font-semibold text-foreground">Market order</dt>
                <dd>An instruction to buy or sell at the best available price. The final execution price can differ from the price you saw when placing the order, especially in a fast-moving or less liquid market.</dd>
              </div>
              <div>
                <dt className="font-semibold text-foreground">Limit order</dt>
                <dd>An instruction to buy at or below a specified price, or sell at or above one. The order may not execute if the market does not reach the limit price.</dd>
              </div>
              <div>
                <dt className="font-semibold text-foreground">Stop-loss or trigger order</dt>
                <dd>An order that becomes active after a specified trigger condition, depending on the product and broker&apos;s order rules. A trigger does not guarantee execution at the trigger price or prevent losses.</dd>
              </div>
            </dl>
            <p className="mt-3">
              Availability, names, and behaviour of order types may vary by
              exchange, product, and broker. Review the current order
              descriptions in the platform before using them.
            </p>
          </section>

          <section aria-labelledby="delivery-intraday">
            <h2 id="delivery-intraday" className="text-2xl font-semibold text-foreground">
              Delivery and intraday trading
            </h2>
            <p className="mt-3">
              In a delivery transaction, securities bought may be credited to
              a demat account after settlement, subject to the applicable
              process. Intraday trading refers to positions opened and closed
              within the same trading session under the broker&apos;s product
              rules. If an intraday position is not closed as required, the
              broker may handle it under its stated policies.
            </p>
            <p className="mt-3">
              Product features, settlement timelines, and square-off policies
              can change. Confirm the latest details with the broker and
              exchange rather than relying on general examples.
            </p>
          </section>

          <section aria-labelledby="costs-and-risk">
            <h2 id="costs-and-risk" className="text-2xl font-semibold text-foreground">
              Account for costs and trading risks
            </h2>
            <p className="mt-3">
              A trade&apos;s result can be affected by brokerage, exchange and
              regulatory charges, taxes, bid-ask spreads, and price movement.
              Frequent trading can add costs. Leverage or margin can magnify
              both gains and losses and may result in losses beyond the amount
              initially expected, according to product terms.
            </p>
            <ul className="mt-4 list-disc space-y-3 pl-6">
              <li>Read the broker&apos;s current tariff, product terms, and risk disclosures before placing an order.</li>
              <li>Understand what could happen if an order only partially executes or does not execute.</li>
              <li>Never treat a market view, social media post, or past return as a promise of future performance.</li>
              <li>Keep account passwords, PINs, and one-time passwords private; use official support channels.</li>
            </ul>
          </section>

          <section aria-labelledby="learn-more-trading">
            <h2 id="learn-more-trading" className="text-2xl font-semibold text-foreground">
              Learn from reliable sources
            </h2>
            <p className="mt-3">
              Start with investor education and risk resources from{" "}
              <a
                href="https://investor.sebi.gov.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary underline underline-offset-4"
              >
                SEBI
              </a>{" "}
              and the{" "}
              <a
                href="https://www.nseindia.com/learn"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary underline underline-offset-4"
              >
                National Stock Exchange
              </a>
              . For an introduction to exchanges, shares, and demat accounts,
              read our{" "}
              <Link
                href="/learn/stock-market-basics"
                className="text-primary underline underline-offset-4"
              >
                stock market basics guide
              </Link>
              .
            </p>
          </section>
        </div>

        <aside className="mt-12 rounded-2xl border border-foreground/10 p-6">
          <h2 className="text-xl font-semibold">Need help understanding the account-opening process?</h2>
          <p className="mt-2 text-sm leading-6 text-foreground/70">
            Gupta Investment Zone offers general guidance on the Angel One
            application process. Account availability and terms are determined
            by Angel One.
          </p>
          <Link
            href="/#contact"
            className="mt-4 inline-flex text-sm font-medium text-primary underline underline-offset-4"
          >
            Contact Gupta Investment Zone
          </Link>
        </aside>

        <p className="mt-8 text-xs leading-5 text-foreground/55">
          This page is for general educational purposes only. It is not
          investment, legal, tax, or financial advice, and it does not consider
          your objectives or financial circumstances. Investments are subject
          to market risks; read all relevant documents carefully.
        </p>
      </article>
    </main>
  );
}
