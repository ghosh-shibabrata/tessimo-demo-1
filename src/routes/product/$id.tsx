import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useEffect } from "react";
import { Zap, ShieldCheck, RotateCcw } from "lucide-react";
import { categories, discountPct, products } from "@/lib/catalog";
import { Breadcrumb, ProductImage, ProductRail, QtyButton } from "@/components/shop";
import { Tilt3D } from "@/components/Tilt3D";
export const Route = createFileRoute("/product/$id")({
  loader: ({ params }) => { const p = products.find((x) => x.id === params.id); if (!p) throw notFound(); return p; },
  head: ({ loaderData }) => { const T = `${loaderData?.name ?? "Product"} — Tessimo`; const D = loaderData?.description ?? "Product on Tessimo."; return { meta: [{ title: T }, { name: "description", content: D },{ property: "og:title", content: T },{ property: "og:description", content: D },{ property: "og:type", content: "website" },{ name: "twitter:card", content: "summary_large_image" }] }; },
  component: Page,
  notFoundComponent: () => <main className="p-10 text-center">Product not found. <Link to="/" className="text-primary">Go home</Link></main>,
  errorComponent: () => <main className="p-10 text-center">Something went wrong.</main>,
});
function Page() {
  const p = Route.useLoaderData();
  useEffect(() => { window.__lovableEvents?.track?.("project.product_viewed", { product_id: p.id, category: p.category, price: p.price }); }, [p.id]);
  const cat = categories.find((c) => c.id === p.category);
  const off = discountPct(p);
  const related = products.filter((x) => x.category === p.category && x.id !== p.id).concat(products.filter((x) => x.category !== p.category).slice(0, 4));
  return (
    <main className="mx-auto max-w-6xl px-4 py-6 pb-24">
      <Breadcrumb items={[{ label: "Home", to: "/" }, { label: cat?.name ?? "", to: "/categories" }, { label: p.name }]} />
      <div className="grid gap-8 md:grid-cols-2">
        <Tilt3D maxTilt={12} className="rounded-3xl">
          <div className="surface-3d preserve-3d relative rounded-3xl">
            <ProductImage p={p} className="rounded-3xl border" />
            {off > 0 && (
              <span className="animate-float-3d absolute left-4 top-4 rounded-full bg-secondary px-3 py-1 text-xs font-extrabold text-secondary-foreground shadow-lg [transform:translateZ(28px)]">
                {off}% OFF
              </span>
            )}
            <span className="absolute bottom-4 right-4 inline-flex items-center gap-1 rounded-full bg-background/90 px-3 py-1 text-xs font-bold shadow-md backdrop-blur [transform:translateZ(24px)]">
              <Zap className="size-3.5 text-primary" />10-min express
            </span>
          </div>
        </Tilt3D>
        <div>
          <p className="text-sm font-semibold text-primary">{p.brand}</p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight">{p.name}</h1>
          <p className="mt-1 text-muted-foreground">{p.unit}</p>
          <p className="mt-3 inline-flex items-center gap-1 rounded-md bg-muted px-2 py-1 text-xs font-bold"><Zap className="size-3" />Delivery in 10 minutes</p>
          <div className="mt-6 flex items-baseline gap-3"><span className="text-3xl font-extrabold">₹{p.price}</span>{off > 0 && <><span className="text-muted-foreground line-through">MRP ₹{p.mrp}</span><span className="rounded bg-secondary px-2 py-0.5 text-xs font-bold text-secondary-foreground">{off}% OFF</span></>}</div>
          <p className="text-xs text-muted-foreground">Inclusive of all taxes</p>
          <div className="mt-6"><QtyButton id={p.id} size="lg" /></div>
          <h2 className="mt-8 font-bold">About this product</h2>
          <p className="mt-1 text-sm text-muted-foreground">{p.description}</p>
          <div className="mt-6 grid grid-cols-2 gap-3 text-sm">
            <div className="flex items-center gap-2 rounded-xl border p-3"><ShieldCheck className="size-5 text-primary" />Quality checked</div>
            <div className="flex items-center gap-2 rounded-xl border p-3"><RotateCcw className="size-5 text-primary" />Easy returns</div>
          </div>
        </div>
      </div>
      <ProductRail title="You might also like" items={related.slice(0, 10)} />
    </main>
  );
}
