import type { Metadata } from "next";
import WorkList from "../../components/site/work-list";
import { site, SITE_URL } from "../../data/site";
import { products, shippedCount, liveCount, spell } from "../../data/products";

const title = `Work: ${spell(shippedCount)} products, ${spell(liveCount)} still live`;
const description = `Build write-ups for ${products
  .map((p) => p.name)
  .join(
    ", ",
  )}. What was hard, what I owned, and the decisions behind each one.`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/work" },
  openGraph: {
    title: `${title} · ${site.name}`,
    description,
    url: `${SITE_URL}/work`,
    type: "website",
  },
  twitter: { card: "summary_large_image", title, description },
};

export default function WorkIndex() {
  return (
    <div className="mx-auto max-w-content px-4 pb-16 pt-12 sm:px-6 sm:pb-24 sm:pt-20">
      <h1 className="display text-[clamp(2.1rem,5.4vw,3.5rem)] lower">work</h1>
      <p className="prose-body mt-5">
        {spell(shippedCount)[0].toUpperCase() + spell(shippedCount).slice(1)}{" "}
        products, {spell(liveCount)} still live, most of them at Lead Catalyst.
        Each picture opens the part of the write-up it shows.
      </p>
      <WorkList />
    </div>
  );
}
