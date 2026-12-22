export type Product = {
  slug: string;
  name: string;
  /** One line. What it is, for whom. No adjectives. */
  summary: string;
  url: string;
  status: "live" | "building" | "sunset";
  /** Path to the product's real app icon in /public/brand/icons. */
  icon?: string;
  /** Screenshot of the live site, captured headless from the real URL. */
  shot?: string;
  /** Its height at 1600 wide, when that is not 1000. */
  shotHeight?: number;
  /**
   * Picture of the product's interface, 16:10, and the colour of the band it
   * sits on. Products with one lead the work list.
   */
  panel?: {
    src: string;
    alt: string;
    tone: "tone-blue" | "tone-orange" | "tone-amber";
  };
  /** Screen at the top of the home page, 16:10. Not the panel, which sits just below it. */
  cover?: string;
  /** Category shown as an eyebrow. */
  kind: string;
  year: string;
  /** What was actually hard, stated plainly. */
  problem: string;
  /** Owned surfaces: the reason this reads as product work, not ticket work. */
  owned: string[];
  /** Specific engineering decisions. Nouns and constraints, not claims. */
  build: {
    title: string;
    detail: string;
    /** The part of the product this step describes, 16:10. */
    screen?: { src: string; alt: string };
  }[];
  stack: string[];
  /** Small figures the eye can land on. Counts, not invented percentages. */
  figures?: {
    value: number;
    suffix?: string;
    prefix?: string;
    label: string;
  }[];
  /** Link to the product from its write-up, tagged. `url` stays the plain address. */
  visit?: string;
  /** Sign-up link, tagged, and what a new account gets. */
  trial?: { url: string; note: string };
  /** Measurements the product has published. Percentages, as published. */
  evidence?: {
    summary: string;
    charts: {
      title: string;
      basis: string;
      bars: { label: string; percent: number }[];
    }[];
    source: { label: string; url: string };
  };
  /** Product Hunt launch: month, and the slug on his maker profile. */
  launch?: { date: string; slug: string };
  /** App Store listing, for products with a native app. */
  appStore?: string;
  /** Google Play listing, for products with an Android app. */
  playStore?: string;
  /**
   * Search-result description, 120-160 characters: what it is, for whom, and
   * what the write-up covers. Falls back to the summary.
   */
  seo?: string;
  /** For retired products: what happened and what it taught. */
  epilogue?: string;
};

/**
 * Links out of a write-up open without a referrer, so without these tags a
 * visit from here is recorded as direct.
 */
const tagged = (url: string, content: string) =>
  `${url}?utm_source=parth-portfolio&utm_medium=referral&utm_campaign=embers-write-up&utm_content=${content}`;

export const products: Product[] = [
  {
    slug: "embers",
    shot: "/shots/embers-home.png",
    panel: {
      src: "/panels/embers-icp.webp",
      alt: "Embers setup screen with a drafted ideal customer: target roles, company size, industries and buying signals",
      tone: "tone-blue",
    },
    icon: "/brand/icons/embers.png",
    cover: "/screens/embers-score.webp",
    name: "Embers",
    summary:
      "Finds the buyers who are ready to talk, from what they do on LinkedIn, and says why each one fits.",
    url: "https://useembers.com",
    visit: tagged("https://useembers.com/", "site"),
    trial: {
      url: tagged("https://app.useembers.com/register", "trial"),
      note: "First 2,000 engagers free, no card to start.",
    },
    evidence: {
      summary:
        "Most people who engage with a post do not match the buyer profile, and most comments arrive on the first day. Embers measured both across its customer workspaces in December 2026, as anonymous totals.",
      charts: [
        {
          title: "People who match the buyer profile",
          basis: "173,616 people from posts, 32,099 from keywords",
          bars: [
            { label: "Engaged with a post", percent: 9.05 },
            { label: "Found through a keyword", percent: 32.52 },
          ],
        },
        {
          title: "Comments that have arrived",
          basis: "55,644 comments on 3,917 posts",
          bars: [
            { label: "Within 24 hours", percent: 65.9 },
            { label: "Within 3 days", percent: 83.8 },
            { label: "Within 7 days", percent: 92.4 },
          ],
        },
      ],
      source: {
        label: "Read the full benchmark",
        url: tagged(
          "https://useembers.com/blog/linkedin-engagement-benchmark/",
          "benchmark",
        ),
      },
    },
    seo: "Embers ranks buyers from public LinkedIn activity and says why each one fits. How the scoring, ICP matching, dashboard and billing were built.",
    status: "live",
    kind: "LinkedIn lead pipeline",
    year: "2026",
    problem:
      "Buyers show what they care about on LinkedIn every day: a comment on a competitor's post, a question about the problem you solve. Those signals are scattered across other people's posts and go stale quickly. Reading them by hand does not scale past a couple of posts a week.",
    owned: [
      "Scoring engine",
      "ICP classifier",
      "Dashboard",
      "Billing",
      "Marketing site",
    ],
    build: [
      {
        title: "Four sources, one shape",
        screen: {
          src: "/screens/embers-sources.webp",
          alt: "Embers setup, step 3 of 4: choose profiles, keywords and comments to watch",
        },
        detail:
          "An hourly job queues whatever is due for a scan: your posts, competitor posts, keywords and comments, all through Apify. Everything lands in Postgres through one normalisation layer, so a change in LinkedIn's shape is one adapter to fix rather than a migration.",
      },
      {
        title: "A score that explains itself",
        screen: {
          src: "/screens/embers-score.webp",
          alt: "An Embers score of 94, split into frequency, recency, depth, consistency and responsiveness",
        },
        detail:
          "Engagement is scored on frequency, recency, depth, consistency and responsiveness, with ICP fit alongside. Every row carries the reason it scored what it did. A number with no explanation is a number nobody trusts.",
      },
      {
        title: "ICP matching across seven dimensions",
        screen: {
          src: "/panels/embers-icp.webp",
          alt: "Embers setup, step 2 of 4: a drafted ideal customer with target roles, company size, industries and buying signals",
        },
        detail:
          "OpenAI structured outputs classify each profile against the user's stated ICP. Prompts are built to be cheap per row, because this runs over every engager on every post.",
      },
      {
        title: "Outreach the user approves",
        screen: {
          src: "/screens/embers-outreach.webp",
          alt: "Embers sending mode for a campaign: review before sending is the default, sending from templates is the other choice",
        },
        detail:
          "An agent sends connection requests and messages from the user's own LinkedIn, warmest leads first, at a capped daily pace. Nothing goes out until the user approves the note or the template behind it, and anyone who replies leaves the campaign.",
      },
      {
        title: "Comments that wait for a yes",
        screen: {
          src: "/screens/embers-comments.webp",
          alt: "Embers comment settings: approve each comment is recommended, posting on its own is the other choice",
        },
        detail:
          "A second agent finds new posts worth a comment and writes three for each, from the post, its author and the thread. The user approves, edits or skips. Posting on its own is a separate switch, and sensitive posts still wait. LinkedIn does not allow comments made through other tools, so a low daily number and a three-week warm-up lower that risk without removing it.",
      },
      {
        title: "Leads go where the team works",
        screen: {
          src: "/screens/embers-tools.webp",
          alt: "Embers connected to HubSpot, Salesforce, Pipedrive, Attio, Slack, Telegram, Notion, Google Sheets, HeyReach, Instantly and other tools",
        },
        detail:
          "Leads flow into twelve tools, from Slack, HubSpot and Salesforce to HeyReach and Instantly, and accepts, replies and deals come back. An MCP server lets an assistant query the same data.",
      },
      {
        title: "Five-tier billing",
        detail:
          "Dodo Payments with webhook signature verification and idempotent handlers, so a retried webhook cannot double-provision a plan.",
      },
    ],
    stack: [
      "Django 5",
      "DRF",
      "Celery",
      "Redis",
      "PostgreSQL",
      "OpenAI",
      "Anthropic",
      "Apify",
      "MCP server",
      "React 19",
      "TanStack Start",
      "Cloudflare Workers",
      "Dodo Payments",
    ],
    figures: [
      { value: 787, label: "organic search clicks, 3 months" },
      { value: 7, label: "ICP dimensions" },
      { value: 5, label: "billing tiers" },
    ],
    launch: { date: "June 2026", slug: "embers" },
  },
  {
    slug: "hood-cleaning-report",
    shot: "/shots/hood-cleaning-report.png",
    panel: {
      src: "/panels/hood-cleaning-report-pages.webp",
      alt: "Two pages of a Hood Cleaning Report PDF: before and after photos of a kitchen hood, and the list of areas serviced",
      tone: "tone-orange",
    },
    icon: "/brand/icons/hoodcleaningreport.png",
    cover: "/screens/hood-cleaning-report-photos.webp",
    name: "Hood Cleaning Report",
    summary:
      "Turns job photos into a branded hood cleaning report, a Certificate of Service and a sticker.",
    url: "https://hoodcleaningreport.com",
    seo: "NFPA 96 compliance reports for kitchen exhaust cleaners. How I built the multi-tenant backend, CompanyCam integration, document vault and PDF pipeline.",
    status: "live",
    kind: "Compliance SaaS",
    year: "2026",
    problem:
      "A hood cleaning crew finishes a job and owes the client an inspection-ready report with before and after photos, measurements and a signature. Most of them assemble it by hand from a phone camera roll, or pay a VA to retype it. The report is the deliverable the whole job is billed against, and it is the part nobody has time for.",
    owned: [
      "Multi-tenant backend",
      "CompanyCam integration",
      "Document vault",
      "PDF pipeline",
      "Field drafting",
    ],
    build: [
      {
        title: "CompanyCam OAuth, encrypted at rest",
        screen: {
          src: "/screens/hood-cleaning-report-photos.webp",
          alt: "A photo record in a sample report: a hood before and after cleaning, and the ductwork",
        },
        detail:
          "Third-party tokens are Fernet-encrypted in the database and webhooks are verified with HMAC-SHA1. Photos arrive from the crew's existing tool, so nobody has to change how they shoot a job.",
      },
      {
        title: "Document vault with signed share URLs",
        screen: {
          src: "/screens/hood-cleaning-report-share.webp",
          alt: "The page a customer opens from a share link, with the report, the Certificate of Service and the sticker",
        },
        detail:
          "Reports go out as expiring signed links rather than attachments, and every view is written to an audit log, which is the part that matters when an inspector asks who saw what and when.",
      },
      {
        title: "AI drafts the compliance fields",
        screen: {
          src: "/screens/hood-cleaning-report-finding.webp",
          alt: "A sample finding with its severity, NFPA 96 section, location and action",
        },
        detail:
          "The imported photo set is used to draft the NFPA 96 and ANSI-IKECA C10 fields, which the technician reviews rather than types. The review step is not optional: this is a document an inspector reads, so a wrong field is worse than an empty one.",
      },
      {
        title: "Block-based PDF generation",
        screen: {
          src: "/panels/hood-cleaning-report-pages.webp",
          alt: "Two pages of a sample report: before and after photos of a hood, and the list of areas serviced",
        },
        detail:
          "Reports are composed from typed blocks and rendered through WeasyPrint, so the layout is real HTML and CSS rather than a coordinate-pushing PDF library. The Certificate of Service and the 3×5 sticker come out under the same job number.",
      },
      {
        title: "Multi-tenant from the first migration",
        detail:
          "Workspaces, roles and soft deletes were in the schema before the first customer, because retrofitting tenancy onto a live compliance product is not a weekend.",
      },
    ],
    stack: [
      "Django 5",
      "DRF",
      "PostgreSQL",
      "Celery",
      "WeasyPrint",
      "Cloudflare R2",
      "CompanyCam API",
      "React 19",
      "TanStack Start",
      "Tailwind v4",
    ],
    figures: [
      { value: 237, label: "organic search clicks, 3 months" },
      { value: 2, label: "compliance standards covered" },
    ],
    launch: { date: "July 2026", slug: "hoodcleaningreport" },
  },
  {
    slug: "snapcount",
    shot: "/shots/snapcount.png",
    panel: {
      src: "/panels/snapcount-app.webp",
      alt: "Two SnapCount app screens: South door at 179, and Riverside Hall with a combined total of 481 from four doors",
      tone: "tone-amber",
    },
    icon: "/brand/icons/snapcount.png",
    cover: "/screens/snapcount-sync.webp",
    name: "SnapCount",
    summary:
      "One live count shared across the phones a team already has, on iPhone, Android and the web.",
    url: "https://snapcount.app",
    appStore: "https://apps.apple.com/app/snapcount-tally-counter/id6762636870",
    playStore:
      "https://play.google.com/store/apps/details?id=app.snapcount.android",
    seo: "SnapCount is a shared tally counter for iPhone, Android and the web: every phone counts toward one live total. How the app and sync layer were built.",
    status: "live",
    kind: "Mobile + web app",
    year: "2026",
    problem:
      "Counting things with other people is a genuinely shared task (door counts, wine inventory, reps, scores), and every tally app on the store assumes one person and one device. The moment a second person helps, you are reconciling two numbers by shouting across a room.",
    owned: ["Mobile app", "Sync layer", "Web app", "Marketing site"],
    build: [
      {
        title: "One Expo app for iPhone and Android",
        screen: {
          src: "/panels/snapcount-app.webp",
          alt: "Two SnapCount app screens: one door at 179, and four doors with a combined total of 481",
        },
        detail:
          "Expo 58 and React Native 0.88 on the new architecture, with home screen widgets and accessibility hooks from the start: the app reads Reduce Motion and Reduce Transparency rather than assuming everyone wants the animation.",
      },
      {
        title: "Server-sent events for sync",
        screen: {
          src: "/screens/snapcount-sync.webp",
          alt: "Two phones showing the same count, 28, one in the store and one at head office",
        },
        detail:
          "Counts propagate over SSE on an Express backend. SSE rather than sockets because the traffic is one-directional and the reconnect story is free.",
      },
      {
        title: "Guests join with a link",
        screen: {
          src: "/screens/snapcount-join.webp",
          alt: "A QR code and a share link for a live count, with two devices joined",
        },
        detail:
          "No account, no install. The person you handed the clipboard to should not have to sign up first. An onboarding wall on a shared counter is the reason the second device never gets used.",
      },
      {
        title: "Data you can take with you",
        screen: {
          src: "/screens/snapcount-daily.webp",
          alt: "A daily summary with traffic and stock-outs for three stores, sent by email at 7:00",
        },
        detail:
          "Groups, goals, full activity history, and CSV and JSON export, with ready-made templates for events, wine inventory, sports and church. An API, webhooks and an MCP server cover the teams that want the counts somewhere else.",
      },
      {
        title: "Edge-rendered web app",
        detail:
          "TanStack Start on Cloudflare Workers, so the web counter opens at the same speed anywhere the mobile app is used.",
      },
      {
        title: "Marketing site built for search",
        detail:
          "Six languages, free standalone SEO tools as the top of funnel, programmatic landing pages per vertical, and a sitemap generated from the routes rather than maintained by hand.",
      },
    ],
    stack: [
      "Expo 58",
      "React Native 0.88",
      "Express",
      "SSE",
      "Prisma",
      "PostgreSQL",
      "TanStack Start",
      "Cloudflare Workers",
    ],
    figures: [
      { value: 4595, label: "organic search clicks, 3 months" },
      { value: 6, label: "site languages" },
      { value: 3, label: "platforms" },
    ],
    launch: { date: "June 2026", slug: "snapcount" },
  },
  {
    slug: "diam-jewels",
    icon: "/brand/icons/diam-jewels.png",
    name: "Diam Jewels",
    summary:
      "Inventory and accounting for jewellers: gold, diamonds, stones, sales, purchases and ledgers in one place.",
    url: "https://diam-jewels.leadcatalyst.in",
    seo: "Diam Jewels: inventory and accounting for jewellers, with gold, diamonds, stones, sales, purchases and ledgers in one place. Notes on how it was built.",
    status: "live",
    kind: "Inventory and accounting",
    year: "2026",
    problem:
      "A jeweller's stock is not a list of items, it is weight and purity that change as pieces are made, broken and remade. Most shops track that across a paper ledger for the metal, a spreadsheet for the stones and an accountant who reconciles the two later. The gap between them is where the margin quietly goes.",
    // TODO(parth): fill in `owned`, `build` and `stack`. Left thin deliberately
    // rather than invented, because I do not know which surfaces were yours.
    owned: [],
    build: [],
    stack: [],
  },
  {
    slug: "outboundqa",
    shot: "/shots/outboundqa-home.png",
    shotHeight: 700,
    icon: "/brand/icons/outboundqa.svg",
    name: "OutboundQA",
    summary:
      "Catches cold email infrastructure problems before a campaign goes out, not after it burns a domain.",
    url: "https://outboundqa.com",
    seo: "OutboundQA checks cold-email infrastructure before a campaign goes out. How the check engine, the verdict model and the shareable client report were built.",
    status: "sunset",
    kind: "Outbound infrastructure QA",
    year: "2026",
    problem:
      "Cold email fails for boring reasons. A missing DMARC record, a tracking domain without SSL, an inbox on a domain registered three weeks ago. Nobody finds out until sends are already landing in spam, and by then the domain reputation is spent. The checks all exist as separate lookup tools, which is why nobody runs all of them.",
    owned: [
      "Check engine",
      "Verdict model",
      "Report generation",
      "Marketing site",
    ],
    build: [
      {
        title: "Fifteen checks, one verdict",
        detail:
          "SPF, DKIM, DMARC, MX, domain age, blacklist presence and tracking-domain SSL, run across every sending domain, inbox and tracking domain in an uploaded CSV.",
      },
      {
        title: "Ready, Needs Fix, or Do Not Launch",
        detail:
          "Fifteen green ticks is not an answer; it is homework. The output is one of three verdicts with the exact fix for each failure, because the person uploading the CSV wants to know whether to press send today.",
      },
      {
        title: "Evidence, not assertions",
        detail:
          "Every result shows the public record it was derived from. A tool that says your DMARC is wrong without showing the record it read is asking for trust it has not earned.",
      },
      {
        title: "Shareable client report",
        detail:
          "Agencies run this for clients, so the report is the deliverable: a link they can forward rather than a screenshot they have to explain.",
      },
    ],
    stack: [
      "DNS lookups",
      "SPF/DKIM/DMARC parsing",
      "Blacklist APIs",
      "TypeScript",
      "React",
    ],
    figures: [
      { value: 15, label: "infrastructure checks" },
      { value: 3, label: "possible verdicts" },
    ],
    launch: { date: "June 2026", slug: "outboundqa" },
    /** Shipped, launched, ran, retired. That is a complete arc, not a gap. */
    epilogue:
      "Sunsetted after launch. The checks were sound and the verdict model held up; the problem was that a domain audit is something a team does once a quarter, not a thing they come back to weekly. Worth knowing before building the next one.",
  },
];

export const experiments = [
  {
    name: "Crypto Trading Dashboard",
    url: "https://crypto-trading-dashboard-2.vercel.app/",
    summary:
      "Real-time crypto market dashboard: live price feeds over WebSockets, interactive charting, filtering, watchlists and price alerts. Built to see how far a data-dense trading surface could go before it needed a backend.",
    stack: ["Next.js 15", "React 19", "TypeScript", "WebSockets", "Chart.js"],
  },
  {
    name: "FramePhase",
    url: "https://frame-phase.netlify.app/",
    summary:
      "Video caption generator that transcribes in the browser and lets you restyle captions inline. An earlier experiment in client-side ML inference.",
    stack: ["Next.js", "WebAssembly", "AWS Transcribe"],
  },
];

/** The anchor of a build step on its write-up. */
export function stepId(title: string) {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/**
 * Counts, derived. Every "four products" written by hand in page copy is a
 * claim that goes stale the next time something ships, so nothing hardcodes it.
 */
export const shippedCount = products.length;

/**
 * Organic search clicks across the marketing surfaces, from Google Search
 * Console for the three months to 19 December 2026. Worth stating because the SEO work
 * on those sites is mine, and traffic is the only claim on this page that a
 * reader could not otherwise verify by clicking through.
 */
export const organicClicks = products.reduce(
  (n, p) =>
    n + (p.figures?.find((f) => f.label.startsWith("organic"))?.value ?? 0),
  0,
);
export const liveCount = products.filter((p) => p.status === "live").length;
export const launchedCount = products.filter((p) => p.launch).length;

const WORDS = [
  "zero",
  "one",
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nine",
  "ten",
];

/** Small numbers read better spelled out in prose. */
export function spell(n: number) {
  return WORDS[n] ?? String(n);
}

export function productBySlug(slug: string) {
  return products.find((p) => p.slug === slug);
}
