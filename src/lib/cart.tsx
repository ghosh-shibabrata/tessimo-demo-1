import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { products, billFor, findCoupon, type Product } from "./catalog";

export type Address = { id: string; label: string; line: string };
export type OrderStatus = "confirmed" | "packing" | "dispatched" | "arriving" | "delivered";
export type Order = {
  id: string;
  placedAt: string;
  total: number;
  items: { id: string; qty: number }[];
  address: string;
  payment: string;
  deliveryMode?: string;
  instruction?: string;
  status?: OrderStatus;
  rating?: number;
};

export const addresses: Address[] = [
  { id: "home", label: "Home", line: "B-204, Sector 21, Gurugram" },
  { id: "work", label: "Work", line: "Tower 3, Cyber City, Gurugram" },
  { id: "other", label: "Parents", line: "12 Green Park, New Delhi" },
];

type PlaceOrderOptions = {
  payment: string;
  deliveryMode?: string;
  instruction?: string;
};

type Ctx = {
  qty: Record<string, number>;
  add: (id: string) => void;
  remove: (id: string) => void;
  setQtyMany: (items: { id: string; qty: number }[]) => void;
  clear: () => void;
  lines: { product: Product; qty: number }[];
  count: number;
  bill: ReturnType<typeof billFor>;
  coupon: string | null;
  applyCoupon: (code: string) => string | null;
  removeCoupon: () => void;
  allAddresses: Address[];
  addressId: string;
  address: Address;
  setAddressId: (id: string) => void;
  addAddress: (label: string, line: string) => Address;
  orders: Order[];
  placeOrder: (paymentOrOpts: string | PlaceOrderOptions) => Order;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  rateOrder: (orderId: string, rating: number) => void;
  reorder: (items: { id: string; qty: number }[]) => void;
  itemAddedSignal: number;
};
const CartCtx = createContext<Ctx | null>(null);
const KEY = "tessimo-state-v1";

export function CartProvider({ children }: { children: ReactNode }) {
  const [qty, setQty] = useState<Record<string, number>>({});
  const [coupon, setCoupon] = useState<string | null>(null);
  const [addressId, setAddressId] = useState("home");
  const [customAddresses, setCustomAddresses] = useState<Address[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [itemAddedSignal, setItemAddedSignal] = useState(0);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const s = JSON.parse(raw) as Partial<{
          qty: Record<string, number>;
          coupon: string | null;
          addressId: string;
          customAddresses: Address[];
          orders: Order[];
        }>;
        if (s.qty) setQty(s.qty);
        if (s.coupon !== undefined) setCoupon(s.coupon);
        if (s.addressId) setAddressId(s.addressId);
        if (s.customAddresses) setCustomAddresses(s.customAddresses);
        if (s.orders) setOrders(s.orders);
      }
    } catch {
      /* ignore corrupt storage */
    }
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (loaded) {
      localStorage.setItem(
        KEY,
        JSON.stringify({ qty, coupon, addressId, customAddresses, orders }),
      );
    }
  }, [qty, coupon, addressId, customAddresses, orders, loaded]);

  const value = useMemo<Ctx>(() => {
    const allAddresses = [...addresses, ...customAddresses];
    const lines = products
      .filter((p) => (qty[p.id] ?? 0) > 0)
      .map((product) => ({ product, qty: qty[product.id] ?? 0 }));
    const itemsTotal = lines.reduce((s, l) => s + l.product.price * l.qty, 0);
    const mrpTotal = lines.reduce((s, l) => s + l.product.mrp * l.qty, 0);
    const bill = billFor(itemsTotal, mrpTotal, coupon ? findCoupon(coupon) : undefined);
    const address = allAddresses.find((a) => a.id === addressId) ?? allAddresses[0]!;
    return {
      qty,
      lines,
      bill,
      coupon,
      allAddresses,
      addressId,
      address,
      orders,
      itemAddedSignal,
      count: lines.reduce((s, l) => s + l.qty, 0),
      add: (id) => {
        setQty((q) => ({ ...q, [id]: (q[id] ?? 0) + 1 }));
        setItemAddedSignal((n) => n + 1);
        if ((qty[id] ?? 0) === 0) {
          const p = products.find((x) => x.id === id);
          if (p) toast.success(`${p.name} added to cart`);
          if (p) {
            window.__lovableEvents?.track?.("project.add_to_cart", {
              product_id: id,
              category: p.category,
              price: p.price,
            });
          }
        }
      },
      setQtyMany: (items) => {
        setQty((q) => {
          const n = { ...q };
          for (const i of items) n[i.id] = (n[i.id] ?? 0) + i.qty;
          return n;
        });
        if (items.length > 0) setItemAddedSignal((n) => n + 1);
        for (const i of items) {
          const p = products.find((x) => x.id === i.id);
          if (p && (qty[i.id] ?? 0) === 0) {
            window.__lovableEvents?.track?.("project.add_to_cart", {
              product_id: i.id,
              category: p.category,
              price: p.price,
              source: "ai_assistant",
            });
          }
        }
      },
      remove: (id) => setQty((q) => ({ ...q, [id]: Math.max(0, (q[id] ?? 0) - 1) })),
      clear: () => {
        setQty({});
        setCoupon(null);
      },
      applyCoupon: (code) => {
        const c = findCoupon(code);
        if (!c) return "This coupon code is not valid";
        if (itemsTotal < c.minOrder) {
          return `Add items worth ₹${c.minOrder - itemsTotal} more to use ${c.code}`;
        }
        setCoupon(c.code);
        toast.success(`${c.code} applied`);
        return null;
      },
      removeCoupon: () => setCoupon(null),
      setAddressId,
      addAddress: (label, line) => {
        const created: Address = {
          id: `addr-${Date.now()}`,
          label: label.trim() || "Saved",
          line: line.trim(),
        };
        setCustomAddresses((prev) => [...prev, created]);
        setAddressId(created.id);
        toast.success(`Delivering to ${created.label}`);
        return created;
      },
      placeOrder: (paymentOrOpts) => {
        const opts =
          typeof paymentOrOpts === "string"
            ? { payment: paymentOrOpts }
            : paymentOrOpts;
        const order: Order = {
          id: `TQ${Date.now().toString().slice(-8)}`,
          placedAt: new Date().toISOString(),
          total: bill.total,
          items: lines.map((l) => ({ id: l.product.id, qty: l.qty })),
          address: `${address.label} · ${address.line}`,
          payment: opts.payment,
          deliveryMode: opts.deliveryMode ?? "Express Drone Pod (10 min)",
          instruction: opts.instruction ?? "Standard doorstep handoff",
          status: "confirmed",
        };
        setOrders((o) => [order, ...o]);
        window.__lovableEvents?.track?.("project.order_completed", {
          order_total: order.total,
          item_count: order.items.length,
          payment_method: opts.payment,
          coupon_applied: Boolean(bill.couponApplied),
        });
        setQty({});
        setCoupon(null);
        return order;
      },
      updateOrderStatus: (orderId, status) => {
        setOrders((prev) =>
          prev.map((o) => (o.id === orderId ? { ...o, status } : o)),
        );
      },
      rateOrder: (orderId, rating) => {
        setOrders((prev) =>
          prev.map((o) => (o.id === orderId ? { ...o, rating } : o)),
        );
        toast.success("Thanks for rating your delivery!");
      },
      reorder: (items) => {
        setQty((q) => {
          const next = { ...q };
          for (const item of items) {
            next[item.id] = (next[item.id] ?? 0) + item.qty;
          }
          return next;
        });
        setItemAddedSignal((n) => n + 1);
        toast.success("Items added back to your cart");
      },
    };
  }, [qty, coupon, addressId, customAddresses, orders, itemAddedSignal]);
  return <CartCtx.Provider value={value}>{children}</CartCtx.Provider>;
}
export function useCart() {
  const c = useContext(CartCtx);
  if (!c) throw new Error("useCart outside CartProvider");
  return c;
}
export function useOptionalCart() {
  return useContext(CartCtx);
}
