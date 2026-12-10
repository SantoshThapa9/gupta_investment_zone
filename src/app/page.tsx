import Link from "next/link";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  BookOpen,
  Check,
  Facebook,
  Instagram,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  Shield,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Youtube,
  type LucideIcon,
} from "lucide-react";
import SignatureVideo from "@/components/SignatureVideo";
import OfficeMap from "@/components/OfficeMap";
import ContactForm from "@/components/ContactForm";
import LatestYoutubeShort from "@/components/LatestYoutubeShort";
import Reveal from "@/components/Reveal";
import {
  accountOpeningHref,
  courseAppUrl,
  siteConfig,
  socialLinks,
} from "@/data/siteConfig";

const socialIcons: Record<string, LucideIcon> = {
  Instagram,
  Facebook,
  YouTube: Youtube,
  Telegram: Send,
};

const socialDescriptions: Record<string, string> = {
  Instagram: "Daily market updates and bite-sized insights.",
  Facebook: "News, announcements, and community updates.",
  YouTube: "Subscribe for market explainers and new videos.",
  Telegram: "Join for market signals and timely updates.",
};

const benefits = [
  {
    icon: TrendingUp,
    number: "01",
    title: "Angel One demat account",
    description:
      "Understand the online application and digital KYC steps before starting your account application.",
  },
  {
    icon: BarChart3,
    number: "02",
    title: "Trading platform and tools",
    description:
      "Explore Angel One's trading platform, charts, market data, and tools, subject to availability.",
  },
  {
    icon: ShieldCheck,
    number: "03",
    title: "Brokerage and charges",
    description:
      "Review Angel One's current brokerage schedule and applicable account charges before applying.",
  },
  {
    icon: MessageCircle,
    number: "04",
    title: "Investor education",
    description:
      "Get general information about stock market concepts, platform features, and investing risks.",
  },
];

const steps = [
  "Start your account application",
  "Complete digital KYC",
  "Get ready to explore the markets",
];

const principles = [
  {
    icon: BarChart3,
    title: "Access to Angel One",
    description:
      "Explore the trading platform, products, and tools offered by our authorized partner.",
  },
  {
    icon: MessageCircle,
    title: "A person to ask",
    description:
      "Get help understanding the account-opening process and where to find support.",
  },
  {
    icon: Shield,
    title: "Your decisions, informed",
    description:
      "Learn about the process and risks, then make choices that fit your own situation.",
  },
];

const faqs = [
  {
    question: "What is Gupta Investment Zone?",
    answer:
      "Gupta Investment Zone is an authorized Angel One partner based in Jamshedpur. We offer online guidance to people wherever they are, helping them understand the demat account application process and Angel One's platform. Account availability depends on Angel One's eligibility requirements and service areas.",
  },
  {
    question: "How do I open an Angel One demat account?",
    answer:
      "Use the account-opening link to start Angel One's online application, complete the requested KYC steps, and review the current account terms and charges. Verification and account activation are handled by Angel One.",
  },
  {
    question: "Can you provide stock market tips or guarantee returns?",
    answer:
      "No. Market updates and educational content are for general information only, not personalized investment advice or a promise of returns. Investments are subject to market risks.",
  },
  {
    question: "Where is the Gupta Investment Zone office?",
    answer:
      "Our office is in Dimna, Mango, Jamshedpur, Jharkhand. Use the interactive map and directions link below to find the location.",
  },
];

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://gupta-investment-zone.vercel.app/#organization",
      name: "Gupta Investment Zone",
      url: "https://gupta-investment-zone.vercel.app/",
      logo: "https://gupta-investment-zone.vercel.app/logo.png",
      description:
        "Trusted by 1,000+ active users, Gupta Investment Zone is a Jamshedpur-based authorized Angel One partner offering online demat account guidance and investor education. Account availability depends on Angel One's eligibility requirements and service areas.",
      telephone: siteConfig.contactNumber,
      email: siteConfig.officialGmail,
      address: {
        "@type": "PostalAddress",
        addressLocality: "Mango, Jamshedpur",
        addressRegion: "Jharkhand",
        addressCountry: "IN",
      },
      sameAs: socialLinks.map(({ href }) => href),
    },
    {
      "@type": "WebSite",
      "@id": "https://gupta-investment-zone.vercel.app/#website",
      name: "Gupta Investment Zone",
      url: "https://gupta-investment-zone.vercel.app/",
      inLanguage: "en-IN",
      publisher: {
        "@id": "https://gupta-investment-zone.vercel.app/#organization",
      },
    },
  ],
};

const sectionWrap =
  "mx-auto w-[min(1120px,calc(100%_-_64px))] max-[640px]:w-[min(calc(100%_-_40px),460px)]";
const sectionKicker =
  "flex items-center gap-2.5 text-[10px] font-bold uppercase tracking-[.14em] text-muted";
const sectionKickerNumber = "text-[9px] text-[#788f70]";
const largeHeading =
  "m-0 text-[clamp(34px,4vw,48px)] font-medium leading-[1.1] tracking-[-.055em]";
const primaryButton =
  "inline-flex items-center justify-center gap-[15px] rounded-[4px] bg-[#c1d5ac] px-[18px] py-[14px] text-xs font-[650] text-[#14251b] shadow-[0_7px_20px_rgba(0,0,0,.1)] transition-[transform,box-shadow,background] duration-300 hover:-translate-y-[3px] hover:shadow-[0_13px_28px_rgba(0,0,0,.2)]";
const heroPrimaryButton = `${primaryButton} rounded-full px-[21px]`;
const underlinedLink =
  "group inline-flex w-fit items-center gap-[9px] border-b border-[#94a68d] pb-[7px] text-xs font-semibold text-ink";

export default function Home() {
  return (
    <main className="overflow-x-clip bg-paper text-ink">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(organizationJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <section
        id="home"
        className="relative isolate min-h-[calc(100svh-77px)] scroll-mt-[100px] overflow-hidden bg-[#192f27] text-[#f4f3e9] max-[800px]:min-h-0"
      >
        <div
          className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_82%_45%,rgba(119,158,109,0.18),transparent_38%)]"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 -z-10 bg-[linear-gradient(rgba(225,236,218,.12)_1px,transparent_1px),linear-gradient(90deg,rgba(225,236,218,.12)_1px,transparent_1px)] bg-[size:58px_58px] opacity-[.14] [mask-image:linear-gradient(90deg,transparent_1%,#000_65%)]"
          aria-hidden="true"
        />
        <div
          className={`${sectionWrap} mx-auto grid min-h-[calc(100svh-117px)] grid-cols-2 items-center gap-12 pt-[82px] pb-[68px] max-[800px]:min-h-0 max-[800px]:grid-cols-1 max-[800px]:gap-2 max-[800px]:pt-[61px] max-[800px]:pb-[67px]`}
        >
          <Reveal className="relative z-[1]" delay={0.05}>
            <div className="flex w-fit items-center gap-2.5 rounded-full border border-[rgba(216,233,207,.22)] bg-white/[.035] px-[13px] py-2.5 text-[10px] font-bold uppercase tracking-[.14em] text-[#d6e0d1]">
              <span className="size-[7px] shrink-0 rounded-full bg-[#b7d69e] shadow-[0_0_0_4px_rgba(183,214,158,.13)]" />
              Jamshedpur-based · Online guidance wherever you are
            </div>
            <h1 className="home-hero-title mt-[29px] mb-[18px] text-[clamp(48px,5.2vw,70px)] font-medium leading-[.99] tracking-[-.075em] max-[800px]:text-[clamp(47px,8vw,65px)] max-[640px]:mt-6 max-[640px]:text-[clamp(36px,11vw,56px)]">
              <span className="mb-[13px] block text-[11px] font-bold not-italic leading-[1.4] tracking-[.16em] text-[#d6e0d1] uppercase">
                Gupta Investment Zone
              </span>
              Open an account
              <br />
              <span className="font-normal text-[#b4cf9f] italic tracking-[-.07em]">
                learn with clarity.
              </span>
            </h1>
            <p className="home-hero-description max-w-[430px] text-[15px] leading-[1.8] text-[rgba(242,242,229,.7)] max-[640px]:max-w-[380px] max-[640px]:text-[13px]">
              Based in Jamshedpur, we help people online understand Angel One
              account opening, trading tools, and investor education. Account
              availability depends on Angel One&apos;s eligibility requirements
              and service areas.
            </p>
            <div className="home-hero-actions mt-[30px] flex flex-wrap items-center gap-[25px] max-[640px]:mt-[23px] max-[640px]:gap-[18px]">
              <a href={accountOpeningHref} className={heroPrimaryButton}>
                Open a demat account <ArrowUpRight size={17} />
              </a>
              <Link
                href={courseAppUrl}
                className="group inline-flex items-center gap-[9px] text-xs font-semibold text-[#e9eee2]"
              >
                Explore courses{" "}
                <ArrowRight
                  size={16}
                  className="transition-transform group-hover:translate-x-1"
                />
              </Link>
            </div>
            <div className="home-hero-trust mt-[42px] flex flex-wrap items-center gap-[13px] text-[10px] text-[rgba(241,241,229,.62)] max-[640px]:mt-7">
              <span className="grid size-[34px] shrink-0 place-items-center rounded-full border border-[rgba(216,233,207,.25)] bg-white/[.07] text-[#c3d6af]">
                <ShieldCheck size={16} />
              </span>
              <div>
                <strong className="mb-1 block text-[11px] font-semibold text-[#f0f3e8]">
                  Authorized Angel One partner.
                </strong>
                <span className="block">Online guidance wherever you are.</span>
              </div>
              <span
                className="mx-1 h-[30px] w-px bg-[rgba(216,233,207,.22)] max-[800px]:hidden"
                aria-hidden="true"
              />
              <div className="max-[640px]:pl-[47px]">
                <strong className="mb-1 block text-[15px] font-semibold tracking-[-.03em] text-[#c6dfaf]">
                  1,000+
                </strong>
                <span className="block text-[rgba(241,241,229,.68)]">
                  active, trusted users
                </span>
              </div>
            </div>
          </Reveal>

          <Reveal
            className="relative grid min-h-[430px] place-items-center [perspective:1000px] max-[800px]:min-h-[380px] max-[640px]:min-h-[325px]"
            aria-label="Illustration of a rising investment chart"
            fade
            delay={0.18}
          >
            <div className="absolute size-[360px] rounded-full bg-[radial-gradient(circle,rgba(135,174,123,.2),transparent_68%)] blur-[7px] max-[640px]:size-[270px]" />
            <div className="absolute size-[390px] rounded-full border border-[rgba(215,234,205,.14)] [transform:rotateX(68deg)_rotateZ(-20deg)] max-[640px]:size-[300px]" />
            <div className="absolute size-[320px] rounded-full border border-[rgba(215,234,205,.1)] [transform:rotateX(68deg)_rotateZ(35deg)] max-[640px]:size-[245px]" />
            <div className="relative z-[1] w-full max-w-[410px] animate-card-float rounded-xl border border-[rgba(244,246,232,.24)] bg-[linear-gradient(145deg,rgba(246,248,237,.15),rgba(235,239,226,.055))] p-[23px] pt-[23px] pb-[17px] shadow-[18px_30px_60px_rgba(0,0,0,.22),inset_0_1px_0_rgba(255,255,255,.14)] backdrop-blur-2xl [transform:rotateY(-9deg)_rotateX(4deg)] [transition:transform_.5s_cubic-bezier(.2,.8,.2,1),box-shadow_.5s_ease] hover:shadow-[24px_40px_70px_rgba(0,0,0,.3),inset_0_1px_0_rgba(255,255,255,.18)] hover:[transform:rotateY(0deg)_rotateX(0deg)_translateY(-8px)] motion-reduce:animate-none max-[640px]:w-[88%] max-[640px]:p-[19px] max-[640px]:pb-[15px]">
              <div className="flex items-center justify-between">
                <div>
                  <span className="mb-[7px] block text-[8px] tracking-[.11em] text-[rgba(236,241,226,.55)]">
                    YOUR NEXT CHAPTER
                  </span>
                  <strong className="block text-[13px] font-semibold">
                    Starts with a step
                  </strong>
                </div>
                <span className="grid size-[37px] place-items-center rounded-[9px] border border-[rgba(223,239,212,.2)] bg-[rgba(200,221,175,.1)] text-[#c7dda9]">
                  <TrendingUp size={19} />
                </span>
              </div>
              <div className="relative my-[18px] mb-3 h-[170px] overflow-hidden border-b border-[rgba(236,241,226,.12)] bg-[repeating-linear-gradient(to_bottom,transparent_0,transparent_41px,rgba(236,241,226,.09)_42px,transparent_43px)] pl-11 max-[640px]:h-[138px]">
                <div
                  className="absolute inset-[6px_auto_10px_0] flex flex-col justify-between text-[7px] tracking-[.11em] text-[rgba(236,241,226,.55)]"
                  aria-hidden="true"
                >
                  <span>GROW</span>
                  <span>LEARN</span>
                  <span>BEGIN</span>
                </div>
                <svg
                  className="h-full w-full overflow-visible"
                  viewBox="0 0 360 150"
                  role="img"
                  aria-label="An illustrative upward trend line"
                >
                  <defs>
                    <linearGradient id="chartFill" x1="0" x2="0" y1="0" y2="1">
                      <stop offset="0%" stopColor="#9bca9a" stopOpacity=".4" />
                      <stop offset="100%" stopColor="#9bca9a" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M0 128 C28 120 34 100 63 108 S101 88 126 95 S157 73 188 81 S222 58 247 68 S282 39 306 48 S340 26 360 19 V150 H0Z"
                    fill="url(#chartFill)"
                  />
                  <path
                    d="M0 128 C28 120 34 100 63 108 S101 88 126 95 S157 73 188 81 S222 58 247 68 S282 39 306 48 S340 26 360 19"
                    fill="none"
                    stroke="#bce4ae"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                  <circle cx="306" cy="48" r="5" fill="#d2edc7" />
                </svg>
              </div>
              <div className="flex items-center justify-between text-[8px] tracking-[.08em] text-[rgba(236,241,226,.55)]">
                <span className="flex items-center gap-2">
                  <span className="size-[6px] shrink-0 rounded-full bg-[#b7d69e] shadow-[0_0_0_4px_rgba(183,214,158,.13)]" />
                  YOUR PACE. YOUR PLAN.
                </span>
                <ArrowUpRight size={17} />
              </div>
            </div>
            <div className="absolute top-8 right-[-14px] z-[2] flex items-center gap-2.5 rounded-lg border border-[rgba(246,246,235,.2)] bg-[rgba(37,61,48,.86)] py-3 px-3.5 pl-[11px] text-[#f2f1e8] shadow-[0_14px_32px_rgba(0,0,0,.17)] backdrop-blur-xl [transform:rotate(2deg)] transition-transform duration-300 hover:-translate-y-[5px] hover:rotate-0 max-[800px]:right-[-8px] max-[640px]:top-[14px] max-[640px]:right-[-3px] max-[640px]:p-[9px]">
              <span className="grid size-8 place-items-center rounded-[9px] border border-[rgba(223,239,212,.2)] bg-[rgba(200,221,175,.1)] text-[#c7dda9]">
                <Sparkles size={16} />
              </span>
              <span>
                <strong className="block text-[10px] font-semibold">
                  Start where you are
                </strong>
                <small className="mt-1 block text-[8px] text-[rgba(242,241,232,.62)]">
                  Every investor begins somewhere
                </small>
              </span>
            </div>
            <div className="absolute bottom-[47px] left-[-14px] z-[2] flex items-center gap-2.5 rounded-lg border border-[rgba(246,246,235,.2)] bg-[rgba(37,61,48,.86)] py-3 px-3.5 pl-[11px] text-[#f2f1e8] shadow-[0_14px_32px_rgba(0,0,0,.17)] backdrop-blur-xl [transform:rotate(-2deg)] transition-transform duration-300 hover:-translate-y-[5px] hover:rotate-0 max-[800px]:left-[-8px] max-[640px]:bottom-[30px] max-[640px]:left-[-3px] max-[640px]:p-[9px]">
              <span className="grid size-8 place-items-center rounded-[9px] border border-[rgba(223,239,212,.2)] bg-[rgba(200,221,175,.1)] text-[#c7dda9]">
                <ShieldCheck size={17} />
              </span>
              <span>
                <strong className="block text-[10px] font-semibold">
                  Guidance that feels human
                </strong>
                <small className="mt-1 block text-[8px] text-[rgba(242,241,232,.62)]">
                  Real support, whenever you need it
                </small>
              </span>
            </div>
            <span className="absolute right-[6px] bottom-[5px] flex items-center gap-2 text-[8px] tracking-[.11em] text-[rgba(236,241,226,.55)] max-[640px]:right-1 max-[640px]:bottom-[-2px]">
              THINK LONG TERM <ArrowDownRight size={14} />
            </span>
          </Reveal>
        </div>
        <div
          className={`${sectionWrap} absolute right-0 bottom-0 left-0 mx-auto flex justify-between border-t border-[rgba(232,241,222,.16)] py-[15px] text-[8px] tracking-[.13em] text-[rgba(232,241,222,.47)] max-[640px]:text-[7px]`}
        >
          <span>INVESTING, MADE MORE HUMAN</span>
          <span>01 — A BETTER BEGINNING</span>
        </div>
      </section>

      <section
        aria-labelledby="learning-heading"
        className={`${sectionWrap} py-16 sm:py-20`}
      >
        <div className={sectionKicker}>
          <span className={sectionKickerNumber}>GET STARTED</span> ACCOUNTS &
          EDUCATION
        </div>
        <h2
          id="learning-heading"
          className="mt-4 max-w-3xl text-3xl font-semibold tracking-tight sm:text-4xl"
        >
          Open an account. Build your knowledge.
        </h2>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-foreground/65 sm:text-base">
          Take the next step that suits you: start an Angel One account
          application or explore structured stock-market education.
        </p>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <a
            href={accountOpeningHref}
            className="group flex items-center justify-between gap-6 rounded-2xl border border-primary/20 bg-[#183a2b] p-6 text-white transition-colors hover:border-primary/50 hover:bg-[#214735]"
          >
            <span>
              <span className="flex items-center gap-2 text-lg font-semibold">
                <TrendingUp size={19} /> Open a demat account
              </span>
              <span className="mt-2 block text-sm leading-6 text-white/70">
                Start Angel One&apos;s application and follow the digital KYC
                steps.
              </span>
            </span>
            <span className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-[#c4d7b1]">
              Get started{" "}
              <ArrowUpRight
                size={16}
                className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
              />
            </span>
          </a>
          <Link
            href={courseAppUrl}
            className="group flex items-center justify-between gap-6 rounded-2xl border border-foreground/10 bg-white/70 p-6 transition-colors hover:border-primary/40"
          >
            <span>
              <span className="flex items-center gap-2 text-lg font-semibold">
                <BookOpen size={19} /> Learn with our courses
              </span>
              <span className="mt-2 block text-sm leading-6 text-foreground/65">
                Compare the Basic and Advanced programs and explore member
                access.
              </span>
            </span>
            <span className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-primary">
              Explore courses{" "}
              <ArrowRight
                size={15}
                className="transition-transform group-hover:translate-x-1"
              />
            </span>
          </Link>
        </div>
        <p className="mt-4 text-xs leading-6 text-foreground/55">
          Account eligibility and terms are set by Angel One. Courses are for
          education, not personalized investment advice.
        </p>
      </section>

      {socialLinks.length > 0 && (
        <section
          id="community"
          className={`${sectionWrap} grid grid-cols-[.8fr_1.2fr] gap-[70px] pt-[30px] pb-[105px] max-[640px]:grid-cols-1 max-[640px]:gap-7 max-[640px]:pt-0 max-[640px]:pb-[75px]`}
        >
          <div>
            <div className={sectionKicker}>
              <span className={sectionKickerNumber}>FOLLOW</span> STAY IN THE
              LOOP
            </div>
            <h2 className="mt-[22px] mb-[15px] text-[clamp(32px,3.8vw,44px)] font-medium leading-[1.12] tracking-[-.055em] max-[640px]:text-[37px]">
              Follow Gupta Investment Zone.
              <br />
              <em className="font-normal text-[#71856b]">Stay market-aware.</em>
            </h2>
            <p className="mb-5 max-w-[360px] text-xs leading-[1.8] text-muted">
              Follow our channels for daily market updates and educational
              trading content.
              {socialLinks.some(({ label }) => label === "Telegram") &&
                " Join Telegram for timely market signals and updates."}
            </p>
          </div>
          <div className="grid grid-cols-[minmax(0,1fr)_minmax(190px,.75fr)] items-start gap-[18px] max-[640px]:grid-cols-1 max-[640px]:gap-7">
            <div className="grid content-start gap-[9px]">
              {socialLinks.map(({ label, href }) => {
                const Icon = socialIcons[label] ?? ArrowUpRight;

                return (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-[14px] rounded-lg border border-line bg-[color-mix(in_srgb,var(--paper)_86%,white)] px-4 py-[14px] transition-[transform,border-color,box-shadow] duration-300 hover:translate-x-1 hover:border-[rgba(57,116,81,.4)] hover:shadow-[0_9px_22px_rgba(24,53,42,.07)]"
                  >
                    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#e5ecdf] text-[#315d40]">
                      <Icon size={18} />
                    </span>
                    <span>
                      <strong className="block text-[11px]">
                        {label === "YouTube"
                          ? "Subscribe on YouTube"
                          : label === "Telegram"
                            ? "Join Telegram"
                            : `Follow on ${label}`}
                      </strong>
                      <small className="mt-1 block text-[9px] text-muted">
                        {socialDescriptions[label]}
                      </small>
                    </span>
                    <ArrowUpRight
                      size={17}
                      className="ml-auto shrink-0 text-[#71856b]"
                    />
                  </a>
                );
              })}
              <p className="mt-2 mb-0 text-[9px] leading-[1.6] text-muted">
                Market content is for information and education only, not a
                guarantee of returns or personalized investment advice.
              </p>
            </div>
            <LatestYoutubeShort />
          </div>
        </section>
      )}

      <section className="border-b border-line bg-[#f0f3eb] py-[75px] max-[640px]:py-[57px]">
        <div
          className={`${sectionWrap} grid grid-cols-[.8fr_1.2fr] items-center gap-[65px] max-[640px]:grid-cols-1 max-[640px]:gap-7`}
        >
          <div>
            <div className={sectionKicker}>
              <span className={sectionKickerNumber}>01</span> OUR ANGEL ONE
              PARTNERSHIP
            </div>
            <h2 className="mt-[22px] mb-[15px] text-[clamp(32px,3.8vw,44px)] font-medium leading-[1.12] tracking-[-.055em] max-[640px]:text-[37px]">
              Meet your platform.
              <br />
              <em className="font-normal text-[#71856b]">Know your support.</em>
            </h2>
            <p className="mb-5 text-xs leading-[1.8] text-muted">
              A quick introduction to Angel One&apos;s investing platform and
              the account-opening guidance available through Gupta Investment
              Zone.
            </p>
            <Link href="/#about" className={underlinedLink}>
              How we can help <ArrowRight size={16} />
            </Link>
          </div>
          <figure className="m-0 w-full overflow-hidden rounded-xl border border-[rgba(25,45,34,.15)] bg-[#183a2b] shadow-[0_22px_55px_rgba(24,53,42,.16)] [transform:perspective(1000px)_rotateY(-3deg)] [transition:transform_.35s_ease,box-shadow_.35s_ease] hover:shadow-[0_28px_65px_rgba(24,53,42,.2)] hover:[transform:perspective(1000px)_rotateY(0deg)_translateY(-4px)] has-[.signature-video-instagram]:mx-auto has-[.signature-video-instagram]:w-[min(100%,370px)] has-[.signature-video-instagram]:rounded-[15px] has-[.signature-video-instagram]:bg-white has-[.signature-video-instagram]:p-2 has-[.youtube-video-viewport.is-portrait]:mx-auto has-[.youtube-video-viewport.is-portrait]:w-[min(100%,370px)] has-[.youtube-video-viewport.is-portrait]:rounded-[15px] has-[.youtube-video-viewport.is-portrait]:bg-white has-[.youtube-video-viewport.is-portrait]:p-2 has-[.signature-video-portrait]:mx-auto has-[.signature-video-portrait]:w-[min(100%,370px)] has-[.signature-video-portrait]:rounded-[15px] has-[.signature-video-portrait]:bg-white has-[.signature-video-portrait]:p-2 max-[640px]:[transform:none]">
            <SignatureVideo source={siteConfig.signatureVideo} />
            <figcaption className="bg-white px-[15px] py-3 text-[10px] leading-[1.5] text-[#56665a]">
              Gupta Investment Zone — Angel One partner introduction
            </figcaption>
          </figure>
        </div>
      </section>

      <section
        id="services"
        className={`${sectionWrap} scroll-mt-[100px] pt-[110px] pb-[115px] max-[640px]:pt-[73px] max-[640px]:pb-[76px]`}
      >
        <div className={sectionKicker}>
          <span className={sectionKickerNumber}>02</span> DEMAT ACCOUNTS,
          TRADING & SUPPORT
        </div>
        <div className="my-[29px] mb-[60px] grid grid-cols-[1.25fr_.75fr] items-end gap-[60px] max-[640px]:my-[23px] max-[640px]:mb-[33px] max-[640px]:grid-cols-1 max-[640px]:gap-[17px]">
          <h2 className={`${largeHeading} max-[640px]:text-[38px]`}>
            Stock market tools.
            <br />
            <span className="text-[#71856b] italic">
              Clear guidance to begin.
            </span>
          </h2>
          <div>
            <p className="mb-5 text-[13px] leading-[1.85] text-muted">
              Explore demat account opening, Angel One trading tools, current
              charges, and general investor education in one place.
            </p>
            <a href={accountOpeningHref} className={underlinedLink}>
              Start your account application <ArrowRight size={16} />
            </a>
          </div>
        </div>
        <Reveal
          className="grid grid-cols-4 gap-[15px] max-[800px]:grid-cols-2 max-[640px]:grid-cols-1 max-[640px]:gap-[11px]"
          as="section"
          aria-label="Our services"
        >
          {benefits.map(({ icon: Icon, number, title, description }) => (
            <article
              className="group relative min-h-[220px] rounded-[7px] border border-line bg-[color-mix(in_srgb,var(--paper)_86%,white)] p-[22px] [transform-style:preserve-3d] transition-[transform,box-shadow,border-color] duration-[350ms] hover:z-[1] hover:border-[rgba(94,128,86,.44)] hover:shadow-[0_22px_40px_rgba(19,38,25,.1)] hover:[transform:perspective(800px)_rotateX(3deg)_rotateY(-3deg)_translateY(-6px)] max-[640px]:min-h-[190px]"
              key={number}
            >
              <div className="flex items-start justify-between">
                <span className="grid size-[39px] place-items-center rounded-[10px] bg-[#e8eddf] text-[#52714f]">
                  <Icon size={20} />
                </span>
                <span className="text-[9px] text-muted">{number}</span>
              </div>
              <h3 className="mt-[23px] mb-2 text-[15px] font-[650] max-[640px]:mt-[15px]">
                {title}
              </h3>
              <p className="m-0 max-w-[280px] text-[11px] leading-[1.75] text-muted">
                {description}
              </p>
              <ArrowUpRight
                className="absolute right-5 bottom-5 text-[#71856b] transition-transform group-hover:translate-x-[3px] group-hover:-translate-y-[3px]"
                size={18}
              />
            </article>
          ))}
        </Reveal>
      </section>

      {siteConfig.liveTradingReel && (
        <section
          id="market-trading-video"
          className={`${sectionWrap} grid scroll-mt-[100px] grid-cols-[.8fr_1.2fr] items-center gap-[65px] pt-5 pb-[105px] max-[640px]:grid-cols-1 max-[640px]:gap-7 max-[640px]:pt-0 max-[640px]:pb-[75px]`}
        >
          <div>
            <div className={sectionKicker}>
              <span className={sectionKickerNumber}>WATCH</span> ON THE PLATFORM
            </div>
            <h2 className="mt-[22px] mb-[15px] text-[clamp(32px,3.8vw,44px)] font-medium leading-[1.12] tracking-[-.055em] max-[640px]:text-[37px]">
              A closer look
              <br />
              <em className="font-normal text-[#71856b]">at trading.</em>
            </h2>
            <p className="m-0 max-w-[380px] text-xs leading-[1.8] text-muted">
              Watch a short walkthrough of trading on the Angel One platform. It
              plays muted while in view; use the player controls for sound.
              Features and availability are set by Angel One.
            </p>
          </div>
          <figure className="m-0 w-full overflow-hidden rounded-xl border border-[rgba(25,45,34,.15)] bg-[#183a2b] shadow-[0_22px_55px_rgba(24,53,42,.16)] [transform:perspective(1000px)_rotateY(-3deg)] [transition:transform_.35s_ease,box-shadow_.35s_ease] hover:shadow-[0_28px_65px_rgba(24,53,42,.2)] hover:[transform:perspective(1000px)_rotateY(0deg)_translateY(-4px)] has-[.signature-video-instagram]:mx-auto has-[.signature-video-instagram]:w-[min(100%,370px)] has-[.signature-video-instagram]:rounded-[15px] has-[.signature-video-instagram]:bg-white has-[.signature-video-instagram]:p-2 has-[.youtube-video-viewport.is-portrait]:mx-auto has-[.youtube-video-viewport.is-portrait]:w-[min(100%,370px)] has-[.youtube-video-viewport.is-portrait]:rounded-[15px] has-[.youtube-video-viewport.is-portrait]:bg-white has-[.youtube-video-viewport.is-portrait]:p-2 has-[.signature-video-portrait]:mx-auto has-[.signature-video-portrait]:w-[min(100%,370px)] has-[.signature-video-portrait]:rounded-[15px] has-[.signature-video-portrait]:bg-white has-[.signature-video-portrait]:p-2 max-[640px]:[transform:none]">
            <SignatureVideo
              source={siteConfig.liveTradingReel}
              title="Angel One trading walkthrough"
              portrait
            />
            <figcaption className="bg-white px-[15px] py-3 text-[10px] leading-[1.5] text-[#56665a]">
              Trading platform walkthrough · muted autoplay when in view
            </figcaption>
          </figure>
        </section>
      )}

      <section
        id="how-it-works"
        className="scroll-mt-[100px] bg-[#263d30] text-[#f1f0e5]"
      >
        <div
          className={`${sectionWrap} grid grid-cols-[.9fr_1.1fr] gap-[95px] py-[95px] max-[800px]:gap-[45px] max-[640px]:grid-cols-1 max-[640px]:gap-[37px] max-[640px]:py-[72px]`}
        >
          <div>
            <div className={`${sectionKicker} text-[rgba(231,239,222,.55)]`}>
              <span className="text-[#b5ce9e]">03</span> YOUR FIRST THREE STEPS
            </div>
            <h2
              className={`${largeHeading} mt-[25px] text-[clamp(37px,4vw,50px)] max-[640px]:text-[38px]`}
            >
              Getting started
              <br />
              should feel{" "}
              <em className="font-normal text-[#b8d0a6]">simple.</em>
            </h2>
            <p className="mt-[17px] mb-[25px] max-w-[330px] text-xs leading-[1.8] text-[rgba(241,240,229,.64)]">
              We&apos;ll help you through the process, one clear step at a time.
            </p>
            <a href={accountOpeningHref} className={primaryButton}>
              Let&apos;s get started <ArrowUpRight size={17} />
            </a>
          </div>
          <div className="self-center border-t border-[rgba(230,239,223,.2)]">
            {steps.map((step, index) => (
              <div
                className="grid min-h-[71px] grid-cols-[42px_1fr_30px] items-center border-b border-[rgba(230,239,223,.2)] max-[640px]:min-h-16"
                key={step}
              >
                <span className="text-[9px] text-[#b9d1a5]">0{index + 1}</span>
                <span className="text-[13px]">{step}</span>
                <span className="grid size-[23px] place-items-center rounded-full border border-[rgba(218,236,205,.27)] text-[#bfd8aa]">
                  <Check size={16} />
                </span>
              </div>
            ))}
            <div className="mt-[22px] flex items-center gap-2.5 text-[10px] text-[rgba(241,240,229,.56)]">
              <span className="size-[7px] shrink-0 rounded-full bg-[#b7d69e] shadow-[0_0_0_4px_rgba(183,214,158,.13)]" />
              A friendly person is here if you need a hand.
            </div>
          </div>
        </div>
      </section>

      <section
        id="about"
        className={`${sectionWrap} scroll-mt-[100px] pt-[100px] pb-[95px] max-[640px]:pt-[72px] max-[640px]:pb-[75px]`}
      >
        <Reveal
          className="mb-[34px] grid grid-cols-[1fr_.8fr] items-end gap-[50px] max-[640px]:mb-[26px] max-[640px]:grid-cols-1 max-[640px]:gap-4"
          delay={0.05}
        >
          <div>
            <div className={sectionKicker}>
              <span className={sectionKickerNumber}>04</span> ABOUT GUPTA
              INVESTMENT ZONE
            </div>
            <h2 className={`${largeHeading} mt-5 max-[640px]:text-[37px]`}>
              Online guidance.
              <br />
              <em className="font-normal text-[#71856b]">
                Clearer first steps.
              </em>
            </h2>
          </div>
          <p className="mb-[5px] max-w-[400px] text-xs leading-[1.8] text-muted">
            Based in Dimna, Mango, Jamshedpur, Gupta Investment Zone is an
            authorized Angel One partner trusted by 1,000+ active users. We
            offer online guidance wherever you are. Account opening is subject
            to Angel One&apos;s eligibility requirements and service areas.
          </p>
        </Reveal>
        <Reveal
          className="grid grid-cols-3 gap-[15px] max-[640px]:grid-cols-1 max-[640px]:gap-[11px]"
          as="section"
          aria-label="Our principles"
          delay={0.12}
        >
          {principles.map(({ icon: Icon, title, description }, index) => (
            <article
              className="min-h-[190px] rounded-[7px] border border-line bg-[color-mix(in_srgb,var(--paper)_86%,white)] p-[22px] transition-[transform,box-shadow] duration-300 hover:-translate-y-[5px] hover:shadow-[0_16px_34px_rgba(19,38,25,.09)]"
              key={title}
            >
              <div className="flex items-start justify-between">
                <span className="grid size-[39px] place-items-center rounded-[10px] bg-[#e8eddf] text-[#52714f]">
                  <Icon size={19} />
                </span>
                <span className="text-[9px] text-muted">0{index + 1}</span>
              </div>
              <h3 className="mt-[22px] mb-2 text-sm font-[650]">{title}</h3>
              <p className="m-0 max-w-[280px] text-[11px] leading-[1.75] text-muted">
                {description}
              </p>
            </article>
          ))}
        </Reveal>
      </section>

      <section
        id="questions"
        className={`${sectionWrap} scroll-mt-[100px] pt-[10px] pb-[90px] max-[640px]:pb-[70px]`}
      >
        <div className={sectionKicker}>
          <span className={sectionKickerNumber}>FAQ</span> DEMAT ACCOUNTS &
          STOCK MARKET TRADING
        </div>
        <h2 className="mt-[18px] mb-[25px] text-[clamp(30px,4vw,42px)] font-medium tracking-[-.05em]">
          Questions before you get started?
        </h2>
        <div className="border-t border-line">
          {faqs.map(({ question, answer }) => (
            <details className="group border-b border-line" key={question}>
              <summary className="relative cursor-pointer list-none py-5 pr-[42px] text-[13px] font-[650] [&::-webkit-details-marker]:hidden">
                {question}
                <span
                  className="absolute top-1/2 right-[5px] -translate-y-1/2 text-xl font-normal text-[#52714f] group-open:hidden"
                  aria-hidden="true"
                >
                  +
                </span>
                <span
                  className="absolute top-1/2 right-[5px] hidden -translate-y-1/2 text-xl font-normal text-[#52714f] group-open:inline"
                  aria-hidden="true"
                >
                  −
                </span>
              </summary>
              <p className="mb-5 -mt-1 max-w-[760px] text-xs leading-[1.8] text-muted">
                {answer}
              </p>
            </details>
          ))}
        </div>
      </section>

      <OfficeMap />

      <section
        id="contact"
        className={`${sectionWrap} grid scroll-mt-[100px] grid-cols-[.9fr_1.1fr] items-start gap-[70px] pt-[10px] pb-[100px] max-[800px]:grid-cols-1 max-[800px]:gap-8 max-[640px]:pb-[70px]`}
      >
        <div>
          <div className={sectionKicker}>
            <span className={sectionKickerNumber}>CONTACT</span> TALK TO OUR
            TEAM
          </div>
          <h2 className="mt-[21px] mb-[14px] text-[clamp(32px,4vw,46px)] font-medium leading-[1.12] tracking-[-.05em]">
            Have a question about opening an account?
          </h2>
          <p className="max-w-[410px] text-xs leading-[1.8] text-muted">
            Call, email, or send us a message. We can help you understand the
            application process and where to find Angel One&apos;s platform
            information.
          </p>
          <div className="mt-[25px] grid gap-3">
            {siteConfig.contactNumber && (
              <a
                className="flex w-fit items-center gap-[11px] text-xs text-[#365b42] transition-[color,transform] hover:translate-x-[3px] hover:text-[#183a2b]"
                href={`tel:${siteConfig.contactNumber.replace(/[^\d+]/g, "")}`}
              >
                <Phone size={17} /> {siteConfig.contactNumber}
              </a>
            )}
            {siteConfig.officialGmail && (
              <a
                className="flex w-fit items-center gap-[11px] text-xs text-[#365b42] transition-[color,transform] hover:translate-x-[3px] hover:text-[#183a2b]"
                href={`mailto:${siteConfig.officialGmail}`}
              >
                <Mail size={17} /> {siteConfig.officialGmail}
              </a>
            )}
            {siteConfig.googleMapLink && (
              <a
                className="flex w-fit items-center gap-[11px] text-xs text-[#365b42] transition-[color,transform] hover:translate-x-[3px] hover:text-[#183a2b]"
                href="#location"
              >
                <MapPin size={17} /> Visit us in Dimna, Mango, Jamshedpur
              </a>
            )}
          </div>
        </div>
        <div className="rounded-xl border border-line bg-[color-mix(in_srgb,var(--paper)_82%,white)] p-7 shadow-[0_18px_45px_rgba(24,53,42,.08)] max-[640px]:p-[21px]">
          <h3 className="m-0 text-[21px] font-medium">Send us a message</h3>
          <p className="mt-2 mb-6 text-xs leading-[1.8] text-muted">
            Share your question and we&apos;ll point you toward the right next
            step.
          </p>
          <ContactForm contactEmail={siteConfig.officialGmail} />
        </div>
      </section>

      <section className="relative grid min-h-[385px] place-items-center overflow-hidden bg-[#192f27] px-8 py-[70px] text-center text-[#f2f1e6] max-[640px]:min-h-[355px] max-[640px]:px-5 max-[640px]:py-[68px]">
        <div
          className="absolute top-[-235px] left-[-80px] size-[350px] rounded-full border border-[rgba(225,239,217,.1)] shadow-[0_0_0_42px_rgba(225,239,217,.025),0_0_0_84px_rgba(225,239,217,.02)]"
          aria-hidden="true"
        />
        <div
          className="absolute right-[-50px] bottom-[-240px] size-[350px] rounded-full border border-[rgba(225,239,217,.1)] shadow-[0_0_0_42px_rgba(225,239,217,.025),0_0_0_84px_rgba(225,239,217,.02)]"
          aria-hidden="true"
        />
        <div className="relative z-[1]">
          <div
            className={`${sectionKicker} justify-center text-[rgba(231,239,222,.55)]`}
          >
            <span className="text-[#b5ce9e]">05</span> THE NEXT MOVE IS YOURS
          </div>
          <h2 className="mt-5 text-[clamp(40px,5vw,57px)] font-medium leading-[1.1] tracking-[-.055em] max-[640px]:text-[44px]">
            Your future has
            <br />a first step.
          </h2>
          <p className="mt-[13px] mb-[23px] text-xs text-[rgba(241,240,229,.64)]">
            Start a conversation. We&apos;ll help you take it from there.
          </p>
          <a
            href={accountOpeningHref}
            className={`${primaryButton} bg-[#c4d7b1] text-[#192f27]`}
          >
            Open a demat account <ArrowUpRight size={17} />
          </a>
        </div>
        <span className="absolute right-8 bottom-5 text-[8px] tracking-[.13em] text-[rgba(232,241,222,.43)] max-[640px]:right-3 max-[640px]:bottom-[14px] max-[640px]:text-[7px]">
          A MORE CONFIDENT START BEGINS HERE
        </span>
      </section>
    </main>
  );
}
