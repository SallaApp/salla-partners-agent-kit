# Private Apps — Publish and Store Requests

A private app is built for specific merchants and never appears in the App Store. It has no
listing, no onboarding and no `app_publish` sections. It needs no category and no logo at
create or private publish (`sub_category_id` and `logo` stay optional; recommended if the app
may later be listed). After it is configured (scopes,
webhooks, settings, functions — the same tools as any app), it goes through two steps, both
on the `salla_private_apps` MCP tool:

1. **Publish** the private app (`action: "publish"`).
2. **Send it to stores** as access requests (`action: "create_request"`); each store's merchant
   accepts the request to install it.

Always start with `salla_private_apps action=status` — it tells you which rules apply. Call
it **without `app_id` before creating the app**: it returns `private_app_is_paid`, the value
to pass as `is_paid` on `salla_apps action=create`.

## The two account kinds

`status` returns `is_merchant`. The Portal applies different rules to each kind, and the
tool picks the matching endpoint itself — you never choose it.

|                         | Merchant partner (`is_merchant: true`)                                                                             | Regular partner (`is_merchant: false`)                                                      |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------- |
| Who                     | A merchant who signed in to the Partners Portal with their store                                                   | A developer/agency partner account                                                          |
| Create the app          | Unlimited free private apps for a KYC-verified merchant partner (`is_paid: "0"`)                                   | Must be paid (`is_paid: "1"`) unless Salla granted free private apps (`private_apps_limit`) |
| Verification to publish | A verified store, or partner ID verification                                                                       | Partner ID verification                                                                     |
| Publish                 | Approved automatically when the linked store is KYC-verified, otherwise waits for Salla review                     | Submitted to Salla review                                                                   |
| Store requests          | **Free**, to the merchant's **own** store only, **one** per app                                                    | **Paid**, any number of stores, each with its own price and billing cycle                   |
| Request fields          | `store_url` only                                                                                                   | `store_url`, `store_name`, `price`, `recurring`                                             |
| Restricted scopes       | `shippings`, `settlements`, `subscriptions`, `customer_wallets` — hidden and never saved (no allow-list exception) | `shippings` — `disabled` unless Salla allow-lists the app                                   |

## Step 1 — Check status

Before create: `salla_private_apps action=status` with no `app_id` returns `is_merchant`,
`id_verified`, `is_merchant_verified`, `verified_for_private_apps`, `private_apps_limit` and
`private_app_is_paid` (`"0"` or `"1"`). After create, `salla_private_apps action=status`,
`app_id` returns:

- `status`, `is_published` (has an approved publication), `is_already_submitted`;
- `is_merchant`, `id_verified` (partner ID verification), `is_merchant_verified` (the merchant
  partner's linked store is KYC-verified) and `verified_for_private_apps`
  (`id_verified || is_merchant_verified`);
- for regular partners, `durations`: the allowed billing cycles (monthly, yearly) with the
  `min`/`max` price the Portal enforces for private apps. Use these values; don't hardcode
  prices.

The account can publish a private app when `verified_for_private_apps` is true: partner ID
verification, or a verified merchant store for a merchant partner. Verification of the store
counts for private apps only; public apps, app transfers and the development-store limit still
need `id_verified`. When `status` returns no `verified_for_private_apps` (an older Partners
MCP), use `id_verified`.

**Gate:** "Is the app `type: private`, `verified_for_private_apps` true, and do I know the
account kind?"

## Step 2 — Publish

Before the first publication, set at least one trusted IP or network with
`salla_apps action=connect` (`confirm: true` after the partner agrees to the preview; Access
policy in **salla-app-auth**); updates of a published app
are not checked. App Functions' own Admin API calls (Salla adds the token) are not checked
against the app's trusted IPs, so an app that only uses App Functions can set any trusted IP
it controls; calls made with the app's OAuth access token (from `app.store.authorize`) are
checked, so list the IP or network of every server that calls the API with that token.

1. If `is_already_submitted` is true, a publication is already pending: wait for it, or pull
   it back with `salla_private_apps action=withdraw` before publishing again.
2. Confirm with the partner first. For a merchant partner whose linked store is KYC-verified
   the app is approved automatically — there is no review step to catch mistakes.
3. Call `salla_private_apps action=publish`, `app_id`, `confirm: true`. If the app is already
   published (`is_published: true`), also pass `update_note: { en, ar }` describing the change.
4. Read the result: `approved` = approved (a KYC-verified linked store is approved
   automatically); otherwise it's waiting for Salla review. Store requests can be sent once
   it's approved, and the merchant then accepts the install request in the Salla dashboard.

There is no pricing step before publishing: a private app's price lives on each store request
(Step 3), and the Portal rejects requests until the app has a publication.

| Error                        | Meaning → fix                                                                                                                                          |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `free_private_apps_disabled` | A regular partner's free private app. Make it paid (`salla_apps action=update is_paid="1"`).                                                           |
| `id_verification`            | Neither `id_verified` nor `is_merchant_verified` is true. The partner completes ID verification in the Partners Portal (merchant partners: see below). |
| `access_policy_required`     | The first publication has no trusted IP or network. Set one with `salla_apps action=connect` (see the trusted-IP note above), then publish again.      |
| `already_submitted`          | A publication is already pending. Wait, or withdraw it (`salla_private_apps action=withdraw`) and retry.                                               |

A merchant partner can instead complete their store's verification in the Salla dashboard and
sign in to the Partners Portal again: the flag is refreshed on every merchant login.

**Gate:** "Partner confirmed, publish returned a publication, and I told them whether it is
live or pending review?"

## Step 3 — Send it to stores

The app must be approved, and free install requests need the store on a **Plus, Pro or
Special** plan. After approval, the merchant accepts the install request in the Salla
dashboard.

- **Merchant partner:** `create_request` with `store_url` of their own store. Only one request
  per app; a different store is rejected.
- **Regular partner:** `create_request` with `store_url`, `store_name`, `price` (SAR) and
  `recurring` (`monthly` or `yearly`, from `status.durations`). Private apps can't be free and
  must meet the cycle's minimum price; one-time payments aren't allowed.

Manage requests:

- `list_requests` — paginated: pass `page`, read `pagination`.
- `get_request` — always takes `request_id` (from `list_requests`), for both account kinds.
- `update_request` / `delete_request` — regular partners pass `request_id`; a merchant partner
  has only one request, so no id. A regular partner passes only the fields that change (the
  rest keep their current values); a merchant partner's update just resends the request with
  the latest publication.
- Once a request is accepted, has an update sent or rejected, or has no plan, its price and
  cycle **stay unchanged** — the update still succeeds, so don't report a new price as applied.

**Gate:** "Request created with a cycle and price inside `status.durations` (regular partner),
or the merchant's own store URL (merchant partner)?"

## Scopes on private apps

- **Merchant partner's** private app: `shippings`, `settlements`, `subscriptions` and
  `customer_wallets` are hidden from `get` and never saved. The `shippings` allow-list does
  not apply — don't request these scopes at all.
- **Regular partner's** private app: `shippings` shows `disabled: true` in `get` unless Salla
  allow-lists the app.

Restricted scopes aren't saved: `salla_scopes action=set` lists them under `dropped`, and
`verified: false` means it couldn't re-read the app, so confirm with `action=get`. A scope the
app **already holds** is never restricted: it stays visible and selected in `get` and keeps
working. `set` is a full sync — build the map from `get` (which includes those held scopes)
and send all of it, because scopes left out are removed.

## Red Flags

| Tempting thought                                                          | Why it's wrong                                                                                                           |
| ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| "I'll publish the private app with `app_publish`."                        | `app_publish` is the public App Store listing flow. Private apps publish with `salla_private_apps action=publish`.       |
| "Publish is harmless — I'll call it without asking."                      | A KYC-verified merchant partner's private app is approved at once. Always get the partner's explicit confirmation first. |
| "I'll offer the private app to this store for free / one-time / 500 SAR." | Regular partners' private apps are paid, monthly or yearly, at or above the `status.durations` minimum.                  |
| "The merchant partner can send it to a client's store too."               | Merchant partners can request only their own store, once per app.                                                        |
| "`update_request` succeeded, so the new price applies."                   | Accepted, update-sent/rejected and planless requests keep their price and cycle silently; only the publication resends.  |
| "`salla_scopes set` succeeded, so `shippings` is granted."                | Check `dropped`: `shippings` (and more on merchant partners' private apps) is not saved even when the call succeeds.     |
