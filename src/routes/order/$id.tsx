import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Bike,
  PackageCheck,
  Sparkles,
  Star,
  RotateCw,
  FastForward,
  MapPin,
} from "lucide-react";
import { PremiumDeliveryDrone3D } from "@/components/PremiumDeliveryDrone3D";
import { Tilt3D } from "@/components/Tilt3D";
import { useCart, type OrderStatus } from "@/lib/cart";
import { products } from "@/lib/catalog";

export const Route = createFileRoute("/order/$id")({
  head: () => {
    const T = "Order confirmed — Tessimo";
    const D = "Your Tessimo order is on the way.";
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

const STAGES: { id: OrderStatus; label: string; sub: string; eta: number; pct: number }[] = [
  { id: "confirmed", label: "Order Confirmed", sub: "Sent to Tessimo Dark Store", eta: 10, pct: 20 },
  { id: "packing", label: "Packing Fresh", sub: "Cold-chain & produce sealed", eta: 8, pct: 45 },
  { id: "dispatched", label: "Drone Dispatched", sub: "Cargo pod locked & airborne", eta: 5, pct: 70 },
  { id: "arriving", label: "Arriving Now", sub: "Approaching your doorstep", eta: 1, pct: 92 },
  { id: "delivered", label: "Delivered", sub: "Enjoy your Tessimo order!", eta: 0, pct: 100 },
];

function Page() {
  const { id } = Route.useParams();
  const { orders, updateOrderStatus, rateOrder, reorder } = useCart();
  const navigate = useNavigate();
  const o = orders.find((x) => x.id === id);

  const currentStage: OrderStatus = o?.status ?? "confirmed";
  const stageIdx = Math.max(
    0,
    STAGES.findIndex((s) => s.id === currentStage),
  );
  const stageMeta = STAGES[stageIdx] ?? STAGES[0]!;
  const [dronePing, setDronePing] = useState(1);

  // Auto-advance live demo delivery stages
  useEffect(() => {
    if (!o || currentStage === "delivered") return;
    const nextStage = STAGES[stageIdx + 1];
    if (!nextStage) return;
    const timer = window.setTimeout(() => {
      updateOrderStatus(o.id, nextStage.id);
      setDronePing((n) => n + 1);
    }, 3800);
    return () => window.clearTimeout(timer);
  }, [o, currentStage, stageIdx, updateOrderStatus]);

  if (!o) {
    return (
      <main className="p-10 text-center">
        Loading order…{" "}
        <Link to="/profile" className="font-semibold text-primary">
          My orders
        </Link>
      </main>
    );
  }

  const advanceDemoStage = () => {
    const next = STAGES[stageIdx + 1];
    if (next) {
      updateOrderStatus(o.id, next.id);
      setDronePing((n) => n + 1);
    }
  };

  return (
    <main className="mx-auto max-w-2xl px-4 py-8 pb-24">
      <div className="text-center">
        <CheckCircle2 className="mx-auto size-16 animate-in zoom-in text-primary duration-500" />
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight">
          {currentStage === "delivered" ? "Order delivered!" : "Order on the way!"}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Order #{o.id} · ₹{o.total} via {o.payment}
        </p>
      </div>

      {/* Live 3D Drone Pod Stage */}
      <Tilt3D maxTilt={5} className="mt-6 rounded-3xl">
        <div className="surface-3d overflow-hidden rounded-3xl border border-white/15 bg-linear-to-br from-[#071f17] via-[#0c2d21] to-[#081b2e] p-5 text-white">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-[11px] font-bold tracking-wider text-emerald-300 uppercase">
                Live Dispatch Telemetry
              </p>
              <p className="text-xl font-extrabold">
                {stageMeta.eta > 0 ? `Arriving in ${stageMeta.eta} min` : "Delivered to doorstep"}
              </p>
            </div>
            {currentStage !== "delivered" && (
              <button
                type="button"
                onClick={advanceDemoStage}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3 py-1.5 text-xs font-bold text-white backdrop-blur transition hover:bg-white/20"
              >
                <FastForward className="size-3.5 text-emerald-300" /> Advance stage (Demo)
              </button>
            )}
          </div>

          <PremiumDeliveryDrone3D
            onItemAdded={dronePing}
            className="mt-3 h-[190px] w-full rounded-2xl border border-white/15 bg-black/25"
          />

          {/* Progress bar */}
          <div className="mt-4">
            <div className="h-2 overflow-hidden rounded-full bg-white/15">
              <div
                className="h-full rounded-full bg-emerald-400 transition-all duration-700"
                style={{ width: `${stageMeta.pct}%` }}
              />
            </div>
            <div className="mt-3 grid grid-cols-5 gap-1 text-center text-[10px] font-semibold">
              {STAGES.map((st, idx) => (
                <div
                  key={st.id}
                  className={idx <= stageIdx ? "text-emerald-300" : "text-white/40"}
                >
                  <p className="truncate">{st.label}</p>
                </div>
              ))}
            </div>
            <p className="mt-2 flex items-center justify-center gap-1.5 text-xs text-emerald-100/80">
              <Bike className="size-4 text-emerald-300" />
              {stageMeta.sub}
            </p>
          </div>
        </div>
      </Tilt3D>

      {/* Address & Instructions */}
      <div className="surface-3d mt-4 flex items-start gap-3 rounded-2xl border bg-card p-4 text-sm">
        <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
        <div>
          <p className="font-bold">Delivering to {o.address}</p>
          <p className="text-xs text-muted-foreground">
            {o.deliveryMode ?? "Express Drone Pod"} · {o.instruction ?? "Standard handoff"}
          </p>
        </div>
      </div>

      {/* Rating once delivered */}
      {currentStage === "delivered" && (
        <div className="surface-3d mt-4 rounded-2xl border bg-card p-4 text-center">
          <p className="flex items-center justify-center gap-1.5 font-bold">
            <Sparkles className="size-4 text-primary" /> Rate your delivery experience
          </p>
          <div className="mt-2 flex justify-center gap-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                aria-label={`Rate ${star} stars`}
                onClick={() => rateOrder(o.id, star)}
                className="p-1 transition hover:scale-110"
              >
                <Star
                  className={`size-7 ${
                    (o.rating ?? 0) >= star
                      ? "fill-amber-400 text-amber-400"
                      : "text-muted-foreground/40"
                  }`}
                />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Order items */}
      <ul className="surface-3d mt-4 divide-y rounded-2xl border bg-card text-left text-sm">
        <li className="flex items-center gap-2 px-4 py-2.5 font-bold">
          <PackageCheck className="size-4 text-primary" /> Items in this order
        </li>
        {o.items.map((i) => {
          const p = products.find((x) => x.id === i.id);
          return (
            <li key={i.id} className="flex justify-between px-4 py-2.5">
              <span>
                {p?.name} × {i.qty}
              </span>
              <span className="font-semibold">₹{(p?.price ?? 0) * i.qty}</span>
            </li>
          );
        })}
      </ul>

      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link to="/" className="btn-3d rounded-xl bg-primary px-6 py-3 text-sm font-bold text-primary-foreground">
          Continue shopping
        </Link>
        <button
          type="button"
          onClick={() => {
            reorder(o.items);
            navigate({ to: "/cart" });
          }}
          className="inline-flex items-center gap-1.5 rounded-xl border bg-card px-5 py-3 text-sm font-bold transition hover:border-primary"
        >
          <RotateCw className="size-4 text-primary" /> Reorder items
        </button>
        <Link to="/profile" className="rounded-xl border px-6 py-3 text-sm font-bold">
          My orders
        </Link>
      </div>
    </main>
  );
}
