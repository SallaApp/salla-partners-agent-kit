---
name: salla-affiliate-marketing
description: >
  Partner-side Salla affiliate marketing through the `salla_affiliate_*` MCP tools. Use when a
  partner asks about their own affiliate earnings, commissions, conversion, links or referral
  orders, wants a program or store to promote, needs a program link or sub-link, or reads
  affiliate notifications. Not a merchant running their own affiliate program (the merchant
  dashboard). Not an app or a Twilight theme → salla-app-expert / salla-theme-builder.
---

# Salla Affiliate Marketing (`salla_affiliate_*`)

**Affiliate marketing** is not an app and not a theme. The partner is a **marketer**: they join
programs that Salla partners (apps, themes, services) or Salla stores run, share a tracking link,
and earn a commission on the orders it brings. There is no OAuth app, no webhook, no
publication — just the marketer's own account in the Partners Portal.

Every affiliate action goes through six tools:

| Tool                            | Actions                                                                                    | Writes?                          |
| ------------------------------- | ------------------------------------------------------------------------------------------ | -------------------------------- |
| `salla_affiliate_profile`       | `get` `stats`                                                                              | no                               |
| `salla_affiliate_links`         | `list` `get` `orders` `filters` `stores_summary` `renewal_coupon`                          | no                               |
| `salla_affiliate_orders`        | `list`                                                                                     | no                               |
| `salla_affiliate_marketplace`   | `programs` `program` `program_filters` `stores` `store` `store_programs` `promoted_stores` | no                               |
| `salla_affiliate_link_create`   | `link` `sub_link` `renewal_coupon`                                                         | **yes — real links and coupons** |
| `salla_affiliate_notifications` | `list` `mark_read`                                                                         | marks read (idempotent)          |

## When to use / hand-offs

- **Use this skill** for anything about the partner's own affiliate activity: earnings,
  conversion, links, referral orders, finding a program, making a link.
- **Paths:** _Performance_ → Steps 1–3. _Find something to promote_ → Steps 1, 4. _Make a link_
  → Steps 1, 4, 5. _Notifications_ → Steps 1, 6.
- **Hand-offs:** a **merchant** setting up or managing an affiliate program for their store is
  out of scope (the merchant dashboard owns it); building a Salla app → `salla-app-expert`; a
  Twilight theme → `salla-theme-builder`.

## Step 1 — Confirm the partner can reach affiliate tools

```
salla_affiliate_profile action=get
```

- **Succeeds** → the session is valid and the account is an affiliate marketer.
- **The `salla_affiliate_*` tools are not listed at all** → the connected account has no
  affiliate-marketing permission, or this deployment has affiliates off. Reconnecting with an
  account that has it is the only fix; do not improvise with other tools.
- **"not available on this deployment"** → the server has no marketing API configured. Tell the
  partner; nothing they can do fixes it.
- **401** → the MCP session expired. The partner reconnects the connector, then retry.
- **403** → the user's Portal role lacks `manage-affiliates`. The company owner grants it in the
  Partners Portal; reconnecting will not help.

**Gate:** "`salla_affiliate_profile action=get` succeeded in this session?"

## Step 2 — Headline performance first

```
salla_affiliate_profile action=stats
```

Returns `total_earnings` (commission earned, SAR), `total_count_order`, `total_views`,
`active_links`, `conversion_rate` and `last_sync_time`. **Quote `last_sync_time`** with any
figure: the stats are synced, not live, and a partner comparing them to a fresh order will
otherwise think they are wrong.

Earnings exist only as these stats — there is **no balance, payout or withdrawal tool**. Questions
about getting paid go to the Partners Portal.

**Gate:** "Every number I report came from a `stats` read in this session, with its sync time?"

## Step 3 — Drill into links and orders

```
salla_affiliate_links action=list link_type=parent status=["active"]
salla_affiliate_links action=get link_id=<id> count_by_month=true
salla_affiliate_links action=orders link_id=<id>
salla_affiliate_orders action=list from_date=YYYY-MM-DD to_date=YYYY-MM-DD
salla_affiliate_links action=stores_summary link_id=<id>
salla_affiliate_marketplace action=promoted_stores keyword="…"
```

- `link_id` comes from `action=list`, never from memory or a guess. Valid filter values come from
  `salla_affiliate_links action=filters`.
- A **parent** link is the partner's membership of a program; a **sub_link** is a personal link
  made under it for one person. "My links" usually means `link_type=parent`; use `all` when the
  partner wants everything.
- `salla_affiliate_orders` spans every link; pass `link_id` to narrow to one. Dates are
  `YYYY-MM-DD`; commission range is `min_profit` / `max_profit`.
- `stores_summary` is the stores that bought through one link, grouped by commission status.
  `promoted_stores` is every store the partner already promotes, with orders, sales, commission
  and visits per store — the quickest answer to "which stores work best for me?".
- `get`, `orders` and `stores_summary` take any `link_id` from `list`, parent or sub-link; each
  answers for that one link only.
- Page with `page` / `page_size` (max 100) and say when a result is one page of a larger total.

**Gate:** "Each `link_id` I used came from a `list` result, and I said when results were paged?"

## Step 4 — Find a program or store to promote

```
salla_affiliate_marketplace action=programs type=partner
salla_affiliate_marketplace action=programs type=app commission=["percent"] has_discount=true
salla_affiliate_marketplace action=stores type=merchant
salla_affiliate_marketplace action=store_programs store_id=<id>
salla_affiliate_marketplace action=program program_id=<id>
```

`type` is **required** for `programs`, `program_filters` and `stores`: `partner` (apps, themes,
services from Salla partners), `merchant` (Salla stores), or a product type (`app`, `theme`,
`service`, `plan`, `product`, `store`, `category`, `brand`, `package`). Read `program_filters` for
valid ranges before filtering on commission or price. Before recommending a program, read it with
`action=program` and state its commission terms from that result.

**Gate:** "Every program I recommended was read with `action=program` in this session?"

## Step 5 — Create a link (writes to the partner's account)

```
salla_affiliate_link_create action=link program_id=<id>
salla_affiliate_link_create action=sub_link link_id=<parent link id> name="…" email="…"
salla_affiliate_links action=renewal_coupon link_id=<plan link id>
salla_affiliate_link_create action=renewal_coupon link_id=<plan link id> confirm=true
```

- **`link`** joins the program and returns the partner's tracking link. It needs a **verified
  identity** (ID verification in the Portal); without it the call returns 400
  `company_not_verified`. A 403 is the role, as in Step 1.
- **`sub_link`** makes a personal link under one of the partner's **parent** links, for one
  person: `name` (3–100 chars) and `email` are both required.
- **`renewal_coupon`** creates this month's renewal coupon for a **plan** link that carries a
  coupon: a real coupon in the store, once per link per month. Read it first with
  `salla_affiliate_links action=renewal_coupon`; "No active renewal coupon" means none exists yet.
  Pass `confirm=true` only after the partner says yes; without it the tool sends nothing and
  answers "Not created".
- Both create calls return the link URL; share that URL, it carries the tracking code.
- **Confirm, then create once.** Show the partner the program (or parent link) and, for a
  sub-link, the exact name and email. Run only after an explicit yes. After a timeout, run
  `salla_affiliate_links action=list` to see whether it landed before calling again.

**Gate:** "The partner confirmed this exact link, and the call ran once?"

## Step 6 — Notifications

```
salla_affiliate_notifications action=list
salla_affiliate_notifications action=mark_read notification_id=<id>|all
```

Read freely. Mark read **only when the partner asks** — it changes what they see in the Portal.

**Gate:** "Any `mark_read` was the partner's request?"

## Red Flags

| Tempting thought                                                          | Why it's wrong                                                                                                                                                 |
| ------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| "Affiliate work is part of building an app." (Step 1)                     | The partner is acting as a marketer, not an app developer. Auth mode, webhooks, App Settings and `app_publish` have nothing to do with it. Stay on this skill. |
| "The merchant wants to start an affiliate program — use these tools."     | These tools act on the **marketer's** account. A merchant's own program is managed from the merchant dashboard.                                                |
| "It's a 403 — the session expired." (Step 1)                              | 403 is the role missing `manage-affiliates`. Reconnecting changes nothing; 401 is the expired session.                                                         |
| "Their earnings are about X SAR." (Step 2)                                | Numbers come only from `stats` in this session, with `last_sync_time`. An estimate or a figure from earlier in the chat misleads.                              |
| "I'll tell them their balance / when they get paid." (Step 2)             | There is no balance or payout API. Say so and point to the Partners Portal.                                                                                    |
| "This program pays well, I remember." (Step 4)                            | Commission terms change. Read the program with `action=program` before recommending it.                                                                        |
| "They asked for links to these programs — I'll create them all." (Step 5) | Each link is a real enrolment on their account. Confirm each one; a batch request is not a yes to every item you picked.                                       |
| "Create timed out — retry it." (Step 5)                                   | List the links first; the first call may have landed.                                                                                                          |
| "I'll tidy up and mark the notifications read." (Step 6)                  | That hides them from the partner in the Portal. Only on request.                                                                                               |

## References

- [affiliate-api-notes.md](references/affiliate-api-notes.md) — the endpoint behind each action,
  filter values, permission model and the full error table. Load it before the first write in a
  session, or when a call returns something this skill doesn't describe.

## Cross-links

- **salla-app-expert** — back to the router when the task is a Salla app.
- **salla-theme-builder** — Twilight themes.
- **salla-docs** — Salla documentation lookups.
