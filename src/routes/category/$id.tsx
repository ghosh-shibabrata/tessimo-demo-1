import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { categories, products } from "@/lib/catalog";
import { applyListing, parseListSearch } from "@/lib/listing";
import { categoryImage } from "@/lib/product-images";
import { Breadcrumb, EmptyState, Filters, ProductGrid } from "@/components/shop";
export const Route = createFileRoute("/category/$id")({
  validateSearch: parseListSearch,
  loader: ({ params }) => { const c = categories.find((x) => x.id === params.id); if (!c) throw notFound(); return c; },
  head: ({ loaderData }) => { const T = `${loaderData?.name ?? "Category"} — Tessimo`; const D = "Shop this category with 10-minute delivery."; return { meta: [{ title: T }, { name: "description", content: D },{ property: "og:title", content: T },{ property: "og:description", content: D },{ property: "og:type", content: "website" },{ name: "twitter:card", content: "summary_large_image" }] }; },
  component: Page,
  notFoundComponent: () => <main className="p-10 text-center">Category not found. <Link to="/categories" className="text-primary">See all</Link></main>,
  errorComponent: () => <main className="p-10 text-center">Something went wrong.</main>,
});
function Page() {
  const c = Route.useLoaderData();
  const s = Route.useSearch();
  const navigate = Route.useNavigate();
  const items = applyListing(products.filter((p) => p.category === c.id), s);
  return (
    <main className="mx-auto max-w-7xl px-4 py-6 pb-24">
      <Breadcrumb items={[{ label: "Home", to: "/" }, { label: "Categories", to: "/categories" }, { label: c.name }]} />
      <div className="mb-3 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
        {categories.map((x) => {
          const thumb = categoryImage(x.id);
          return (
            <Link key={x.id} to="/category/$id" params={{ id: x.id }} search={s} className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${x.id === c.id ? "border-primary bg-primary/10 text-primary" : "hover:border-primary/40"}`}>
              {thumb ? <img src={thumb} alt="" width={18} height={18} className="size-4.5 rounded-full object-cover" /> : <span>{x.emoji}</span>}
              {x.name}
            </Link>
          );
        })}
      </div>
      <h1 className="text-2xl font-extrabold">{c.name}</h1>
      <div className="my-4"><Filters value={s} onChange={(v) => navigate({ to: ".", search: (prev) => ({ ...prev, ...v }) })} /></div>
      {items.length ? <ProductGrid items={items} /> : <EmptyState title="No products match" text="Try a different price range or offer filter." action={<button onClick={() => navigate({ to: ".", search: {} })} className="rounded-xl bg-primary px-5 py-2.5 font-bold text-primary-foreground">Clear filters</button>} />}
    </main>
  );
}
