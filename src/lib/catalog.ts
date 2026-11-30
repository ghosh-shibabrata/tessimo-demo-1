export type Product = { id: string; name: string; unit: string; price: number; mrp: number; emoji: string; category: string; brand: string; popularity: number; description: string };
export const categories = [
  { id: "fruits", name: "Fruits & Vegetables", emoji: "🥦" },
  { id: "dairy", name: "Dairy & Bread", emoji: "🥛" },
  { id: "snacks", name: "Snacks & Munchies", emoji: "🍿" },
  { id: "drinks", name: "Cold Drinks & Juices", emoji: "🥤" },
  { id: "instant", name: "Instant Food", emoji: "🍜" },
  { id: "care", name: "Personal Care", emoji: "🧴" },
  { id: "home", name: "Home Cleaning", emoji: "🧽" },
  { id: "baby", name: "Baby Care", emoji: "🍼" },
];
const extras: Record<string, [string, number, string]> = {
  p1: ["Tessimo Fresh", 98, "Naturally ripened Robusta bananas, rich in potassium and perfect for breakfast or smoothies."],
  p2: ["Tessimo Fresh", 90, "Crisp, juicy Shimla apples hand-picked for sweetness and crunch."],
  p3: ["Tessimo Fresh", 95, "Firm, ripe hybrid tomatoes for curries, salads and chutneys."],
  p4: ["Tessimo Fresh", 97, "Everyday red onions with a sharp, sweet flavour. Kitchen essential."],
  p5: ["Tessimo Fresh", 60, "Fresh green broccoli, rich in fibre and vitamins. Great for stir-fries."],
  p6: ["Amrit Dairy", 99, "Pasteurised toned milk with 3% fat. Delivered chilled."],
  p7: ["Bake House", 80, "Soft whole wheat bread made with 100% atta. No maida."],
  p8: ["Country Farms", 88, "Farm-fresh brown eggs, rich in protein, sourced daily."],
  p9: ["Amrit Dairy", 70, "Processed cheese slices that melt perfectly on sandwiches and burgers."],
  p10: ["Amrit Dairy", 85, "Creamy salted table butter made from fresh cream."],
  p11: ["Crunchy Co.", 92, "Classic salted potato chips, thin-cut and perfectly crisp."],
  p12: ["Crunchy Co.", 65, "Ready-to-eat butter popcorn for movie nights."],
  p13: ["Bake House", 78, "Crunchy cookies loaded with real chocolate chips."],
  p14: ["Cocoa Craft", 72, "70% cacao dark chocolate with a rich, smooth finish."],
  p15: ["Fizz", 89, "Chilled cola with a refreshing fizz. Best served cold."],
  p16: ["Riverdale", 68, "100% pure squeezed orange juice with no added sugar."],
  p17: ["Brew Lab", 74, "Ready-to-drink cold coffee made with real coffee and milk."],
  p18: ["Quick Bowl", 94, "Instant masala noodles ready in 2 minutes."],
  p19: ["Pizza Point", 66, "Frozen margherita pizza. Bake for 12 minutes and enjoy."],
  p20: ["PureCare", 76, "Gentle germ-protection hand wash with aloe vera."],
  p21: ["PureCare", 82, "Fluoride toothpaste for strong teeth and fresh breath."],
  p22: ["CleanPro", 63, "Dual-sided scrub sponges for tough stains and gentle surfaces."],
  p23: ["CleanPro", 71, "Disinfectant floor cleaner that kills 99.9% germs."],
  p24: ["Little Ones", 69, "Fragrance-free, extra-soft baby wipes with 99% water."],
};
const p = (id: string, name: string, unit: string, price: number, mrp: number, emoji: string, category: string): Product => {
  const [brand, popularity, description] = extras[id] ?? ["Tessimo", 50, ""];
  return { id, name, unit, price, mrp, emoji, category, brand, popularity, description };
};
export const products: Product[] = [
  p("p1", "Fresh Bananas", "6 pcs", 45, 60, "🍌", "fruits"),
  p("p2", "Red Apples", "1 kg", 160, 199, "🍎", "fruits"),
  p("p3", "Tomatoes", "500 g", 28, 35, "🍅", "fruits"),
  p("p4", "Onions", "1 kg", 39, 50, "🧅", "fruits"),
  p("p5", "Broccoli", "1 pc", 65, 80, "🥦", "fruits"),
  p("p6", "Toned Milk", "500 ml", 27, 28, "🥛", "dairy"),
  p("p7", "Brown Bread", "400 g", 45, 50, "🍞", "dairy"),
  p("p8", "Farm Eggs", "6 pcs", 54, 66, "🥚", "dairy"),
  p("p9", "Cheese Slices", "200 g", 125, 140, "🧀", "dairy"),
  p("p10", "Butter", "100 g", 56, 58, "🧈", "dairy"),
  p("p11", "Salted Chips", "52 g", 20, 20, "🥔", "snacks"),
  p("p12", "Butter Popcorn", "90 g", 45, 55, "🍿", "snacks"),
  p("p13", "Choco Cookies", "150 g", 40, 50, "🍪", "snacks"),
  p("p14", "Dark Chocolate", "80 g", 99, 120, "🍫", "snacks"),
  p("p15", "Cola", "750 ml", 40, 45, "🥤", "drinks"),
  p("p16", "Orange Juice", "1 L", 110, 130, "🧃", "drinks"),
  p("p17", "Cold Coffee", "200 ml", 60, 70, "☕", "drinks"),
  p("p18", "Instant Noodles", "4 pack", 56, 64, "🍜", "instant"),
  p("p19", "Frozen Pizza", "300 g", 199, 249, "🍕", "instant"),
  p("p20", "Hand Wash", "200 ml", 89, 99, "🧴", "care"),
  p("p21", "Toothpaste", "150 g", 95, 110, "🪥", "care"),
  p("p22", "Dish Sponge", "3 pcs", 49, 60, "🧽", "home"),
  p("p23", "Floor Cleaner", "1 L", 179, 210, "🧹", "home"),
  p("p24", "Baby Wipes", "72 pcs", 149, 199, "🍼", "baby"),
];
export const DELIVERY_FEE = 25;
export const FREE_DELIVERY_ABOVE = 199;
export const HANDLING_FEE = 4;

export type Coupon = { code: string; title: string; minOrder: number; kind: "flat" | "percent" | "freedelivery"; value: number; maxOff?: number };
export const coupons: Coupon[] = [
  { code: "TESSIMO50", title: "₹50 off on orders above ₹299", minOrder: 299, kind: "flat", value: 50 },
  { code: "FIRST20", title: "20% off up to ₹100 on orders above ₹149", minOrder: 149, kind: "percent", value: 20, maxOff: 100 },
  { code: "FREEDEL", title: "Free delivery on any order", minOrder: 0, kind: "freedelivery", value: 0 },
];
export function findCoupon(code: string) {
  return coupons.find((c) => c.code === code.trim().toUpperCase());
}
export const discountPct = (p: Product) => Math.round(((p.mrp - p.price) / p.mrp) * 100);

export function billFor(itemsTotal: number, mrpTotal = itemsTotal, coupon?: Coupon) {
  const valid = coupon && itemsTotal > 0 && itemsTotal >= coupon.minOrder ? coupon : undefined;
  let delivery = itemsTotal >= FREE_DELIVERY_ABOVE || itemsTotal === 0 ? 0 : DELIVERY_FEE;
  let couponOff = 0;
  if (valid?.kind === "flat") couponOff = valid.value;
  if (valid?.kind === "percent") couponOff = Math.min(Math.round((itemsTotal * valid.value) / 100), valid.maxOff ?? Infinity);
  if (valid?.kind === "freedelivery") delivery = 0;
  const handling = itemsTotal === 0 ? 0 : HANDLING_FEE;
  return {
    mrpTotal, itemsTotal, savings: mrpTotal - itemsTotal, couponOff, couponApplied: valid?.code, delivery, handling,
    total: Math.max(0, itemsTotal - couponOff) + delivery + handling,
  };
}
