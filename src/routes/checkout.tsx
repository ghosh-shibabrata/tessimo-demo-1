import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import {
  MapPin,
  CreditCard,
  Smartphone,
  Banknote,
  Plus,
  Zap,
  ShieldCheck,
  Loader2,
  Check,
} from "lucide-react";
import { useCart } from "@/lib/cart";
import { EmptyState } from "@/components/shop";
import { Tilt3D } from "@/components/Tilt3D";
import { BillCard } from "./cart";

export const Route = createFileRoute("/checkout")({
  head: () => {
    const T = "Checkout — Tessimo";
    const D = "Choose address and payment for your Tessimo order.";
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

const pays = [
  { id: "UPI", icon: Smartphone, sub: "Google Pay, PhonePe, Paytm (Demo)" },
  { id: "Card", icon: CreditCard, sub: "Demo Visa •••• 4242" },
  { id: "Cash on delivery", icon: Banknote, sub: "Pay cash or UPI QR on arrival" },
] as const;

const deliveryModes = [
  { id: "Express Drone Pod (10 min)", title: "Express Drone Pod", eta: "10 min", sub: "Direct autonomous pod dispatch" },
  { id: "Eco Electric Rider (15 min)", title: "Eco Electric Rider", eta: "15 min", sub: "Zero-emission insulated bag" },
];

const instructions = ["Leave at door", "Don't ring bell", "Call on arrival", "Hand to security"];
const upiApps = ["Google Pay", "PhonePe", "Paytm"];

function Page() {
  const { lines, bill, allAddresses, addressId, setAddressId, addAddress, placeOrder } = useCart();
  const [pay, setPay] = useState<string>("UPI");
  const [upiApp, setUpiApp] = useState("Google Pay");
  const [upiId, setUpiId] = useState("rahul.demo@okaxis");
  const [deliveryMode, setDeliveryMode] = useState(deliveryModes[0]!.id);
  const [instruction, setInstruction] = useState("Leave at door");
  const [addingAddr, setAddingAddr] = useState(false);
  const [newLabel, setNewLabel] = useState("");
  const [newLine, setNewLine] = useState("");
  const [stage, setStage] = useState<string | null>(null);
  const navigate = useNavigate();

  if (!lines.length && !stage) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-10 pb-24">
        <EmptyState
          title="Nothing to check out"
          text="Your cart is empty."
          action={
            <Link to="/" className="btn-3d inline-block rounded-xl bg-primary px-5 py-2.5 font-bold text-primary-foreground">
              Start shopping
            </Link>
          }
        />
      </main>
    );
  }

  const card = (on: boolean) =>
    `flex w-full items-center gap-3 rounded-xl border p-3.5 text-left transition ${
      on ? "border-primary bg-primary/5 ring-1 ring-primary" : "hover:border-primary/50"
    }`;

  const handlePlaceOrder = () => {
    setStage("Confirming dark-store inventory…");
    window.setTimeout(() => setStage(`Authorizing ${pay} (Demo)…`), 450);
    window.setTimeout(() => setStage("Assigning Tessimo Drone Pod…"), 950);
    window.setTimeout(() => {
      const paymentSummary = pay === "UPI" ? `UPI · ${upiApp}` : pay;
      const o = placeOrder({ payment: paymentSummary, deliveryMode, instruction });
      navigate({ to: "/order/$id", params: { id: o.id } });
    }, 1450);
  };

  return (
    <main className="mx-auto grid max-w-5xl gap-6 px-4 py-6 pb-28 md:grid-cols-[1fr_360px]">
      {stage && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/55 px-4 backdrop-blur-sm">
          <div className="surface-3d w-full max-w-sm rounded-3xl border border-white/15 bg-[#081c15] p-6 text-center text-white shadow-2xl">
            <Loader2 className="mx-auto size-10 animate-spin text-emerald-400" />
            <h2 className="mt-4 text-lg font-extrabold">Completing Demo Order</h2>
            <p className="mt-1 text-sm text-emerald-200/85">{stage}</p>
            <p className="mt-3 text-[11px] text-white/55">Simulated checkout — no real payment charged</p>
          </div>
        </div>
      )}

      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-extrabold tracking-tight">Checkout</h1>
          <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">Interactive Demo Flow</span>
        </div>

        <section className="surface-3d rounded-2xl border bg-card p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-bold">1. Delivery address</h2>
            <button
              type="button"
              onClick={() => setAddingAddr((v) => !v)}
              className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline"
            >
              <Plus className="size-3.5" /> Add new address
            </button>
          </div>
          {addingAddr && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newLine.trim()) return;
                addAddress(newLabel || "Custom", newLine);
                setNewLabel("");
                setNewLine("");
                setAddingAddr(false);
              }}
              className="mb-3 space-y-2 rounded-xl border border-dashed bg-muted/40 p-3"
            >
              <div className="grid gap-2 sm:grid-cols-[130px_1fr]">
                <input
                  value={newLabel}
                  onChange={(e) => setNewLabel(e.target.value)}
                  placeholder="Label (e.g. Studio)"
                  className="rounded-lg border bg-background px-3 py-2 text-xs outline-hidden focus:border-primary"
                />
                <input
                  value={newLine}
                  onChange={(e) => setNewLine(e.target.value)}
                  placeholder="Flat, street & locality"
                  required
                  className="rounded-lg border bg-background px-3 py-2 text-xs outline-hidden focus:border-primary"
                />
              </div>
              <button className="rounded-lg bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground">
                Save & select
              </button>
            </form>
          )}
          <div className="space-y-2">
            {allAddresses.map((a) => (
              <button key={a.id} type="button" onClick={() => setAddressId(a.id)} className={card(a.id === addressId)}>
                <MapPin className="size-5 shrink-0 text-primary" />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{a.label}</p>
                  <p className="truncate text-xs text-muted-foreground">{a.line}</p>
                </div>
                {a.id === addressId && <Check className="size-4 text-primary" />}
              </button>
            ))}
          </div>
        </section>

        <section className="surface-3d rounded-2xl border bg-card p-4">
          <h2 className="mb-3 font-bold">2. Dispatch mode & instructions</h2>
          <div className="grid gap-2 sm:grid-cols-2">
            {deliveryModes.map((m) => (
              <button key={m.id} type="button" onClick={() => setDeliveryMode(m.id)} className={card(deliveryMode === m.id)}>
                <Zap className="size-5 shrink-0 text-primary" />
                <div className="min-w-0">
                  <p className="font-semibold">{m.title} <span className="text-xs text-primary">· {m.eta}</span></p>
                  <p className="text-xs text-muted-foreground">{m.sub}</p>
                </div>
              </button>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {instructions.map((ins) => (
              <button
                key={ins}
                type="button"
                onClick={() => setInstruction(ins)}
                className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                  instruction === ins ? "border-primary bg-primary text-primary-foreground" : "hover:border-primary/50"
                }`}
              >
                {ins}
              </button>
            ))}
          </div>
        </section>

        <section className="surface-3d rounded-2xl border bg-card p-4">
          <h2 className="mb-3 font-bold">3. Payment method (Demo)</h2>
          <div className="space-y-2">
            {pays.map(({ id, icon: I, sub }) => (
              <div key={id} className="space-y-2">
                <button type="button" onClick={() => setPay(id)} className={card(pay === id)}>
                  <I className="size-5 shrink-0 text-primary" />
                  <div className="flex-1">
                    <p className="font-semibold">{id}</p>
                    <p className="text-xs text-muted-foreground">{sub}</p>
                  </div>
                  {pay === id && <Check className="size-4 text-primary" />}
                </button>
                {pay === "UPI" && id === "UPI" && (
                  <div className="ml-2 space-y-2 rounded-xl border bg-muted/30 p-3">
                    <div className="flex flex-wrap gap-1.5">
                      {upiApps.map((app) => (
                        <button
                          key={app}
                          type="button"
                          onClick={() => setUpiApp(app)}
                          className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                            upiApp === app ? "border-primary bg-primary/10 text-primary" : "bg-background"
                          }`}
                        >
                          {app}
                        </button>
                      ))}
                    </div>
                    <input
                      aria-label="Demo UPI ID"
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      className="w-full rounded-lg border bg-background px-3 py-1.5 text-xs outline-hidden focus:border-primary"
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      </div>

      <aside className="h-fit space-y-4 md:sticky md:top-24">
        <Tilt3D maxTilt={4} className="rounded-2xl">
          <div className="surface-3d rounded-2xl border bg-card p-4">
            <p className="mb-3 font-bold">Order summary · {lines.length} items</p>
            <BillCard />
          </div>
        </Tilt3D>
        <button
          disabled={Boolean(stage)}
          onClick={handlePlaceOrder}
          className="btn-3d w-full rounded-xl bg-primary py-3.5 font-extrabold text-primary-foreground transition hover:brightness-110 disabled:opacity-60"
        >
          {stage ? "Processing…" : `Pay ₹${bill.total} · Place demo order`}
        </button>
        <p className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
          <ShieldCheck className="size-3.5 text-primary" /> End-to-end demo · No real charge
        </p>
      </aside>
    </main>
  );
}
