import { GatewayError, streamResponse } from "@lovable.dev/ai-gateway";
import { products } from "./catalog";

export type SuggestedCart = {
  title: string;
  note: string;
  items: { id: string; qty: number; reason: string }[];
  error?: string;
};

const schema = {
  type: "object",
  additionalProperties: false,
  required: ["title", "note", "items"],
  properties: {
    title: { type: "string" },
    note: { type: "string" },
    items: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["id", "qty", "reason"],
        properties: { id: { type: "string" }, qty: { type: "integer" }, reason: { type: "string" } },
      },
    },
  },
} as const;

function buildDemoSuggestedCart(rawRequest: string): SuggestedCart {
  const q = rawRequest.toLowerCase();
  const budgetMatch = q.match(/under\s*₹?\s*(\d+)/);
  const maxBudget = budgetMatch ? Number(budgetMatch[1]) : Infinity;

  const pick = (ids: { id: string; qty: number; reason: string }[]) => {
    const chosen: { id: string; qty: number; reason: string }[] = [];
    let running = 0;
    for (const entry of ids) {
      const p = products.find((x) => x.id === entry.id);
      if (!p) continue;
      if (running + p.price * entry.qty <= maxBudget) {
        chosen.push(entry);
        running += p.price * entry.qty;
      } else if (entry.qty > 1 && running + p.price <= maxBudget) {
        chosen.push({ ...entry, qty: 1 });
        running += p.price;
      }
    }
    return chosen;
  };

  if (q.includes("breakfast") || q.includes("morning") || q.includes("chai")) {
    return {
      title: "Energizing Morning Breakfast",
      note: "Curated with fresh dairy, whole wheat bread, eggs, and bananas for a fast morning spread.",
      items: pick([
        { id: "p6", qty: 2, reason: "Fresh toned milk for tea, coffee, or cereal" },
        { id: "p7", qty: 1, reason: "100% whole wheat brown bread for toast" },
        { id: "p8", qty: 2, reason: "Farm-fresh brown eggs (12 pcs total)" },
        { id: "p10", qty: 1, reason: "Creamy salted butter for warm toast" },
        { id: "p1", qty: 1, reason: "Naturally ripened bananas for quick energy" },
      ]),
    };
  }

  if (q.includes("movie") || q.includes("party") || q.includes("snack") || q.includes("game")) {
    return {
      title: "Movie Night Munchies Box",
      note: "Loaded with butter popcorn, crisp salted chips, cookies, dark chocolate, and chilled cola.",
      items: pick([
        { id: "p12", qty: 2, reason: "Butter popcorn ready for the feature film" },
        { id: "p11", qty: 2, reason: "Crisp salted chips for sharing" },
        { id: "p15", qty: 2, reason: "Chilled 750 ml cola bottles" },
        { id: "p13", qty: 1, reason: "Chocolate chip cookies for sweet cravings" },
        { id: "p14", qty: 1, reason: "70% dark chocolate bar" },
      ]),
    };
  }

  if (q.includes("dinner") || q.includes("lunch") || q.includes("pasta") || q.includes("pizza") || q.includes("cook")) {
    return {
      title: maxBudget < Infinity ? `Quick Dinner Under ₹${maxBudget}` : "Quick Comfort Dinner",
      note: "Balanced quick-cook meal kit with fresh produce and instant favourites.",
      items: pick([
        { id: "p19", qty: 1, reason: "Margherita pizza ready in 12 minutes" },
        { id: "p18", qty: 1, reason: "4-pack instant masala noodles" },
        { id: "p3", qty: 1, reason: "Ripe tomatoes for a quick side salad or sauce" },
        { id: "p4", qty: 1, reason: "Red onions for flavourful sautéing" },
        { id: "p17", qty: 1, reason: "Chilled cold coffee to wrap up dinner" },
      ]),
    };
  }

  if (q.includes("coffee") || q.includes("drink") || q.includes("juice")) {
    return {
      title: "Chilled Refreshments Pack",
      note: "Cold-pressed juice, café-style cold coffee, and crisp snacks delivered chilled.",
      items: pick([
        { id: "p16", qty: 1, reason: "100% pure squeezed orange juice (1 L)" },
        { id: "p17", qty: 2, reason: "Ready-to-drink cold coffee" },
        { id: "p15", qty: 1, reason: "Refreshing chilled cola" },
        { id: "p13", qty: 1, reason: "Choco chip cookies to pair with coffee" },
      ]),
    };
  }

  return {
    title: "Weekly Home Essentials Cart",
    note: "Smart everyday staples covering fresh produce, dairy, snacks, and home care.",
    items: pick([
      { id: "p6", qty: 2, reason: "Daily toned milk staple" },
      { id: "p7", qty: 1, reason: "Whole wheat brown bread" },
      { id: "p1", qty: 1, reason: "Fresh bananas for daily snacking" },
      { id: "p3", qty: 1, reason: "Firm hybrid tomatoes for cooking" },
      { id: "p4", qty: 1, reason: "Kitchen-essential red onions" },
      { id: "p20", qty: 1, reason: "Gentle aloe hand wash refill" },
    ]),
  };
}

export async function suggestCart(request: string): Promise<SuggestedCart> {
  const catalog = products.map((p) => `${p.id} | ${p.name} | ${p.unit} | ₹${p.price} | ${p.category}`).join("\n");
  try {
    const stream = await streamResponse({
      model: "openai/gpt-6-astra",
      instructions:
        "You are Tessimo's grocery assistant. Build a cart for the shopper's need using ONLY products from the catalog (use their ids). Choose sensible quantities (1-6). Give a short title, a one-sentence note (mention if something needed isn't in the catalog), and a brief reason per item. If the request is unrelated to groceries, return an empty items list and explain in the note.",
      input: [{ role: "user", content: `Catalog (id | name | unit | price | category):\n${catalog}\n\nShopper request: ${request}` }],
      text: { format: { type: "json_schema", name: "suggested_cart", schema, strict: true } },
    });
    let text = "";
    for await (const ev of stream) {
      if (ev.type === "response.output_text.delta") text += ev.delta;
    }
    const parsed = JSON.parse(text) as SuggestedCart;
    const ids = new Set(products.map((p) => p.id));
    const seen = new Set<string>();
    parsed.items = parsed.items
      .filter((i) => ids.has(i.id) && !seen.has(i.id) && seen.add(i.id))
      .map((i) => ({ ...i, qty: Math.min(10, Math.max(1, Math.round(i.qty))) }));
    return parsed;
  } catch (e) {
    if (e instanceof GatewayError) {
      if (e.httpStatus === 402) {
        return { title: "", note: "", items: [], error: "The AI assistant is out of credits right now." };
      }
      if (e.httpStatus === 429) {
        return { title: "", note: "", items: [], error: "The assistant is busy — please try again in a moment." };
      }
    }
    // Demo mode fallback when running locally or without gateway credentials
    return buildDemoSuggestedCart(request);
  }
}
