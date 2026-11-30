import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { Sparkles, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { getSuggestedCart } from "@/lib/ai-cart.functions";
import { products } from "@/lib/catalog";
import { useCart } from "@/lib/cart";
import { ProductImage } from "@/components/shop";

export const Route = createFileRoute("/assistant")({
  head: () => {
    const T = "AI cart assistant — Tessimo";
    const D = "Describe a meal or need and get a ready-made grocery cart.";
    return { meta: [{ title: T }, { name: "description", content: D }, { property: "og:title", content: T }, { property: "og:description", content: D }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] };
  },
  component: Page,
});

const ideas = ["Breakfast for 4 people", "Movie night snacks for 3", "Quick dinner under ₹300", "Weekly essentials for a couple"];

function Page() {
  const [text, setText] = useState("");
  const [picked, setPicked] = useState<Record<string, boolean>>({});
  const fn = useServerFn(getSuggestedCart);
  const { setQtyMany } = useCart();
  const m = useMutation({
    mutationFn: (request: string) => fn({ data: { request } }),
    onSuccess: (r) => {
      setPicked(Object.fromEntries(r.items.map((i) => [i.id, true])));
      if (!r.error) window.__lovableEvents?.track?.("project.ai_cart_suggested", { item_count: r.items.length });
    },
  });
  const r = m.data;
  const rows = (r?.items ?? []).flatMap((i) => { const p = products.find((x) => x.id === i.id); return p ? [{ ...i, p }] : []; });
  const chosen = rows.filter((x) => picked[x.id]);
  const total = chosen.reduce((s, x) => s + x.p.price * x.qty, 0);
  const submit = (v: string) => { if (v.trim().length >= 3) m.mutate(v.trim()); };

  return (
    <main className="mx-auto max-w-3xl px-4 py-6 pb-28">
      <div className="rounded-3xl bg-hero p-6 text-primary-foreground md:p-8">
        <p className="inline-flex items-center gap-1 rounded-full bg-accent px-3 py-1 text-xs font-bold text-accent-foreground"><Sparkles className="size-3" />AI cart assistant</p>
        <h1 className="mt-3 text-2xl font-extrabold md:text-3xl">Tell us what you're cooking. We'll fill the cart.</h1>
        <form onSubmit={(e) => { e.preventDefault(); submit(text); }} className="mt-5 flex flex-col gap-2 sm:flex-row">
          <input aria-label="Describe your meal or need" value={text} onChange={(e) => setText(e.target.value)} maxLength={300} placeholder="e.g. Pasta dinner for 2 with a dessert" className="min-w-0 flex-1 rounded-xl bg-background px-4 py-3 text-sm text-foreground outline-hidden" />
          <button disabled={m.isPending || text.trim().length < 3} className="flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 font-bold text-primary-foreground disabled:opacity-60">
            {m.isPending ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />}{m.isPending ? "Building cart…" : "Suggest cart"}
          </button>
        </form>
        <div className="mt-3 flex flex-wrap gap-2">{ideas.map((i) => <button key={i} onClick={() => { setText(i); submit(i); }} disabled={m.isPending} className="rounded-full px-3 py-1 text-xs ring-1 ring-primary-foreground/30 hover:bg-primary-foreground/10">{i}</button>)}</div>
      </div>

      {m.isPending && <div className="mt-6 space-y-2">{[0, 1, 2].map((i) => <div key={i} className="h-20 animate-pulse rounded-2xl bg-muted" />)}</div>}
      {m.isError && <p className="mt-6 rounded-xl bg-destructive/10 p-4 text-sm text-destructive">Something went wrong. Please try again.</p>}
      {r?.error && <p className="mt-6 rounded-xl bg-destructive/10 p-4 text-sm text-destructive">{r.error}</p>}
      {r && !r.error && !m.isPending && (
        <section className="mt-6">
          <h2 className="text-xl font-extrabold">{r.title}</h2>
          <p className="text-sm text-muted-foreground">{r.note}</p>
          {rows.length === 0 ? <p className="mt-4 rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">No matching products. Try describing a meal or grocery need.</p> : (
            <>
              <ul className="mt-4 divide-y rounded-2xl border bg-card px-4">
                {rows.map((x) => (
                  <li key={x.id} className="grid grid-cols-[auto_auto_minmax(0,1fr)_auto] items-center gap-3 py-3">
                    <input type="checkbox" aria-label={`Include ${x.p.name}`} checked={!!picked[x.id]} onChange={(e) => setPicked((s) => ({ ...s, [x.id]: e.target.checked }))} className="size-4 accent-primary" />
                    <Link to="/product/$id" params={{ id: x.id }}><ProductImage p={x.p} className="size-14" /></Link>
                    <div className="min-w-0"><p className="truncate font-semibold">{x.p.name} <span className="text-xs font-normal text-muted-foreground">× {x.qty}</span></p><p className="truncate text-xs text-muted-foreground">{x.reason}</p></div>
                    <p className="font-bold">₹{x.p.price * x.qty}</p>
                  </li>
                ))}
              </ul>
              <div className="sticky bottom-20 mt-4 flex items-center justify-between gap-3 rounded-2xl border bg-background p-4 shadow-lg md:bottom-4">
                <p className="text-sm"><b>{chosen.length}</b> items · <b>₹{total}</b></p>
                <button disabled={!chosen.length} onClick={() => { setQtyMany(chosen.map((x) => ({ id: x.id, qty: x.qty }))); toast.success(`${chosen.length} items added to cart`); }} className="rounded-xl bg-primary px-5 py-2.5 font-bold text-primary-foreground disabled:opacity-50">Add all to cart</button>
              </div>
              <Link to="/cart" className="mt-3 block text-center text-sm font-bold text-primary">Go to cart →</Link>
            </>
          )}
        </section>
      )}
    </main>
  );
}
