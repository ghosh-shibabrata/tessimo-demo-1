import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { MapPin, Package, Plus, RotateCw, Sparkles, ChevronRight } from "lucide-react";
import { Tilt3D } from "@/components/Tilt3D";
import { useCart } from "@/lib/cart";

export const Route = createFileRoute("/profile")({
  head: () => {
    const T = "My account — Tessimo";
    const D = "Your Tessimo orders and addresses.";
    return {
      meta: [
        { title: T },
        { name: "description", content: D },
        { property: "og:title", content: T },
        { property: "og:description", content: D },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: Page,
});

function Page() {
  const { orders, allAddresses, addressId, setAddressId, addAddress, reorder } = useCart();
  const navigate = useNavigate();
  const [showAdd, setShowAdd] = useState(false);
  const [label, setLabel] = useState("");
  const [line, setLine] = useState("");

  const totalSpent = orders.reduce((s, o) => s + o.total, 0);

  return (
    <main className="mx-auto max-w-3xl space-y-6 px-4 py-6 pb-24">
      <Tilt3D maxTilt={6} className="rounded-3xl">
        <div className="surface-3d preserve-3d flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-white/15 bg-linear-to-br from-[#071f17] via-[#0c2d21] to-[#081b2e] p-6 text-white">
          <div className="flex items-center gap-4">
            <div className="grid size-14 place-items-center rounded-2xl bg-primary text-xl font-extrabold text-primary-foreground shadow-lg [transform:translateZ(20px)]">
              RS
            </div>
            <div className="[transform:translateZ(14px)]">
              <p className="inline-flex items-center gap-1 rounded-full bg-emerald-400/20 px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-emerald-300 uppercase">
                <Sparkles className="size-3" /> Tessimo Express Member
              </p>
              <p className="mt-1 text-lg font-extrabold">Rahul Sharma</p>
              <p className="text-xs text-emerald-100/75">+91 98765 43210 · Demo account</p>
            </div>
          </div>
          <div className="flex gap-5 text-right [transform:translateZ(16px)]">
            <div>
              <p className="text-xl font-extrabold">{orders.length}</p>
              <p className="text-[11px] text-emerald-100/70">Orders</p>
            </div>
            <div>
              <p className="text-xl font-extrabold">₹{totalSpent}</p>
              <p className="text-[11px] text-emerald-100/70">Total</p>
            </div>
          </div>
        </div>
      </Tilt3D>

      <section>
        <h2 className="mb-3 flex items-center gap-2 font-bold">
          <Package className="size-5 text-primary" />
          My orders
        </h2>
        {orders.length ? (
          <ul className="space-y-2.5">
            {orders.map((o) => (
              <li
                key={o.id}
                className="surface-3d flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-card p-4"
              >
                <Link to="/order/$id" params={{ id: o.id }} className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="font-bold">#{o.id}</p>
                    <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-bold capitalize text-primary">
                      {o.status ?? "confirmed"}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {new Date(o.placedAt).toLocaleString()} · {o.items.length} items · ₹{o.total}
                  </p>
                </Link>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      reorder(o.items);
                      navigate({ to: "/cart" });
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-bold hover:border-primary"
                  >
                    <RotateCw className="size-3.5 text-primary" /> Reorder
                  </button>
                  <Link
                    to="/order/$id"
                    params={{ id: o.id }}
                    className="inline-flex items-center gap-0.5 rounded-lg bg-primary/10 px-2.5 py-1.5 text-xs font-bold text-primary"
                  >
                    Track <ChevronRight className="size-3.5" />
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-2xl border border-dashed p-6 text-center text-sm text-muted-foreground">
            No orders yet.{" "}
            <Link to="/" className="font-semibold text-primary">
              Start shopping
            </Link>
          </p>
        )}
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="flex items-center gap-2 font-bold">
            <MapPin className="size-5 text-primary" />
            Saved addresses
          </h2>
          <button
            type="button"
            onClick={() => setShowAdd((v) => !v)}
            className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline"
          >
            <Plus className="size-3.5" /> Add address
          </button>
        </div>

        {showAdd && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!line.trim()) return;
              addAddress(label || "Custom", line);
              setLabel("");
              setLine("");
              setShowAdd(false);
            }}
            className="mb-3 space-y-2 rounded-2xl border border-dashed bg-muted/40 p-4"
          >
            <div className="grid gap-2 sm:grid-cols-[140px_1fr]">
              <input
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="Label (e.g. Home)"
                className="rounded-lg border bg-background px-3 py-2 text-xs outline-hidden focus:border-primary"
              />
              <input
                value={line}
                onChange={(e) => setLine(e.target.value)}
                placeholder="Full street address"
                required
                className="rounded-lg border bg-background px-3 py-2 text-xs outline-hidden focus:border-primary"
              />
            </div>
            <button className="rounded-lg bg-primary px-4 py-2 text-xs font-bold text-primary-foreground">
              Save address
            </button>
          </form>
        )}

        <ul className="space-y-2">
          {allAddresses.map((a) => (
            <li
              key={a.id}
              className="surface-3d flex items-center justify-between rounded-2xl border bg-card p-4"
            >
              <div>
                <p className="font-semibold">{a.label}</p>
                <p className="text-xs text-muted-foreground">{a.line}</p>
              </div>
              {a.id === addressId ? (
                <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-bold text-primary">
                  Selected
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => setAddressId(a.id)}
                  className="text-xs font-bold text-primary hover:underline"
                >
                  Deliver here
                </button>
              )}
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
