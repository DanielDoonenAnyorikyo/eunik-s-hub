type Priced = { originalPrice: number; discountPrice: number | null };

export const hasDiscount = (p: Priced) => p.discountPrice != null && p.discountPrice < p.originalPrice;
export const unitPrice = (p: Priced) => (hasDiscount(p) ? (p.discountPrice as number) : p.originalPrice);
export const discountPercent = (p: Priced) =>
  hasDiscount(p) ? Math.round((1 - (p.discountPrice as number) / p.originalPrice) * 100) : 0;

const nf = new Intl.NumberFormat("en-NG");
export const formatNaira = (n: number) => `₦${nf.format(n)}`;
