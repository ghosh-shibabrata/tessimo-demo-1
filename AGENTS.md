<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

- Demo uses in-memory cart (React context) and static catalog in src/lib/catalog.ts; no backend needed for client demo.
- Product photos live at src/assets/products/<product id>.jpg, looked up by id in src/lib/product-images.ts; emoji is the fallback.
- Cart, coupon, selected address and orders persist in localStorage (key tessimo-state-v1) via src/lib/cart.tsx; read only in useEffect to avoid hydration mismatch.
- Listing filters (q, sort, price, disc) live in the URL, parsed by parseListSearch in src/lib/listing.ts; shared Header/BottomNav render in __root.tsx.
- Bill and coupon rules live in billFor() in src/lib/catalog.ts, covered by src/test/coupons.test.ts.
- Analytics: project.* events via window.__lovableEvents?.track?.() inline in existing handlers; catalog in .lovable/events.json.
- AI cart: server fn src/lib/ai-cart.functions.ts -> ai-cart.server.ts uses @lovable.dev/ai-gateway streamResponse (openai/gpt-6-astra, strict json_schema); output filtered to real catalog ids.
