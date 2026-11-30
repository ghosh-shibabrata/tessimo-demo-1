import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronRight, Sparkles, Zap } from "lucide-react";
import { ProductRail, seeAllClass } from "@/components/shop";
import { PremiumCategoryCarousel3D } from "@/components/PremiumCategoryCarousel3D";
import { PremiumDeliveryDrone3D } from "@/components/PremiumDeliveryDrone3D";
import { Tilt3D } from "@/components/Tilt3D";
import { useCart } from "@/lib/cart";
import { categories, discountPct, products } from "@/lib/catalog";
import { categoryImage, productImage } from "@/lib/product-images";
import heroImg from "@/assets/hero-groceries.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Tessimo Quick Commerce — Groceries in 10 minutes" },
      { name: "description", content: "Order groceries, snacks and essentials delivered in minutes with Tessimo." },
      { property: "og:title", content: "Tessimo Quick Commerce" },
      { property: "og:description", content: "Groceries and essentials delivered in 10 minutes." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const byPop = [...products].sort((a, b) => b.popularity - a.popularity);
const deals = [...products].sort((a, b) => discountPct(b) - discountPct(a)).filter((p) => discountPct(p) >= 15);
const frequent = ["p6", "p7", "p8", "p3", "p4", "p1", "p10", "p18"].map((id) => products.find((p) => p.id === id)!).filter(Boolean);
const recommended = products.filter((p) => ["snacks", "drinks", "instant"].includes(p.category));
const SeeAll = ({ children }: { children: React.ReactNode }) => <span className={seeAllClass}>{children}<ChevronRight className="size-4" /></span>;

function Index() {
  const { itemAddedSignal } = useCart();
  const fruitThumb = productImage("p2");
  const chocoThumb = productImage("p14");

  return (
    <main className="mx-auto max-w-7xl px-4 py-5 pb-24">
      <PremiumCategoryCarousel3D />

      <section className="grid gap-3 md:grid-cols-3">
        <Tilt3D maxTilt={4} className="rounded-3xl md:col-span-2">
          <div className="surface-3d preserve-3d relative h-full overflow-hidden rounded-3xl border border-white/15 bg-hero text-primary-foreground">
            <img src={heroImg} alt="Fresh groceries in a paper bag" width={1536} height={768} fetchPriority="high" className="absolute inset-0 h-full w-full scale-[1.03] object-cover object-right transition-transform duration-500" />
            <div className="absolute inset-0 bg-linear-to-r from-[#061812] via-hero/88 to-hero/40" />
            <div className="preserve-3d relative grid h-full items-center gap-4 p-6 sm:grid-cols-[1.25fr_0.95fr] md:p-8">
              <div className="preserve-3d max-w-md">
                <span className="animate-float-3d inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-xs font-extrabold tracking-wide text-accent-foreground shadow-md ring-1 ring-white/30 [transform:translateZ(26px)]"><Zap className="size-3" />10–15 min express</span>
                <h1 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight drop-shadow-sm [transform:translateZ(20px)] md:text-4xl">Groceries delivered before your chai gets cold.</h1>
                <p className="mt-2 text-sm text-white/85 [transform:translateZ(14px)]">Hand-picked produce, artisanal dairy and daily essentials at studio-curated prices.</p>
                <Link to="/search" className="btn-3d mt-5 inline-block rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground [transform:translateZ(24px)] hover:brightness-110">Shop collection</Link>
              </div>
              <PremiumDeliveryDrone3D
                onItemAdded={itemAddedSignal}
                className="h-[190px] w-full rounded-2xl border border-white/20 bg-slate-950/45 shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] backdrop-blur-xl [transform:translateZ(22px)] sm:h-[225px]"
              />
            </div>
          </div>
        </Tilt3D>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-1">
          <Tilt3D maxTilt={7} className="rounded-3xl">
            <Link to="/category/$id" params={{ id: "fruits" }} className="surface-3d preserve-3d group relative block h-full overflow-hidden rounded-3xl bg-linear-to-br from-amber-300 via-accent to-amber-400 p-5 text-accent-foreground ring-1 ring-inset ring-white/45 transition hover:brightness-[1.03]">
              {fruitThumb && <img src={fruitThumb} alt="" width={72} height={72} className="pointer-events-none absolute -bottom-2 -right-2 size-20 rounded-2xl object-cover opacity-90 shadow-lg ring-2 ring-white/60 transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-3 [transform:translateZ(18px)]" />}
              <p className="relative text-[11px] font-extrabold tracking-wider uppercase opacity-80 [transform:translateZ(12px)]">Fresh harvest</p>
              <p className="relative mt-1 max-w-[82%] text-lg font-extrabold leading-snug [transform:translateZ(20px)] md:text-xl">Up to 25% off fruits & veggies</p>
            </Link>
          </Tilt3D>
          <Tilt3D maxTilt={7} className="rounded-3xl">
            <Link to="/cart" className="surface-3d preserve-3d group relative block h-full overflow-hidden rounded-3xl bg-linear-to-br from-indigo-600 via-secondary to-blue-700 p-5 text-secondary-foreground ring-1 ring-inset ring-white/25 transition hover:brightness-[1.04]">
              {chocoThumb && <img src={chocoThumb} alt="" width={72} height={72} className="pointer-events-none absolute -bottom-2 -right-2 size-20 rounded-2xl object-cover opacity-90 shadow-lg ring-2 ring-white/40 transition-transform duration-300 group-hover:scale-105 group-hover:rotate-3 [transform:translateZ(18px)]" />}
              <p className="relative text-[11px] font-extrabold tracking-wider uppercase opacity-85 [transform:translateZ(12px)]">Code TESSIMO50</p>
              <p className="relative mt-1 max-w-[82%] text-lg font-extrabold leading-snug [transform:translateZ(20px)] md:text-xl">₹50 off on orders above ₹299</p>
            </Link>
          </Tilt3D>
        </div>
      </section>

      <Tilt3D maxTilt={3} className="mt-4 rounded-2xl">
        <Link to="/assistant" className="surface-3d preserve-3d flex items-center gap-4 rounded-2xl border border-emerald-500/25 bg-linear-to-r from-[#0a1f18] via-[#0e2a20] to-[#0b1929] p-4 text-white shadow-lg transition hover:border-emerald-400/50">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-emerald-400/20 text-emerald-300 shadow-inner ring-1 ring-emerald-300/35 [transform:translateZ(18px)]"><Sparkles className="size-5" /></span>
          <div className="min-w-0 flex-1 [transform:translateZ(12px)]">
            <p className="font-extrabold tracking-tight">Tessimo AI Concierge</p>
            <p className="truncate text-sm text-emerald-100/75">Describe a meal or craving — get a curated cart in seconds.</p>
          </div>
          <span className="hidden rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-emerald-200 ring-1 ring-white/20 sm:inline [transform:translateZ(14px)]">Try AI →</span>
          <ChevronRight className="size-5 text-emerald-300 sm:hidden [transform:translateZ(14px)]" />
        </Link>
      </Tilt3D>

      <section className="mt-8">
        <div className="mb-3 flex items-end justify-between"><h2 className="text-lg font-extrabold tracking-tight md:text-xl">Shop by category</h2><Link to="/categories"><SeeAll>See all</SeeAll></Link></div>
        <div className="grid grid-cols-4 gap-2.5 md:grid-cols-8 md:gap-3">
          {categories.map((c) => {
            const img = categoryImage(c.id);
            return (
              <Tilt3D key={c.id} maxTilt={10} className="rounded-2xl">
                <Link to="/category/$id" params={{ id: c.id }} className="preserve-3d group flex flex-col items-center gap-2 text-center">
                  <span className="surface-3d relative aspect-square w-full overflow-hidden rounded-2xl border border-black/5 bg-linear-to-b from-muted to-muted/50 p-1.5 shadow-sm transition duration-200 group-hover:-translate-y-1 group-hover:border-primary/40 group-hover:shadow-lg [transform:translateZ(16px)]">
                    {img ? (
                      <img src={img} alt={c.name} width={240} height={240} loading="lazy" className="h-full w-full rounded-xl object-cover shadow-inner transition-transform duration-300 group-hover:scale-108" />
                    ) : (
                      <span className="grid h-full w-full place-items-center text-4xl md:text-5xl">{c.emoji}</span>
                    )}
                  </span>
                  <span className="text-[11px] font-semibold leading-tight text-foreground/90 md:text-xs">{c.name}</span>
                </Link>
              </Tilt3D>
            );
          })}
        </div>
      </section>

      <ProductRail title="Bestsellers" items={byPop.slice(0, 12)} seeAll={<Link to="/search" search={{ sort: "popular" }}><SeeAll>See all</SeeAll></Link>} />
      <ProductRail title="Today's deals" items={deals} seeAll={<Link to="/search" search={{ sort: "discount", disc: 10 }}><SeeAll>See all</SeeAll></Link>} />
      <ProductRail title="Frequently bought" items={frequent} seeAll={<Link to="/category/$id" params={{ id: "dairy" }}><SeeAll>See all</SeeAll></Link>} />
      <ProductRail title="Recommended for you" items={recommended} seeAll={<Link to="/category/$id" params={{ id: "snacks" }}><SeeAll>See all</SeeAll></Link>} />
    </main>
  );
}
