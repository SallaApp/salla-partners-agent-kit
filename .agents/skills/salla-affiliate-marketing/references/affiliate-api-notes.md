# Affiliate API notes

Reference for [salla-affiliate-marketing](../SKILL.md). Load before the first write in a session,
or when a `salla_affiliate_*` call returns something the skill doesn't describe.

## Who sees these tools

The Partners MCP lists the `salla_affiliate_*` tools only when **both** hold:

- the connected account's token carries the `affiliate-marketing` permission, and
- the deployment has the marketing API configured.

An account with only the app permission sees the app and theme tools and no affiliate tools; an
affiliate-only account sees only the affiliate tools. Missing tools are therefore a permission or
deployment fact, not a bug to work around.

## Action → endpoint

All calls go to the Salla partner marketing API with the partner's own token.

| Tool · action                                     | Method · path                                                       |
| ------------------------------------------------- | ------------------------------------------------------------------- |
| `salla_affiliate_profile` · `get`                 | `GET /partner/profile`                                              |
| `salla_affiliate_profile` · `stats`               | `GET /partner/profile/stats`                                        |
| `salla_affiliate_links` · `list`                  | `GET /partner/profile/affiliate-links`                              |
| `salla_affiliate_links` · `filters`               | `GET /partner/profile/affiliate-links/filters`                      |
| `salla_affiliate_links` · `get`                   | `GET /partner/profile/affiliate-links/{link_id}`                    |
| `salla_affiliate_links` · `orders`                | `GET /partner/profile/affiliate-links/{link_id}/orders`             |
| `salla_affiliate_links` · `stores_summary`        | `GET /partner/profile/affiliate-links/{link_id}/orders/summary`     |
| `salla_affiliate_links` · `renewal_coupon`        | `GET /partner/master/links/{link_id}/renewal-coupon`                |
| `salla_affiliate_orders` · `list`                 | `GET /partner/master/affiliates/orders`                             |
| `salla_affiliate_marketplace` · `programs`        | `GET /marketplace/affiliates`                                       |
| `salla_affiliate_marketplace` · `program_filters` | `GET /marketplace/affiliates/filters`                               |
| `salla_affiliate_marketplace` · `program`         | `GET /marketplace/affiliates/{program_id}`                          |
| `salla_affiliate_marketplace` · `stores`          | `GET /marketplace/stores`                                           |
| `salla_affiliate_marketplace` · `store`           | `GET /marketplace/stores/{store_id}`                                |
| `salla_affiliate_marketplace` · `store_programs`  | `GET /marketplace/stores/{store_id}/affiliates`                     |
| `salla_affiliate_marketplace` · `promoted_stores` | `GET /marketplace/active-merchants`                                 |
| `salla_affiliate_link_create` · `link`            | `POST /marketplace/affiliates/{program_id}/links`                   |
| `salla_affiliate_link_create` · `sub_link`        | `POST /marketplace/affiliates/links/{link_id}/sub-links`            |
| `salla_affiliate_link_create` · `renewal_coupon`  | `POST /partner/master/links/{link_id}/renewal-coupon`               |
| `salla_affiliate_notifications` · `list`          | `GET /partner/profile/affiliate-notifications`                      |
| `salla_affiliate_notifications` · `mark_read`     | `PUT /partner/profile/affiliate-notifications/{id}` (`all` = every) |

## Filter values

| Argument                         | Values                                                                                | Where                                             |
| -------------------------------- | ------------------------------------------------------------------------------------- | ------------------------------------------------- |
| `status`                         | `active` `inactive` `expired` `archived` (array)                                      | links `list`                                      |
| `link_type`                      | `parent` `sub_link` `all`                                                             | links `list`                                      |
| `product_type`                   | `app` `theme` `service` `plan` `product` `store` `category` `brand` `package` (array) | links `list`                                      |
| `commission_type` / `commission` | `percent` `fix` (array)                                                               | links `list` / marketplace `programs`             |
| `type`                           | `partner` `merchant` or a product type — **required**                                 | marketplace `programs` `program_filters` `stores` |
| `commission_range`, `price`      | `[min, max]`                                                                          | marketplace `programs`                            |
| `has_discount`                   | boolean                                                                               | marketplace `programs`                            |
| `from_date`, `to_date`           | `YYYY-MM-DD`                                                                          | orders `list`                                     |
| `min_profit`, `max_profit`       | number ≥ 0 (commission)                                                               | orders `list`                                     |
| `page`, `page_size`              | page ≥ 1, size 1–100 (default 10)                                                     | every list                                        |

Any argument may also take `locale` (`ar` / `en`) to localize labels.

## Error decision table

| What comes back                                     | Meaning                                                                 | Do                                                                       |
| --------------------------------------------------- | ----------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| No `salla_affiliate_*` tools in the tool list       | Token lacks `affiliate-marketing`, or affiliates are off on this server | Reconnect with an affiliate-enabled account; otherwise tell the partner. |
| "not available on this deployment"                  | The server has no marketing API configured                              | Tell the partner. No retry helps.                                        |
| 401 / session expired                               | The MCP access token expired                                            | Partner reconnects the connector, then retry.                            |
| 403                                                 | The user's role lacks `manage-affiliates`                               | Company owner grants it in the Partners Portal.                          |
| 400 `company_not_verified` on `link` / `sub_link`   | Identity not verified                                                   | Partner completes ID verification in the Partners Portal.                |
| "`type` is required for action=…"                   | Marketplace call without a segment                                      | Ask which segment, or use `partner` / `merchant`.                        |
| "`link_id` / `program_id` / `store_id` is required" | Missing id                                                              | Get it from the matching `list` / `programs` / `stores` result.          |
| 404 on a link                                       | Not one of this partner's links                                         | Re-list; never assume another partner's id.                              |
| 422 on `sub_link`                                   | A field failed validation; the response names it                        | Fix that value; the parent must be a `parent` link from `list`.          |
| 404 "No active renewal coupon"                      | No coupon this month (or it expired)                                    | Offer to create one; after a yes, call it with `confirm=true`.           |
| "Not created" on `renewal_coupon`                   | `confirm=true` was missing; nothing was sent                            | Ask the partner, then call again with `confirm=true`.                    |
| 422 on `renewal_coupon`                             | Link not eligible (not a plan, no coupon, inactive) or already made     | Tell the partner the reason the response gives; do not retry.            |
| 429                                                 | Rate limited                                                            | Wait, then retry once.                                                   |

## Write rules

- `link` is a real enrolment in the program on the partner's account; confirm it, and list links
  after any unclear failure before calling again.
- `sub_link` creates a new personal link each time it succeeds; list first after any unclear
  failure.
- `renewal_coupon` creates a real coupon in the store, once per link per month; read it first,
  and pass `confirm=true` only after the partner's yes.
- `mark_read` with `all` marks every notification read and cannot be undone.
