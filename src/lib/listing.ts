import { discountPct, type Product } from "./catalog";

export type ListSearch = { q?: string | undefined; sort?: string | undefined; price?: string | undefined; disc?: number | undefined };
export const sortOptions = [
  { id: "popular", label: "Popularity" },
  { id: "price-asc", label: "Price: Low to High" },
  { id: "price-desc", label: "Price: High to Low" },
  { id: "discount", label: "Biggest discount" },
];
export const priceOptions = [
  { id: "all", label: "Any price" },
  { id: "u50", label: "Under ₹50" },
  { id: "50-100", label: "₹50 – ₹100" },
  { id: "100-200", label: "₹100 – ₹200" },
  { id: "o200", label: "Above ₹200" },
];
export const discOptions = [0, 10, 20];

export function parseListSearch(s: Record<string, unknown>): ListSearch {
  const out: ListSearch = {};
  if (typeof s["q"] === "string" && s["q"]) out.q = s["q"];
  if (typeof s["sort"] === "string") out.sort = s["sort"];
  if (typeof s["price"] === "string") out.price = s["price"];
  const d = Number(s["disc"]);
  if (Number.isFinite(d) && d > 0) out.disc = d;
  return out;
}

function inPrice(p: Product, price?: string) {
  switch (price) {
    case "u50": return p.price < 50;
    case "50-100": return p.price >= 50 && p.price <= 100;
    case "100-200": return p.price > 100 && p.price <= 200;
    case "o200": return p.price > 200;
    default: return true;
  }
}
export function applyListing(items: Product[], s: ListSearch) {
  const out = items.filter((p) => inPrice(p, s.price) && discountPct(p) >= (s.disc ?? 0));
  const sort = s.sort ?? "popular";
  return [...out].sort((a, b) =>
    sort === "price-asc" ? a.price - b.price : sort === "price-desc" ? b.price - a.price : sort === "discount" ? discountPct(b) - discountPct(a) : b.popularity - a.popularity,
  );
}
export function searchProducts(items: Product[], q: string, categoryName: (id: string) => string) {
  const t = q.trim().toLowerCase();
  if (!t) return items;
  return items.filter((p) => p.name.toLowerCase().includes(t) || p.brand.toLowerCase().includes(t) || categoryName(p.category).toLowerCase().includes(t));
}
