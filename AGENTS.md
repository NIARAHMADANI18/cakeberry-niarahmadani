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
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- Orders are created only by the `placeOrder` server function (service-role insert after verifying the caller); clients have no INSERT policy on orders. Why: prices and stock are computed on the server.
- Custom cake options and prices live in `src/lib/custom-cake.ts`, shared by the studio UI and the server. Why: one source of truth for pricing.
- Roles live in `user_roles` (`admin`, `client`); route gates are `_authenticated/_client` and `_authenticated/admin`. Why: role-separated areas.
- Admin dashboard and report numbers come from the `sales_report` SQL function. Why: aggregates must cover all rows, not one page.
- Product photos uploaded by admins go to the private `product-images` bucket and are stored as long-lived signed URLs. Why: public buckets are blocked in this workspace.
