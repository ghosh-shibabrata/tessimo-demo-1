import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import { Tilt3D } from "@/components/Tilt3D";
import { categories, products } from "@/lib/catalog";
import { categoryImage } from "@/lib/product-images";
export const Route = createFileRoute("/categories")({
  head: () => { const T = "All categories — Tessimo"; const D = "Browse every grocery category on Tessimo."; return { meta: [{ title: T }, { name: "description", content: D },{ property: "og:title", content: T },{ property: "og:description", content: D },{ property: "og:type", content: "website" },{ name: "twitter:card", content: "summary_large_image" }] }; },
  component: () => (
    <main className="mx-auto max-w-7xl px-4 py-6 pb-24">
      <h1 className="mb-4 text-2xl font-extrabold tracking-tight">All categories</h1>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
        {categories.map((c) => {
          const img = categoryImage(c.id);
          return (
            <Tilt3D key={c.id} maxTilt={8} className="rounded-2xl">
              <Link to="/category/$id" params={{ id: c.id }} className="surface-3d preserve-3d group flex items-center gap-3 rounded-2xl border bg-card p-3.5 transition hover:border-primary hover:shadow-lg">
                {img ? (
                  <img src={img} alt={c.name} width={64} height={64} className="size-14 shrink-0 rounded-xl object-cover shadow-sm ring-1 ring-black/5 transition-transform duration-200 group-hover:scale-105 [transform:translateZ(18px)]" />
                ) : (
                  <span className="text-4xl [transform:translateZ(18px)]">{c.emoji}</span>
                )}
                <div className="min-w-0 flex-1 [transform:translateZ(10px)]">
                  <p className="truncate font-bold">{c.name}</p>
                  <p className="text-xs text-muted-foreground">{products.filter((p) => p.category === c.id).length} items</p>
                </div>
                <ChevronRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
              </Link>
            </Tilt3D>
          );
        })}
      </div>
    </main>
  ),
});
