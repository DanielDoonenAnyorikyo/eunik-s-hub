import "./_env";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { eq } from "drizzle-orm";
import { categories, storeSettings } from "../src/lib/db/schema";
import { DEFAULT_SETTINGS } from "../src/lib/settings-defaults";

const TREE: { name: string; slug: string; children?: { name: string; slug: string }[] }[] = [
  { name: "Shoes", slug: "shoes" },
  { name: "Bags", slug: "bags" },
  { name: "Jewelries", slug: "jewelries" },
  {
    name: "Shirts",
    slug: "shirts",
    children: [
      { name: "Polo", slug: "polo" },
      { name: "Basic Tops", slug: "basic-tops" },
      { name: "Packet Shirts", slug: "packet-shirts" },
      { name: "Other Shirts", slug: "other-shirts" },
    ],
  },
  {
    name: "Trousers & Shorts",
    slug: "trousers-and-shorts",
    children: [
      { name: "Joggers", slug: "joggers" },
      { name: "Jeans", slug: "jeans" },
      { name: "Jorts", slug: "jorts" },
      { name: "Other Trousers & Shorts", slug: "other-trousers-and-shorts" },
    ],
  },
];

async function main() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set.");
  const db = drizzle(neon(process.env.DATABASE_URL));

  let order = 0;
  for (const parent of TREE) {
    await db.insert(categories).values({ name: parent.name, slug: parent.slug, sortOrder: order++ }).onConflictDoNothing();
    if (!parent.children) continue;
    const [p] = await db.select().from(categories).where(eq(categories.slug, parent.slug));
    let childOrder = 0;
    for (const c of parent.children) {
      await db.insert(categories).values({ name: c.name, slug: c.slug, parentId: p.id, sortOrder: childOrder++ }).onConflictDoNothing();
    }
  }

  await db.insert(storeSettings).values({ id: 1, ...DEFAULT_SETTINGS }).onConflictDoNothing();
  console.log("Seeded default categories and store settings.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
