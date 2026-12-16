---
name: salla-ready-store
description: >
  Partner-side Salla ready stores — completed stores a partner builds and sells on the
  ready-stores marketplace — through the `salla_ready_stores` MCP tool: find, create, list for
  sale, publish for review, withdraw, delete. Use when a partner wants to sell a ready-made store
  or asks about ready stores. Not an app's demo store → salla-live-testing. Not a Twilight
  theme's sample store → salla-theme-builder. Not an app → salla-app-expert.
---

# Salla Ready Store (`salla_ready_stores`)

A **ready store** is a finished Salla store a partner builds and sells on the ready-stores
marketplace — a third product, next to apps and Twilight themes. **The MCP manages only the
marketplace listing.** The store itself (products, theme, apps, settings) is built in the Salla
merchant dashboard by the partner; no `salla_ready_stores` call builds it. Never try.

## When to use / hand-offs

- **Use this skill** to list, create, describe, price, publish, withdraw or delete a ready store.
- **Two types:** `store` — handed over to ONE buyer; price 599–10,000 SAR on `update` and at
  publish (the Portal rejects lower with a 422). `template` — cloned for every sale, price 0–10,000
  SAR; the backend feature-gates it, so it may be unavailable for this account. Test companies may
  set lower prices, so a low price saved on a test account does not mean the floor is gone.
- **The buyer has no Salla store yet:** the purchase link sends them to register, and the store
  becomes theirs at checkout.
- **Hand-offs:** an app's demo store for testing (`salla_apps action=demo_stores`) →
  `salla-live-testing`; a Twilight theme's preview or sample store (`salla_themes`) →
  `salla-theme-builder`; anything about an app → `salla-app-expert`.
- **Access:** the account needs the Ready Stores feature (`development_store`) and the "Manage
  ready stores" permission. If the tool says one is missing, tell the partner; retrying changes nothing.

## Step 1 — Inspect

```
salla_ready_stores action=list q="<name>" status=<status> date_from=… date_to=… page=1
salla_ready_stores action=get store_id=<id>
```

Statuses: `under_development`, `under_review`, `approved`, `rejected`, `withdrawn`, `purchased`.
For a `rejected` store, `get` returns the reasons and the reviewer note — read them before changing anything.

**Gate:** "`store_id` and its status came from `list` / `get` in this session?"

## Step 2 — Create

Ask the partner for the type and the values, then create once:

```
salla_ready_stores action=create name="…" slug="…" password="…" type=store|template
```

`name` is 6–40 characters. `password` is the login for the store's dashboard. Creating is not
idempotent: after a timeout or an unclear error, `list q="<name>"` before calling it again.

After creating with `type=template`, read `type` in the returned store. If it is `store`, templates
aren't enabled for this account and a normal hand-over store was created instead. Tell the partner,
and let them choose to keep it as a normal store or delete it (delete still needs their separate yes).

**Gate:** "The partner confirmed name, slug, type and password, and the call ran once?"

## Step 3 — The partner builds the store (not the MCP)

`get` (not `list`) returns `dashboard_url` — a one-click sign-in link to the store's dashboard. Give
it only to the partner who owns the store; never paste it into summaries, notes, tickets or logs.
Give the partner the password set at create too, and ask them to build the store in the Salla merchant dashboard: products, theme, apps, settings. Do not
attempt any of it with MCP calls; do not wait on it silently — stop and hand over.

**Gate:** "The partner said the store is ready to show buyers?"

## Step 4 — Listing content

```
salla_upload                                     # image URL → integer file id, 3–9 times
salla_ready_stores action=categories             # store categories for `category`
salla_ready_stores action=update store_id=<id> screenshots=[<ids>] category=<id> \
  description={ar,en} features={ar,en} price=<SAR>
```

`update` changes only the fields you pass (also `name`, `email`, `slug`, `password`). Every value
comes from the partner. It is refused while the store is under review or once purchased.
Field rules and error codes: [listing-checklist.md](references/listing-checklist.md).

**Changing a listed (`approved`) store** is allowed. `name`, `email`, `slug` and `password` change
the store at once; a new `slug` changes its public store URL — warn the partner first.
`description`, `features`, `price`, `screenshots` and `category` go into a new, empty draft (not
copied from the listed version); the approved listing record is not modified. Afterwards `get` and
`list` report the store as `under_development`, although the listing was approved. What buyers see
meanwhile, and what approval of the draft changes, is not confirmed — do not promise either way.

**Gate:** "Every item of the publish checklist (Step 6) is filled in, from `get`?"

## Step 5 — Price check

```
salla_ready_stores action=invoice store_id=<id>
```

Returns what a buyer pays: items, currency, total. The total includes Salla's plan and any theme
on top of the partner's store price (prod example: store 601 SAR → total 3,401 SAR with the Pro
plan and a theme). Show the partner both their price and the buyer total before publishing.

**Gate:** "The partner saw the buyer's total and agrees with it?"

## Step 6 — Publish

`publish` runs the Portal checklist first and needs:

- a `category` (from `categories`);
- a price of at least 599 SAR, unless the type is `template`;
- `name`, `email` and `dashboard_url`;
- at least 3 screenshots;
- `description` AND `features` in both Arabic and English.

Before `confirm=true`, show the partner the store's name, id and status and say that it goes to
Salla review. Wait for an explicit yes in a separate reply — the request to publish is not that yes.

```
salla_ready_stores action=publish store_id=<id> confirm=true
```

**Publishing submits the store to Salla review — it is not live.** It is listed only once approved.
At most 2 stores per company can be under review at once (`dev_stores_publish_limit`).

**Gate:** "Checklist complete, the name/id/status shown, and a separate explicit yes to submitting it to review?"

## Step 7 — After the review

- **`approved`** → listed. Report it.
- **`rejected`** → `get` for the reasons and the reviewer note, fix with `update` (or ask the
  partner to fix the store in the dashboard), then `publish` again.
- **Listing change on an `approved` store** → `update`, then `publish` again (Step 4); do not promise the
  partner what buyers see while the new draft is reviewed.
- **Changes needed while `under_review`** → `salla_ready_stores action=withdraw store_id=<id>`
  (only possible under review), edit, then publish again.
- **Remove a listing** → `salla_ready_stores action=delete store_id=<id> confirm=true`. Refused
  once the store is purchased. Before `confirm=true`, show the partner the store's name, id and
  status, say that it cannot be undone, and wait for an explicit yes in a separate reply. The
  request to delete is not that yes.

**Gate:** "Before every `confirm: true`, I showed name, id and status and got a separate explicit yes?"

## Red Flags

| Tempting thought                                           | Why it's wrong                                                                                                                     |
| ---------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| "I'll add the products and theme with MCP calls." (Step 3) | The MCP only manages the listing. The store is built in the merchant dashboard, by the partner — hand over `dashboard_url`.        |
| "It's a demo / sample store, same thing." (Hand-offs)      | An app's demo store and a theme's sample store are other products with other tools. Route them to their own skills.                |
| "Publish it — they said the store is done." (Step 6)       | Publishing sends it to Salla review and freezes edits. It needs explicit confirmation of the submission, not a "done".             |
| "Under review, I'll just `update` the price." (Step 7)     | No edits while under review. `withdraw` first, edit, publish again.                                                                |
| "Rejected — resubmit as it is." (Step 7)                   | Read the reasons and the reviewer note from `get`; an unchanged resubmission is rejected again and uses one of the 2 review slots. |
| "They already said delete it — that's the confirmation." (Step 7) | The first request is not the confirmation. Show name, id, status and "cannot be undone", then wait for a separate yes. Same before `publish`. |
| "Create timed out — retry." (Step 2)                       | Create is not idempotent; `list q=` first to see whether the first call landed.                                                    |
| "A `template` is cheaper, I'll default to it." (Hand-offs) | A template is cloned for every sale; without template access the store is created as a normal `store`, so check the returned `type`. The type is the partner's decision.                   |

## References

- [listing-checklist.md](references/listing-checklist.md) — field rules per action and the error
  codes (`request_in_progress`, `dev_stores_publish_limit`, `store_not_ready`). Load it at Step 4,
  or when a call returns something this skill doesn't describe.

## Cross-links

- **salla-live-testing** — an app's demo store. **salla-theme-builder** — a theme's sample store.
- **salla-app-expert** — back to the router when the task isn't a ready store.
