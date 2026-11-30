import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Tag, X, Truck } from "lucide-react";
import { useCart } from "@/lib/cart";
import { coupons, FREE_DELIVERY_ABOVE, products } from "@/lib/catalog";
import { EmptyState, ProductImage, ProductRail, QtyButton } from "@/components/shop";
export const Route = createFileRoute("/cart")({
  head: () => { const T = "Your cart — Tessimo"; const D = "Review your Tessimo cart."; return { meta: [{ title: T }, { name: "description", content: D },{ property: "og:title", content: T },{ property: "og:description", content: D },{ property: "og:type", content: "website" },{ name: "twitter:card", content: "summary_large_image" }] }; },
  component: Page,
});
export function BillCard() {
  const { bill } = useCart();
  const Row = ({ k, v, cls = "" }: { k: string; v: string; cls?: string }) => <div className={`flex justify-between ${cls}`}><dt>{k}</dt><dd>{v}</dd></div>;
  return (
    <dl className="space-y-2 text-sm">
      <Row k="MRP total" v={`₹${bill.mrpTotal}`} />
      {bill.savings > 0 && <Row k="Product discount" v={`−₹${bill.savings}`} cls="text-primary" />}
      {bill.couponOff > 0 && <Row k={`Coupon (${bill.couponApplied})`} v={`−₹${bill.couponOff}`} cls="text-primary" />}
      <Row k="Delivery fee" v={bill.delivery ? `₹${bill.delivery}` : "FREE"} />
      <Row k="Handling charge" v={`₹${bill.handling}`} />
      <div className="border-t pt-2"><Row k="To pay" v={`₹${bill.total}`} cls="text-base font-extrabold" /></div>
    </dl>
  );
}
function Page() {
  const { lines, bill, coupon, applyCoupon, removeCoupon, qty } = useCart();
  const [code, setCode] = useState("");
  const [err, setErr] = useState<string | null>(null);
  if (!lines.length) return <main className="mx-auto max-w-3xl px-4 py-10 pb-24"><EmptyState title="Your cart is empty" text="Add fresh groceries and essentials — delivered in 10 minutes." action={<Link to="/" className="rounded-xl bg-primary px-5 py-2.5 font-bold text-primary-foreground">Start shopping</Link>} /></main>;
  const left = Math.max(0, FREE_DELIVERY_ABOVE - bill.itemsTotal);
  const addons = products.filter((p) => !qty[p.id] && p.price <= 60).slice(0, 10);
  return (
    <main className="mx-auto grid max-w-6xl gap-6 px-4 py-6 pb-28 md:grid-cols-[1fr_380px]">
      <div className="min-w-0 space-y-4">
        <h1 className="text-2xl font-extrabold">My Cart</h1>
        <div className="rounded-2xl border bg-card p-4">
          <p className="flex items-center gap-2 text-sm font-semibold"><Truck className="size-4 text-primary" />{left > 0 ? <>Add <b>₹{left}</b> more for FREE delivery</> : "Yay! You get FREE delivery"}</p>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary transition-all duration-500" style={{ width: `${Math.min(100, (bill.itemsTotal / FREE_DELIVERY_ABOVE) * 100)}%` }} /></div>
        </div>
        <ul className="divide-y rounded-2xl border bg-card px-4">
          {lines.map(({ product: p, qty: n }) => (
            <li key={p.id} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 py-3">
              <Link to="/product/$id" params={{ id: p.id }}><ProductImage p={p} className="size-16" /></Link>
              <div className="min-w-0"><p className="truncate font-semibold">{p.name}</p><p className="text-xs text-muted-foreground">{p.unit}</p><p className="text-sm font-bold">₹{p.price * n} {p.mrp > p.price && <span className="text-xs font-normal text-muted-foreground line-through">₹{p.mrp * n}</span>}</p></div>
              <QtyButton id={p.id} />
            </li>
          ))}
        </ul>
        <ProductRail title="Add more & save" items={addons} />
      </div>
      <aside className="h-fit space-y-4 md:sticky md:top-24">
        <div className="rounded-2xl border bg-card p-4">
          <p className="mb-2 flex items-center gap-2 font-bold"><Tag className="size-4 text-primary" />Coupons</p>
          {coupon ? (
            <div className="flex items-center justify-between rounded-xl bg-primary/10 px-3 py-2 text-sm"><span><b>{coupon}</b> applied · saved ₹{bill.couponOff || bill.delivery === 0 ? bill.couponOff : 0}</span><button aria-label="Remove coupon" onClick={removeCoupon}><X className="size-4" /></button></div>
          ) : (
            <form onSubmit={(e) => { e.preventDefault(); setErr(applyCoupon(code)); }} className="flex gap-2">
              <input aria-label="Coupon code" value={code} onChange={(e) => setCode(e.target.value)} placeholder="Enter code" className="min-w-0 flex-1 rounded-lg border px-3 py-2 text-sm uppercase outline-hidden focus:border-primary" />
              <button className="rounded-lg bg-foreground px-4 text-sm font-bold text-background">Apply</button>
            </form>
          )}
          {err && <p className="mt-2 text-xs text-destructive">{err}</p>}
          {!coupon && <ul className="mt-3 space-y-2">{coupons.map((c) => <li key={c.code}><button onClick={() => { setCode(c.code); setErr(applyCoupon(c.code)); }} className="w-full rounded-lg border border-dashed p-2 text-left text-xs hover:border-primary"><b className="text-primary">{c.code}</b> · {c.title}</button></li>)}</ul>}
        </div>
        <div className="rounded-2xl border bg-card p-4"><p className="mb-3 font-bold">Bill details</p><BillCard /></div>
        {bill.savings + bill.couponOff > 0 && <p className="rounded-xl bg-secondary px-4 py-2 text-center text-sm font-bold text-secondary-foreground">You save ₹{bill.savings + bill.couponOff} on this order</p>}
        <Link to="/checkout" onClick={() => window.__lovableEvents?.track?.("project.checkout_started", { cart_total: bill.total, item_count: lines.length })} className="block rounded-xl bg-primary py-3.5 text-center font-extrabold text-primary-foreground shadow-md transition hover:brightness-110">Proceed to checkout · ₹{bill.total}</Link>
      </aside>
    </main>
  );
}
