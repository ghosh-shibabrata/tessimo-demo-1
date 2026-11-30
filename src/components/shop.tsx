import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { useState } from "react";
import { ChevronDown, ChevronRight, Home, LayoutGrid, MapPin, Minus, Plus, Search, ShoppingBag, ShoppingCart, User, Zap, Check, Sparkles } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { addresses, useCart } from "@/lib/cart";
import { categories, discountPct, products, type Product } from "@/lib/catalog";
import { categoryImage, productImage } from "@/lib/product-images";
import { priceOptions, sortOptions, discOptions, type ListSearch } from "@/lib/listing";
import logo from "@/assets/tessimo-logo.jpg.asset.json";
import { Tilt3D } from "@/components/Tilt3D";

export function Logo() {
  return (
    <Link to="/" className="group flex shrink-0 items-center gap-2">
      <img src={logo.url} alt="" width={36} height={36} className="size-9 rounded-xl shadow-md ring-1 ring-black/5 transition-transform duration-200 group-hover:scale-105 group-hover:-rotate-3" />
      <span className="text-xl font-extrabold tracking-tight text-foreground">tessimo</span>
    </Link>
  );
}

export function LocationSelector() {
  const { allAddresses, address, addressId, setAddressId } = useCart();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="min-w-0 rounded-xl px-2 py-1 text-left transition hover:bg-muted">
        <p className="flex items-center gap-1 text-sm font-extrabold"><Zap className="size-4 fill-accent text-accent-foreground" />Delivery in 10 minutes</p>
        <p className="flex items-center gap-1 text-xs text-muted-foreground"><MapPin className="size-3 shrink-0" /><span className="max-w-48 truncate">{address.label} · {address.line}</span><ChevronDown className="size-3 shrink-0" /></p>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-72">
        <DropdownMenuLabel>Deliver to</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {allAddresses.map((a) => (
          <DropdownMenuItem key={a.id} onSelect={() => setAddressId(a.id)} className="items-start gap-2">
            <MapPin className="mt-0.5 size-4 text-primary" />
            <div className="min-w-0 flex-1"><p className="font-semibold">{a.label}</p><p className="truncate text-xs text-muted-foreground">{a.line}</p></div>
            {a.id === addressId && <Check className="size-4 text-primary" />}
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link to="/profile" className="font-semibold text-primary">+ Manage / add address</Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function SearchBox({ className = "" }: { className?: string }) {
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const t = q.trim().toLowerCase();
  const suggestions = t ? products.filter((p) => p.name.toLowerCase().includes(t) || p.brand.toLowerCase().includes(t)).slice(0, 6) : [];
  const cats = t ? categories.filter((c) => c.name.toLowerCase().includes(t)).slice(0, 2) : [];
  const go = () => { setOpen(false); if (q.trim()) window.__lovableEvents?.track?.("project.search_performed", { query_length: q.trim().length, result_count: suggestions.length, source: "header" }); navigate({ to: "/search", search: q.trim() ? { q: q.trim() } : {} }); };
  return (
    <form onSubmit={(e) => { e.preventDefault(); go(); }} className={`relative ${className}`}>
      <label className="flex items-center gap-2 rounded-xl border bg-muted/60 px-3 py-2.5 transition focus-within:border-primary focus-within:bg-background">
        <Search className="size-4 shrink-0 text-muted-foreground" />
        <input value={q} onChange={(e) => { setQ(e.target.value); setOpen(true); }} onFocus={() => setOpen(true)} onBlur={() => setTimeout(() => setOpen(false), 150)}
          aria-label="Search products" placeholder='Search "milk", "chips", "apples"' className="w-full min-w-0 bg-transparent text-sm outline-hidden" />
      </label>
      {open && (suggestions.length > 0 || cats.length > 0) && (
        <div className="absolute inset-x-0 top-full z-40 mt-2 overflow-hidden rounded-xl border bg-popover shadow-xl">
          {cats.map((c) => {
            const cImg = categoryImage(c.id);
            return (
              <Link key={c.id} to="/category/$id" params={{ id: c.id }} className="flex items-center gap-3 px-3 py-2 text-sm hover:bg-muted">
                {cImg ? <img src={cImg} alt="" width={32} height={32} className="size-8 rounded-md object-cover ring-1 ring-black/5" /> : <span className="text-xl">{c.emoji}</span>}
                <span className="flex-1 font-medium">{c.name}</span>
                <span className="text-xs text-muted-foreground">Category</span>
              </Link>
            );
          })}
          {suggestions.map((p) => (
            <Link key={p.id} to="/product/$id" params={{ id: p.id }} className="flex items-center gap-3 px-3 py-2 text-sm hover:bg-muted">
              <img src={productImage(p.id)} alt="" width={32} height={32} className="size-8 rounded-md object-cover" />
              <span className="min-w-0 flex-1 truncate">{p.name}</span><span className="font-semibold">₹{p.price}</span>
            </Link>
          ))}
        </div>
      )}
    </form>
  );
}

export function Header() {
  const { count, bill } = useCart();
  return (
    <header className="sticky top-0 z-30 border-b border-border/70 bg-background/85 shadow-[0_8px_30px_-18px_rgba(15,23,42,0.18)] backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 md:gap-5">
        <Logo />
        <div className="hidden border-l pl-3 md:block"><LocationSelector /></div>
        <SearchBox className="hidden flex-1 md:block" />
        <div className="ml-auto flex items-center gap-2 md:ml-0">
          <Link to="/assistant" className="hidden items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold text-primary transition hover:bg-muted md:flex"><Sparkles className="size-5" />AI cart</Link>
          <Link to="/assistant" aria-label="AI cart assistant" className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary md:hidden"><Sparkles className="size-5" /></Link>
          <Link to="/profile" className="hidden items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold transition hover:bg-muted md:flex"><User className="size-5" />Account</Link>
          <Link to="/cart" className="btn-3d hidden items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-primary-foreground transition hover:brightness-110 md:flex">
            <ShoppingCart className="size-5" />
            {count > 0 ? <span className="leading-tight">{count} item{count > 1 ? "s" : ""}<br />₹{bill.itemsTotal}</span> : "My Cart"}
          </Link>
        </div>
      </div>
      <div className="space-y-2 px-4 pb-3 md:hidden">
        <LocationSelector />
        <SearchBox />
      </div>
    </header>
  );
}

export function BottomNav() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const { count } = useCart();
  const items = [
    { to: "/", label: "Home", icon: Home, match: (p: string) => p === "/" },
    { to: "/categories", label: "Categories", icon: LayoutGrid, match: (p: string) => p.startsWith("/categor") },
    { to: "/search", label: "Search", icon: Search, match: (p: string) => p.startsWith("/search") },
    { to: "/cart", label: "Cart", icon: ShoppingCart, match: (p: string) => p === "/cart" || p === "/checkout" },
    { to: "/profile", label: "Profile", icon: User, match: (p: string) => p.startsWith("/profile") },
  ] as const;
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
      {items.map(({ to, label, icon: I, match }) => {
        const active = match(path);
        return (
          <Link key={to} to={to} className={`relative flex flex-col items-center gap-0.5 py-2 text-[11px] font-semibold ${active ? "text-primary" : "text-muted-foreground"}`}>
            <I className="size-5" />{label}
            {to === "/cart" && count > 0 && <span className="absolute right-1/4 top-1 grid min-w-4 place-items-center rounded-full bg-accent px-1 text-[10px] font-bold text-accent-foreground">{count}</span>}
          </Link>
        );
      })}
    </nav>
  );
}

export function QtyButton({ id, size = "sm" }: { id: string; size?: "sm" | "lg" }) {
  const { qty, add, remove } = useCart();
  const n = qty[id] ?? 0;
  const pad = size === "lg" ? "h-11 min-w-32 text-base" : "h-8 min-w-[72px] text-xs";
  if (n === 0)
    return <button onClick={(e) => { e.preventDefault(); add(id); }} className={`${pad} rounded-lg border border-primary bg-background px-4 font-extrabold text-primary transition hover:bg-primary/10 active:scale-95`}>ADD</button>;
  return (
    <div onClick={(e) => e.preventDefault()} className={`${pad} flex animate-in zoom-in-95 items-center justify-between rounded-lg bg-primary px-1 font-extrabold text-primary-foreground duration-150`}>
      <button aria-label="Decrease quantity" onClick={() => remove(id)} className="grid size-6 place-items-center rounded active:scale-90"><Minus className="size-3.5" /></button>
      <span key={n} className="animate-in fade-in slide-in-from-bottom-1 px-1 duration-150">{n}</span>
      <button aria-label="Increase quantity" onClick={() => add(id)} className="grid size-6 place-items-center rounded active:scale-90"><Plus className="size-3.5" /></button>
    </div>
  );
}

export function ProductImage({ p, className = "" }: { p: Product; className?: string }) {
  const src = productImage(p.id);
  return (
    <div className={`aspect-square overflow-hidden rounded-xl bg-muted ${className}`}>
      {src ? <img src={src} alt={p.name} width={816} height={816} loading="lazy" className="h-full w-full object-cover transition duration-300 group-hover:scale-105" /> : <span className="grid h-full place-items-center text-6xl">{p.emoji}</span>}
    </div>
  );
}

export function ProductCard({ p }: { p: Product }) {
  const off = discountPct(p);
  return (
    <Tilt3D maxTilt={7} className="h-full rounded-2xl">
      <Link to="/product/$id" params={{ id: p.id }} className="surface-3d preserve-3d group relative flex h-full flex-col rounded-2xl border bg-card p-2.5 transition duration-200 hover:border-primary/40 hover:shadow-xl">
        {off > 0 && <span className="absolute left-0 top-3 z-10 rounded-r-md bg-secondary px-1.5 py-0.5 text-[10px] font-extrabold text-secondary-foreground shadow-md [transform:translateZ(24px)]">{off}% OFF</span>}
        <ProductImage p={p} className="shadow-inner [transform:translateZ(14px)]" />
        <p className="mt-2 inline-flex w-fit items-center gap-1 rounded bg-muted px-1.5 py-0.5 text-[10px] font-bold text-muted-foreground [transform:translateZ(10px)]"><Zap className="size-3" />10 MINS</p>
        <p className="mt-1.5 truncate text-[11px] text-muted-foreground">{p.brand}</p>
        <h3 className="line-clamp-2 min-h-10 text-sm font-semibold leading-5">{p.name}</h3>
        <p className="text-xs text-muted-foreground">{p.unit}</p>
        <div className="mt-auto flex items-end justify-between gap-2 pt-3 [transform:translateZ(16px)]">
          <div><p className="text-sm font-extrabold">₹{p.price}</p>{off > 0 ? <p className="text-xs text-muted-foreground line-through">₹{p.mrp}</p> : <p className="text-xs">&nbsp;</p>}</div>
          <QtyButton id={p.id} />
        </div>
      </Link>
    </Tilt3D>
  );
}

export function ProductGrid({ items }: { items: Product[] }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
      {items.map((p) => <ProductCard key={p.id} p={p} />)}
    </div>
  );
}

export function SectionHeader({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="mb-3 flex items-end justify-between gap-3">
      <h2 className="text-lg font-extrabold tracking-tight md:text-xl">{title}</h2>
      {children}
    </div>
  );
}

export function ProductRail({ title, items, seeAll }: { title: string; items: Product[]; seeAll?: React.ReactNode }) {
  return (
    <section className="mt-10">
      <SectionHeader title={title}>{seeAll}</SectionHeader>
      <div className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 py-2 [scrollbar-width:none]">
        {items.map((p) => <div key={p.id} className="w-40 shrink-0 snap-start md:w-44"><ProductCard p={p} /></div>)}
      </div>
    </section>
  );
}

export const seeAllClass = "flex shrink-0 items-center text-sm font-bold text-primary hover:underline";

export function Filters({ value, onChange }: { value: ListSearch; onChange: (v: Partial<ListSearch>) => void }) {
  const chip = (active: boolean) => `shrink-0 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${active ? "border-primary bg-primary text-primary-foreground" : "bg-background hover:border-primary/60"}`;
  return (
    <div className="flex flex-wrap items-center gap-2">
      <label className="flex items-center gap-2 rounded-full border bg-background px-3 py-1.5 text-xs font-semibold">
        Sort
        <select aria-label="Sort by" value={value.sort ?? "popular"} onChange={(e) => onChange({ sort: e.target.value })} className="bg-transparent font-bold text-primary outline-hidden">
          {sortOptions.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
        </select>
      </label>
      <label className="flex items-center gap-2 rounded-full border bg-background px-3 py-1.5 text-xs font-semibold">
        Price
        <select aria-label="Price range" value={value.price ?? "all"} onChange={(e) => onChange({ price: e.target.value })} className="bg-transparent font-bold text-primary outline-hidden">
          {priceOptions.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
        </select>
      </label>
      {discOptions.map((d) => (
        <button key={d} onClick={() => onChange({ disc: d })} className={chip((value.disc ?? 0) === d)}>{d === 0 ? "All offers" : `${d}%+ off`}</button>
      ))}
    </div>
  );
}

export function EmptyState({ title, text, action }: { title: string; text: string; action?: React.ReactNode }) {
  return (
    <div className="surface-3d rounded-3xl border border-dashed bg-muted/30 px-6 py-14 text-center">
      <div className="mx-auto grid size-16 place-items-center rounded-2xl bg-primary/10 text-primary shadow-inner ring-1 ring-primary/20">
        <ShoppingBag className="size-8" />
      </div>
      <h3 className="mt-4 text-lg font-bold">{title}</h3>
      <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">{text}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Breadcrumb({ items }: { items: { label: string; to?: "/" | "/categories" }[] }) {
  return (
    <nav className="mb-4 flex items-center gap-1 text-xs text-muted-foreground">
      {items.map((it, i) => (
        <span key={i} className="flex items-center gap-1">
          {i > 0 && <ChevronRight className="size-3" />}
          {it.to ? <Link to={it.to} className="hover:text-foreground">{it.label}</Link> : <span className="text-foreground">{it.label}</span>}
        </span>
      ))}
    </nav>
  );
}

export function FloatingCartBar() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const { count, bill, lines } = useCart();
  if (count === 0 || path === "/cart" || path === "/checkout" || path.startsWith("/order")) {
    return null;
  }
  const preview = lines.slice(0, 3);
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-16 z-25 flex justify-center px-4 md:bottom-5">
      <Link
        to="/cart"
        className="pointer-events-auto surface-3d flex w-full max-w-md items-center justify-between gap-3 rounded-2xl border border-emerald-400/35 bg-[#071f17]/95 px-4 py-2.5 text-white shadow-2xl backdrop-blur-xl transition hover:scale-[1.01] active:scale-[0.99]"
      >
        <div className="flex items-center gap-2.5">
          <div className="flex -space-x-2">
            {preview.map(({ product }) => {
              const src = productImage(product.id);
              return src ? (
                <img
                  key={product.id}
                  src={src}
                  alt=""
                  width={32}
                  height={32}
                  className="size-8 rounded-full border-2 border-[#071f17] object-cover"
                />
              ) : (
                <span key={product.id} className="grid size-8 place-items-center rounded-full border-2 border-[#071f17] bg-white/10 text-xs">
                  {product.emoji}
                </span>
              );
            })}
          </div>
          <div className="leading-tight">
            <p className="text-xs font-extrabold">{count} item{count > 1 ? "s" : ""} · ₹{bill.total}</p>
            <p className="text-[11px] text-emerald-200/80">
              {bill.delivery === 0 ? "FREE 10-min delivery unlocked" : "10-min express dispatch"}
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 rounded-xl bg-primary px-3.5 py-2 text-xs font-extrabold text-primary-foreground shadow-sm">
          View Cart <ChevronRight className="size-3.5" />
        </span>
      </Link>
    </div>
  );
}
