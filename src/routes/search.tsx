import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect } from "react";
import { categories, products } from "@/lib/catalog";
import { applyListing, parseListSearch, searchProducts } from "@/lib/listing";
import { EmptyState, Filters, ProductGrid } from "@/components/shop";
export const Route = createFileRoute("/search")({
  validateSearch: parseListSearch,
  head: () => { const T = "Search — Tessimo"; const D = "Search groceries and essentials on Tessimo."; return { meta: [{ title: T }, { name: "description", content: D },{ property: "og:title", content: T },{ property: "og:description", content: D },{ property: "og:type", content: "website" },{ name: "twitter:card", content: "summary_large_image" }] }; },
  component: Page,
});
function Page() {
  const s = Route.useSearch();
  const navigate = Route.useNavigate();
  const name = (id: string) => categories.find((c) => c.id === id)?.name ?? "";
  const items = applyListing(searchProducts(products, s.q ?? "", name), s);
  const count = items.length;
  useEffect(() => {
    const q = s.q?.trim();
    if (!q) return;
    const t = setTimeout(() => window.__lovableEvents?.track?.("project.search_performed", { query_length: q.length, result_count: count, source: "search_page" }), 800);
    return () => clearTimeout(t);
  }, [s.q, count]);
  return (
    <main className="mx-auto max-w-7xl px-4 py-6 pb-24">
      <input autoFocus aria-label="Search" value={s.q ?? ""} onChange={(e) => navigate({ to: ".", search: (prev) => ({ ...prev, q: e.target.value || undefined }), replace: true })}
        placeholder="Search by product, brand or category" className="w-full rounded-xl border bg-muted/60 px-4 py-3 text-sm outline-hidden focus:border-primary focus:bg-background" />
      {!s.q && <div className="mt-3 flex flex-wrap gap-2">{["milk", "chips", "bread", "fruits", "coffee"].map((t) => <Link key={t} to="/search" search={{ q: t }} className="rounded-full border px-3 py-1 text-xs font-semibold hover:border-primary">{t}</Link>)}</div>}
      <h1 className="mt-6 text-xl font-extrabold">{s.q ? `Results for "${s.q}"` : "All products"} <span className="text-sm font-medium text-muted-foreground">({items.length})</span></h1>
      <div className="my-4"><Filters value={s} onChange={(v) => navigate({ to: ".", search: (prev) => ({ ...prev, ...v }) })} /></div>
      {items.length ? <ProductGrid items={items} /> : <EmptyState title="Nothing found" text="Try searching for milk, bread, chips or browse categories." action={<Link to="/categories" className="rounded-xl bg-primary px-5 py-2.5 font-bold text-primary-foreground">Browse categories</Link>} />}
    </main>
  );
}
