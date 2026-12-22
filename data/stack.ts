import type { ComponentType } from "react";
import * as Si from "react-icons/si";

export type Tool = {
  name: string;
  /** The tool's own logo. Left out when the icon set has none, never swapped for a lookalike. */
  Icon?: ComponentType<{ size?: number; "aria-hidden"?: boolean }>;
};

export type StackGroup = {
  category: string;
  tools?: Tool[];
  /** What the tools are used for, or skills that are not a tool. */
  notes?: string[];
};

/** Only things running in production in one of the products. */
export const engineering: StackGroup[] = [
  {
    category: "Languages",
    tools: [
      { name: "TypeScript", Icon: Si.SiTypescript },
      { name: "JavaScript", Icon: Si.SiJavascript },
      { name: "Python", Icon: Si.SiPython },
    ],
  },
  {
    category: "Databases & Data Layers",
    tools: [
      { name: "PostgreSQL", Icon: Si.SiPostgresql },
      { name: "Redis", Icon: Si.SiRedis },
      { name: "Prisma", Icon: Si.SiPrisma },
      { name: "Django ORM", Icon: Si.SiDjango },
    ],
  },
  {
    category: "Frontend Engineering",
    tools: [
      { name: "React 19", Icon: Si.SiReact },
      { name: "Next.js 15", Icon: Si.SiNextdotjs },
      { name: "Astro", Icon: Si.SiAstro },
      { name: "TanStack Start" },
      { name: "TanStack Router" },
      { name: "TanStack Query", Icon: Si.SiReactquery },
      { name: "Tailwind CSS v4", Icon: Si.SiTailwindcss },
      { name: "Radix UI", Icon: Si.SiRadixui },
      { name: "Framer Motion", Icon: Si.SiFramer },
      { name: "React Hook Form", Icon: Si.SiReacthookform },
      { name: "Zod", Icon: Si.SiZod },
      { name: "Vite", Icon: Si.SiVite },
      { name: "Vitest", Icon: Si.SiVitest },
      { name: "CVA" },
      { name: "Sonner" },
      { name: "lucide-react" },
    ],
    notes: [
      "Server rendering with TanStack Start",
      "Astro for marketing sites, Next.js for this one",
      "shadcn-style primitives",
    ],
  },
  {
    category: "Backend Engineering",
    tools: [
      { name: "Django 5 + DRF", Icon: Si.SiDjango },
      { name: "Celery", Icon: Si.SiCelery },
      { name: "Node.js", Icon: Si.SiNodedotjs },
      { name: "Express.js", Icon: Si.SiExpress },
      { name: "Apify" },
      { name: "WeasyPrint" },
      { name: "Sequenzy" },
    ],
    notes: [
      "REST APIs, Server-Sent Events",
      "Apify actor orchestration and normalization",
      "PDF reports with WeasyPrint",
      "Transactional email with Sequenzy",
    ],
  },
  {
    category: "AI / LLM Integration",
    tools: [
      { name: "OpenAI", Icon: Si.SiOpenai },
      { name: "Anthropic" },
      { name: "MCP" },
    ],
    notes: [
      "Structured outputs",
      "ICP classification at scale",
      "Multi-class intent classification with weights",
      "Voice-matched generation (DM drafting)",
      "Cost-conscious prompt design",
      "MCP servers for product data",
    ],
  },
  {
    category: "Mobile",
    tools: [
      { name: "React Native 0.88", Icon: Si.SiReact },
      { name: "Expo 58", Icon: Si.SiExpo },
      { name: "Expo Router", Icon: Si.SiExpo },
      { name: "EAS Build + Submit", Icon: Si.SiExpo },
      { name: "react-native-mmkv" },
      { name: "react-native-sse" },
      { name: "expo-haptics" },
    ],
    notes: [
      "iPhone and Android, with typed routes",
      "iOS accessibility hooks (Reduce Motion, Reduce Transparency)",
    ],
  },
  {
    category: "Infra & DevOps",
    tools: [
      { name: "Cloudflare Workers", Icon: Si.SiCloudflare },
      { name: "Cloudflare R2", Icon: Si.SiCloudflare },
      { name: "Wrangler", Icon: Si.SiCloudflare },
      { name: "Docker", Icon: Si.SiDocker },
      { name: "GitHub Actions", Icon: Si.SiGithubactions },
    ],
    notes: [
      "Server rendering at the edge",
      "S3-compatible storage",
      "Multi-service compose",
      "CI/CD",
    ],
  },
  {
    category: "Billing & Auth",
    tools: [
      { name: "Dodo Payments" },
      { name: "Google OAuth", Icon: Si.SiGoogle },
      { name: "JWT", Icon: Si.SiJsonwebtokens },
      { name: "Better Auth" },
      { name: "allauth" },
    ],
    notes: [
      "Webhook signature verification, plan hierarchy",
      "JWT cookies + refresh rotation",
      "Fernet-encrypted token storage for third-party integrations",
    ],
  },
  {
    category: "Tools",
    tools: [
      { name: "Git", Icon: Si.SiGit },
      { name: "Figma", Icon: Si.SiFigma },
      { name: "Playwright", Icon: Si.SiPlaywright },
      { name: "Postman", Icon: Si.SiPostman },
      { name: "Biome" },
      { name: "Prettier", Icon: Si.SiPrettier },
      { name: "npm", Icon: Si.SiNpm },
      { name: "pnpm", Icon: Si.SiPnpm },
      { name: "Bun", Icon: Si.SiBun },
    ],
    notes: ["Browser automation with Playwright"],
  },
];

export const design: StackGroup[] = [
  {
    category: "Design",
    notes: [
      "Design tokens + radius hierarchy",
      "Component-driven architecture",
      "UX research",
      "Accessibility-first (aria-label, screen reader testing)",
    ],
  },
  {
    category: "Tools",
    tools: [{ name: "Figma", Icon: Si.SiFigma }],
    notes: ["Primary design tool"],
  },
  {
    category: "UX Psychology",
    notes: ["Hick's Law", "Fitts's Law", "Miller's Law", "Zeigarnik Effect"],
  },
];

/** Each tool once, though Figma is listed under both halves. */
export const toolCount = new Set(
  [...engineering, ...design].flatMap((g) =>
    (g.tools ?? []).map((t) => t.name),
  ),
).size;
