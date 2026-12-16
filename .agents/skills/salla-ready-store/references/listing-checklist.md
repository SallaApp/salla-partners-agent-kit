# Ready store — listing checklist and errors

Companion to [SKILL.md](../SKILL.md). Describes what the tool and Portal enforce; when this and
the tool's own error disagree, the error wins.

## Fields by action

| Action       | Fields                                                                                                                                       |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `list`       | `q`, `status`, `date_from`, `date_to`, `page`                                                                                                |
| `get`        | `store_id`                                                                                                                                   |
| `categories` | none — the store categories `category` accepts                                                                                               |
| `invoice`    | `store_id` — items, currency, total a buyer pays                                                                                             |
| `create`     | `name` (6–40 characters), `slug`, `password`, `type` (`store` or `template`)                                                                 |
| `update`     | `store_id` + only what changes: `name`, `email`, `slug`, `password`, `screenshots` (3–9 ids), `category`, `description`, `features`, `price` |
| `publish`    | `store_id`, `confirm: true`                                                                                                                  |
| `withdraw`   | `store_id` — only while under review                                                                                                         |
| `delete`     | `store_id`, `confirm: true` — refused once purchased                                                                                         |

`description` and `features` are objects `{ar, en}`; publishing needs both languages in both.
Screenshots are integer file ids from `salla_upload` (fetch an image URL).

## Price

- A `store` (handed over to one buyer): 599–10,000 SAR on `update` and at publish; lower is rejected
  with a 422. A `template` (cloned per sale): 0–10,000 SAR. A `template` request falls back to a normal `store`
  when templates aren't enabled for the account — check the returned `type`.
- Test companies may set lower prices, so a low price saved on a test account is not proof the
  floor is gone.
- The buyer's `invoice` total adds Salla's plan and any theme to the partner's price.

## Publish checklist

Category · price ≥ 599 (unless `template`) · name · email · `dashboard_url` · ≥ 3 screenshots ·
description and features in Arabic and English. Submitting goes to Salla review; the store is
listed once approved.

## Limits and refusals

- At most 2 stores under review per company — error `dev_stores_publish_limit`. Wait for a
  decision or `withdraw` one.
- No edits while under review (withdraw first) or after purchase.
- A purchased store cannot be deleted.
- `request_in_progress` — another ready-store create for this company is still running. Do not
  retry; `list` to see whether it already exists.
- `store_not_ready` — the store fails the publish checklist (description and features in both
  languages, category, screenshots, price). Fill the gaps with `update`, then publish again.
- `failed_delete` on `withdraw` — the store is not under review; only a store under review can be
  withdrawn.
