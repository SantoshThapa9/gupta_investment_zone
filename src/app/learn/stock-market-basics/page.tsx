import type { Metadata } from "next";
import Link from "next/link";

const pageTitle = "Stock Market Basics: A Beginner's Guide for India";
const pageDescription =
  "Learn how India's stock market works, what shares, exchanges, indices and demat accounts are, and the risks to understand before investing.";
const pageUrl =
  "https://gupta-investment-zone.vercel.app/learn/stock-market-basics";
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
        { "@type": "ListItem", position: 2, name: "Stock market basics", item: pageUrl },
      ],
    },
  ],
};

export const metadata: Metadata = {
  title: pageTitle,
  description: pageDescription,
  alternates: {
    canonical: "/learn/stock-market-basics",
  },
  openGraph: {
    type: "article",
    title: pageTitle,
    description: pageDescription,
    url: "/learn/stock-market-basics",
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

export default function StockMarketBasicsPage() {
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
        <span>Stock market basics</span>
      </nav>

      <article>
        <header className="mb-12">
          <p className="section-kicker"><span>LEARN</span> INVESTING FOUNDATIONS</p>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">
            Stock market basics: a beginner&apos;s guide to India
          </h1>
          <p className="mt-6 text-lg leading-8 text-foreground/70">
            The stock market is one way companies raise capital and investors
            buy or sell ownership shares. This guide explains the main terms
            and processes so you can continue learning with a clearer
            foundation. It is educational information, not a recommendation to
            buy or sell any security.
          </p>
        </header>

        <div className="space-y-10 text-base leading-7 text-foreground/75">
          <section aria-labelledby="what-is-a-stock-market">
            <h2 id="what-is-a-stock-market" className="text-2xl font-semibold text-foreground">
              What is a stock market?
            </h2>
            <p className="mt-3">
              A stock market is a regulated marketplace where eligible
              securities, including company shares, can be bought and sold.
              In India, the National Stock Exchange (NSE) and BSE are two
              recognised stock exchanges. Prices can move up or down as orders
              meet and as participants respond to company, economic, and
              market information.
            </p>
            <p className="mt-3">
              A share represents a unit of ownership in a company. Owning a
              share does not guarantee a profit or a dividend; the value may
              fall, and you may receive less than you invested.
            </p>
          </section>

          <section aria-labelledby="market-terms">
            <h2 id="market-terms" className="text-2xl font-semibold text-foreground">
              Key stock market terms
            </h2>
            <dl className="mt-4 space-y-4">
              <div>
                <dt className="font-semibold text-foreground">Stock exchange</dt>
                <dd>A regulated venue that provides the systems and rules for trading listed securities.</dd>
              </div>
              <div>
                <dt className="font-semibold text-foreground">Stock market index</dt>
                <dd>A measure that tracks a selected group of securities. An index is not the same as a guaranteed return or a complete picture of every listed company.</dd>
              </div>
              <div>
                <dt className="font-semibold text-foreground">Demat account</dt>
                <dd>An account used to hold securities in electronic form. A trading account is used to place buy and sell orders through a broker.</dd>
              </div>
              <div>
                <dt className="font-semibold text-foreground">Broker</dt>
                <dd>A registered intermediary that provides access to exchange trading systems, subject to applicable rules and account terms.</dd>
              </div>
            </dl>
          </section>

          <section aria-labelledby="how-a-trade-works">
            <h2 id="how-a-trade-works" className="text-2xl font-semibold text-foreground">
              How does a stock trade work?
            </h2>
            <ol className="mt-4 list-decimal space-y-3 pl-6">
              <li>You place an order through a broker using a trading account.</li>
              <li>The exchange matches compatible buy and sell orders according to its rules and available prices.</li>
              <li>After a successful match, the transaction goes through clearing and settlement. Securities are credited to or debited from the relevant demat account according to the settlement process.</li>
            </ol>
            <p className="mt-3">
              Order execution, settlement timing, and applicable charges depend
              on the security, product, broker, and current exchange rules.
              Check official documents and your broker&apos;s current terms.
            </p>
          </section>

          <section aria-labelledby="risks-to-understand">
            <h2 id="risks-to-understand" className="text-2xl font-semibold text-foreground">
              Risks to understand before investing
            </h2>
            <ul className="mt-4 list-disc space-y-3 pl-6">
              <li>Market prices can fall, and you can lose some or all of the money invested.</li>
              <li>Past performance and market commentary do not reliably predict future results.</li>
              <li>Charges, taxes, liquidity, company-specific events, and volatility can affect outcomes.</li>
              <li>Do not share passwords, PINs, or one-time passwords, and verify communications through official channels.</li>
            </ul>
          </section>

          <section aria-labelledby="continue-learning">
            <h2 id="continue-learning" className="text-2xl font-semibold text-foreground">
              Continue learning from official sources
            </h2>
            <p className="mt-3">
              Read investor education and risk information from{" "}
              <a
                href="https://investor.sebi.gov.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary underline underline-offset-4"
              >
                SEBI&apos;s investor education portal
              </a>{" "}
              and explore market education from the{" "}
              <a
                href="https://www.nseindia.com/learn"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary underline underline-offset-4"
              >
                National Stock Exchange
              </a>
              . To understand order types and trading terms, read our{" "}
              <Link
                href="/learn/trading-basics"
                className="text-primary underline underline-offset-4"
              >
                trading basics guide
              </Link>
              .
            </p>
          </section>
        </div>

        <aside className="mt-12 rounded-2xl border border-foreground/10 p-6">
          <h2 className="text-xl font-semibold">Want to understand demat account steps?</h2>
          <p className="mt-2 text-sm leading-6 text-foreground/70">
            Gupta Investment Zone is based in Jamshedpur and provides general
            guidance on the Angel One application process. Account opening is
            subject to Angel One&apos;s eligibility requirements, terms, and
            service availability.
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
