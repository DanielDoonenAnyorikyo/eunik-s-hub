import { cache } from "react";
import { and, asc, count, desc, eq, ilike, inArray, lte, or, sql, type SQL } from "drizzle-orm";
import { getDb } from "./db";
import { categories, orders, products, storeSettings } from "./db/schema";
import { ApiError, ConfigError, isFkViolation, isUniqueViolation } from "./errors";
import { DEFAULT_SETTINGS, type StoreSettings } from "./settings-defaults";
import { generateProductCode, slugify } from "./slug";
import type { CategoryInput, ProductInput } from "./validation";
import type { CategoryNode, OrderStatus } from "@/types";

export type Product = typeof products.$inferSelect;
export type Category = typeof categories.$inferSelect;
export type Order = typeof orders.$inferSelect;

/** Runs a query and falls back to a default if the database is unavailable (keeps pages rendering). */
export async function safe<T>(fn: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await fn();
  } catch (e) {
    if (!(e instanceof ConfigError)) console.error(e);
    return fallback;
  }
}

/* ------------------------------ Settings ------------------------------ */

function toSettings(row: typeof storeSettings.$inferSelect): StoreSettings {
  return {
    storeName: row.storeName,
    email: row.email,
    whatsappNumber: row.whatsappNumber,
    bankName: row.bankName,
    accountName: row.accountName,
    accountNumber: row.accountNumber,
    pickupAddress: row.pickupAddress,
    deliveryFee: row.deliveryFee,
    deliveryCoverage: row.deliveryCoverage,
    announcement: row.announcement,
    announcementEnabled: row.announcementEnabled,
  };
}

export const getSettings = cache(async (): Promise<StoreSettings> => {
  return safe(async () => {
    const db = getDb();
    const [row] = await db.select().from(storeSettings).where(eq(storeSettings.id, 1));
    if (row) return toSettings(row);
    const [created] = await db.insert(storeSettings).values({ id: 1, ...DEFAULT_SETTINGS }).onConflictDoNothing().returning();
    return created ? toSettings(created) : DEFAULT_SETTINGS;
  }, DEFAULT_SETTINGS);
});

export async function updateSettings(input: StoreSettings) {
  const [row] = await getDb()
    .insert(storeSettings)
    .values({ id: 1, ...input })
    .onConflictDoUpdate({ target: storeSettings.id, set: { ...input, updatedAt: new Date() } })
    .returning();
  return toSettings(row);
}

/* ----------------------------- Categories ----------------------------- */

export const getCategories = cache(async (): Promise<Category[]> =>
  safe(() => getDb().select().from(categories).orderBy(asc(categories.sortOrder), asc(categories.name)), []),
);

export function buildCategoryTree(rows: Category[]): CategoryNode[] {
  const nodes = new Map<number, CategoryNode>(rows.map((c) => [c.id, { ...c, children: [] }]));
  const roots: CategoryNode[] = [];
  for (const n of nodes.values()) {
    const parent = n.parentId ? nodes.get(n.parentId) : undefined;
    if (parent) parent.children.push(n);
    else roots.push(n);
  }
  return roots;
}

export const getCategoryTree = cache(async () => buildCategoryTree(await getCategories()));

async function uniqueCategorySlug(name: string, ignoreId?: number) {
  const db = getDb();
  const base = slugify(name);
  for (let i = 0; i < 50; i++) {
    const slug = i === 0 ? base : `${base}-${i + 1}`;
    const [hit] = await db.select({ id: categories.id }).from(categories).where(eq(categories.slug, slug));
    if (!hit || hit.id === ignoreId) return slug;
  }
  return `${base}-${Date.now()}`;
}

async function assertValidParent(parentId: number | null, selfId?: number) {
  if (parentId == null) return;
  if (parentId === selfId) throw new ApiError(400, "A category cannot be its own parent.");
  const [parent] = await getDb().select().from(categories).where(eq(categories.id, parentId));
  if (!parent) throw new ApiError(400, "Parent category not found.");
  if (parent.parentId != null) throw new ApiError(400, "Categories can only be nested one level deep.");
  if (selfId != null) {
    const [child] = await getDb().select({ id: categories.id }).from(categories).where(eq(categories.parentId, selfId)).limit(1);
    if (child) throw new ApiError(400, "This category has sub-categories, so it cannot become a sub-category.");
  }
}

export async function createCategory(input: CategoryInput) {
  await assertValidParent(input.parentId);
  const slug = await uniqueCategorySlug(input.name);
  const [row] = await getDb().insert(categories).values({ ...input, slug }).returning();
  return row;
}

export async function updateCategory(id: number, input: CategoryInput) {
  await assertValidParent(input.parentId, id);
  const slug = await uniqueCategorySlug(input.name, id);
  const [row] = await getDb().update(categories).set({ ...input, slug }).where(eq(categories.id, id)).returning();
  if (!row) throw new ApiError(404, "Category not found.");
  return row;
}

export async function deleteCategory(id: number) {
  const [row] = await getDb().delete(categories).where(eq(categories.id, id)).returning();
  if (!row) throw new ApiError(404, "Category not found.");
}

/* ------------------------------ Products ------------------------------ */

export type ProductSort = "newest" | "price-asc" | "price-desc" | "deals";

export type ListOptions = {
  q?: string;
  categorySlug?: string;
  sort?: ProductSort;
  limit?: number;
  offset?: number;
  dealsOnly?: boolean;
  featuredOnly?: boolean;
  includeInactive?: boolean;
};

export async function listProducts(o: ListOptions = {}): Promise<{ items: Product[]; total: number }> {
  const db = getDb();
  const conds: SQL[] = [];
  if (!o.includeInactive) conds.push(eq(products.isActive, true));
  if (o.featuredOnly) conds.push(eq(products.isFeatured, true));
  if (o.dealsOnly) conds.push(sql`${products.discountPrice} is not null and ${products.discountPrice} < ${products.originalPrice}`);
  if (o.q) {
    const like = `%${o.q.replace(/[\\%_]/g, "\\$&")}%`;
    conds.push(or(ilike(products.name, like), ilike(products.productCode, like), ilike(products.description, like)) as SQL);
  }
  if (o.categorySlug) {
    const [cat] = await db.select().from(categories).where(eq(categories.slug, o.categorySlug));
    if (!cat) return { items: [], total: 0 };
    const kids = await db.select({ id: categories.id }).from(categories).where(eq(categories.parentId, cat.id));
    conds.push(inArray(products.categoryId, [cat.id, ...kids.map((k) => k.id)]));
  }

  const effective = sql`coalesce(${products.discountPrice}, ${products.originalPrice})`;
  const dealPct = sql`coalesce((${products.originalPrice} - ${products.discountPrice})::float / ${products.originalPrice}, 0)`;
  const order =
    o.sort === "price-asc" ? [asc(effective)] : o.sort === "price-desc" ? [desc(effective)] : o.sort === "deals" ? [desc(dealPct), desc(products.createdAt)] : [desc(products.createdAt)];

  const where = conds.length ? and(...conds) : undefined;
  const [items, [{ total }]] = await Promise.all([
    db.select().from(products).where(where).orderBy(...order).limit(o.limit ?? 24).offset(o.offset ?? 0),
    db.select({ total: count() }).from(products).where(where),
  ]);
  return { items, total };
}

export const safeProducts = (o: ListOptions) => safe(() => listProducts(o), { items: [] as Product[], total: 0 });

export async function getProductBySlug(slug: string) {
  const [row] = await getDb().select().from(products).where(and(eq(products.slug, slug), eq(products.isActive, true)));
  return row ?? null;
}

export async function getProductById(id: string) {
  const [row] = await getDb().select().from(products).where(eq(products.id, id));
  return row ?? null;
}

export async function relatedProducts(p: Product, limit = 4) {
  if (p.categoryId == null) return [];
  return getDb()
    .select()
    .from(products)
    .where(and(eq(products.categoryId, p.categoryId), eq(products.isActive, true), sql`${products.id} <> ${p.id}`))
    .orderBy(desc(products.createdAt))
    .limit(limit);
}

function productFields(input: ProductInput) {
  return {
    name: input.name,
    description: input.description,
    categoryId: input.categoryId,
    originalPrice: input.originalPrice,
    discountPrice: input.discountPrice,
    stock: input.stock,
    sizes: [...new Set(input.sizes)],
    colors: input.colors,
    images: input.images,
    isFeatured: input.isFeatured,
    isActive: input.isActive,
  };
}

export async function createProduct(input: ProductInput) {
  const db = getDb();
  const supplied = input.productCode?.trim().toUpperCase();
  for (let attempt = 0; attempt < 5; attempt++) {
    const code = supplied || generateProductCode();
    try {
      const [row] = await db
        .insert(products)
        .values({ ...productFields(input), productCode: code, slug: `${slugify(input.name)}-${code.toLowerCase()}` })
        .returning();
      return row;
    } catch (e) {
      if (isUniqueViolation(e)) {
        if (supplied) throw new ApiError(409, "That Product ID is already in use.");
        continue;
      }
      if (isFkViolation(e)) throw new ApiError(400, "Selected category does not exist.");
      throw e;
    }
  }
  throw new ApiError(500, "Could not generate a unique Product ID. Please try again.");
}

export async function updateProduct(id: string, input: ProductInput) {
  const db = getDb();
  const existing = await getProductById(id);
  if (!existing) throw new ApiError(404, "Product not found.");
  const code = input.productCode?.trim().toUpperCase() || existing.productCode;
  try {
    const [row] = await db
      .update(products)
      .set({ ...productFields(input), productCode: code, slug: `${slugify(input.name)}-${code.toLowerCase()}`, updatedAt: new Date() })
      .where(eq(products.id, id))
      .returning();
    return row;
  } catch (e) {
    if (isUniqueViolation(e)) throw new ApiError(409, "That Product ID is already in use.");
    if (isFkViolation(e)) throw new ApiError(400, "Selected category does not exist.");
    throw e;
  }
}

export async function deleteProduct(id: string) {
  const [row] = await getDb().delete(products).where(eq(products.id, id)).returning();
  if (!row) throw new ApiError(404, "Product not found.");
  return row;
}

export function allProductImages(p: Pick<Product, "images" | "colors">) {
  return [...new Set([...p.images, ...p.colors.flatMap((c) => c.images)])];
}

/* ------------------------------- Orders ------------------------------- */

export const listOrders = (limit = 200) => getDb().select().from(orders).orderBy(desc(orders.createdAt)).limit(limit);

export async function updateOrderStatus(id: number, status: OrderStatus) {
  const [row] = await getDb().update(orders).set({ status }).where(eq(orders.id, id)).returning();
  if (!row) throw new ApiError(404, "Order not found.");
  return row;
}

export async function deleteOrder(id: number) {
  const [row] = await getDb().delete(orders).where(eq(orders.id, id)).returning();
  if (!row) throw new ApiError(404, "Order not found.");
}

export async function dashboardStats() {
  const db = getDb();
  const [[p], [active], [low], [pending], [cats], recent] = await Promise.all([
    db.select({ n: count() }).from(products),
    db.select({ n: count() }).from(products).where(eq(products.isActive, true)),
    db.select({ n: count() }).from(products).where(and(eq(products.isActive, true), lte(products.stock, 3))),
    db.select({ n: count() }).from(orders).where(eq(orders.status, "pending")),
    db.select({ n: count() }).from(categories),
    db.select().from(orders).orderBy(desc(orders.createdAt)).limit(5),
  ]);
  return { products: p.n, active: active.n, lowStock: low.n, pendingOrders: pending.n, categories: cats.n, recent };
}
