# Changelog

All notable changes to the Salla Partners Agent Kit are recorded here. Partners who
installed an earlier kit can use this to tell whether their skills are stale after a Salla
platform change.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). This kit
versions the **skill content as a whole** — the `version` field in `package.json`,
`.claude-plugin/plugin.json`, `.plugin/plugin.json`, `.hermes-plugin/plugin.yaml`, and
`gemini-extension.json` moves together (the structural validator enforces this).
`.claude-plugin/marketplace.json` carries no version field and is not bumped.

## [Unreleased]

### Added

- **Affiliate marketing is a third product, next to apps and Twilight themes.** The new
  `salla-affiliate-marketing` skill drives the Partners MCP `salla_affiliate_*` tools: the
  marketer's profile and headline earnings (`salla_affiliate_profile`), links and their orders
  (`salla_affiliate_links`, `salla_affiliate_orders`), the marketplace of programs and stores to
  promote (`salla_affiliate_marketplace`), creating a program link or a personal sub-link
  (`salla_affiliate_link_create`, confirmed with the partner first) and notifications. The tools
  are listed only for accounts with affiliate access. `references/affiliate-api-notes.md` maps
  each action to its endpoint, filter values and errors.
- Routing picks the product from three: `AGENTS.md`, the `salla-app-expert` skill and agent, the
  SessionStart context, the prompt nudge (`salla_affiliate_*` and affiliate phrases such as
  "affiliate link" or "affiliate earnings", unless the prompt names an app artifact) and the
  PreToolUse map (`salla_affiliate_*` → `salla-affiliate-marketing`). Hermes lists the skill.

## [1.0.34] — 2026-12-24

### Changed

- **At most 20 search terms per publication.** `salla-publication-consistency` now states the limit
  for `search_terms` (`basic_information`); a longer list is rejected with a 422.

## [1.0.33] — 2026-12-23

### Changed

- **The webhook secret is copied from the Portal, not read through the MCP.** `salla_apps`,
  `app_publish` and `salla_private_apps` now return `webhook_secret_last4` and webhook header names
  only. `salla-webhooks`, `salla-app-auth`, `salla-app-builder`, `salla-app-lifecycle`,
  `salla-shipping-app`, `salla-publication-consistency` and the expert agent tell the developer to
  copy the secret in the Portal and compare the last 4 characters. Before rotating the secret of a
  published app, keep the old one as `SALLA_WEBHOOK_SECRET_PREVIOUS`: it can't be read back later.
- **`salla_apps action=connect` is a preview until `confirm: true`.** So is `action=update` with
  `redirect_urls` or `easy_redirect_url`. The skills show the preview to the partner first and
  confirm only after they agree.
- **`webhook_headers` adds headers.** The stored ones stay and are still sent, also to a new
  `webhook_url`; old ones are removed in the Portal.

Needs the Partners MCP with cf-partners-mcp#96.

## [1.0.32] — 2026-12-20

### Added

- **Automated review checks (`app_review_checks`).** `salla-publication-consistency` covers the
  new Partners MCP tool: check the draft before sending (`start`, then `get`), report a wrong
  check with the partner's confirmation, and after a publish request read the automatic decision
  (auto-approve, escalate, auto-reject). Failed checks never block sending; on an escalation the
  partner decides whether to keep it in review or withdraw it. `salla-app-expert` lists the tool. The PreToolUse hook points `app_review_checks` calls at `salla-publication-consistency`. A new hook test (`npm run test:hooks`, run in CI) checks every tool-to-skill mapping, with each MCP prefix, for Claude and Cursor.

## [1.0.31] — 2026-12-14

### Changed

- **`salla-ready-store` skill: template fallback.** Asking for a `template` on an account without
  template access creates a normal `store` instead of failing. The skill now tells the agent to
  check the `type` of the returned store and tell the partner when it came back as `store`, so
  they can keep it as a normal store or delete it (delete still needs their separate yes).

## [1.0.30] — 2026-12-13

### Changed

- **`salla-ready-store` skill tightened** after a prod test. `publish` and `delete` now need the
  store's name, id and status shown to the partner and a separate explicit yes — the original
  request is never the confirmation. Editing a listed (`approved`) store is documented: `name`,
  `email`, `slug` and `password` change the store at once (a new `slug` changes its public URL);
  `description`, `features`, `price`, `screenshots` and `category` go into a new draft that needs
  `publish` and approval. Price wording: a `store` costs 599–10,000 SAR on `update` and at publish,
  a `template` 0–10,000 SAR (test companies may set lower prices). The buyer total includes Salla's plan and any theme. `dashboard_url` is a
  sign-in link, taken from `get` and given only to the owning partner.

## [1.0.29] — 2026-12-09

### Added

- **`salla-ready-store` skill.** Ready stores — finished Salla stores a partner builds and sells
  on the ready-stores marketplace — are a third product next to apps and Twilight themes. The
  skill drives the `salla_ready_stores` tool: inspect, create (`store` or `template`), listing
  content with `salla_upload` screenshots, price check with `invoice`, confirm-gated `publish`
  to Salla review, the review loop (reasons → `update` → republish, `withdraw`) and `delete`. It
  states that the MCP manages only the listing: the store itself is built in the merchant
  dashboard. Needs the Partners MCP with the `stores` toolset (cf-partners-mcp#67).
- **Routing.** `AGENTS.md`, `salla-app-expert` (skill and agent), the session-start context and
  the `salla_ready_stores` pre-tool hook send ready stores to the new skill; `salla-theme-builder`
  and `salla-app-builder` hand off to it.

## [1.0.28] — 2026-12-06

### Changed

- **App Functions are one per trigger.** An app can have several functions, one for each
  trigger it uses; `get`, `save` and `delete` take the app and the trigger, and `save` replaces
  only that trigger's function. `salla-app-functions-release` states it that way.
- **Private apps need no category and no logo.** At create and private publish both are
  optional (recommended if the app may later be listed); `sub_category_id` is required for
  public and shipping apps only. `salla-app-builder`, its private apps reference,
  `salla-app-expert`, the expert agent, `/audit` and the getting-started example say so.
- **Private app publish and install requests match the product rules.** A KYC-verified
  merchant partner can create unlimited free private apps; the app is approved automatically
  when the linked store is KYC-verified, otherwise it goes to review; the merchant then accepts
  the install request in the Salla dashboard, and free install requests need the store on Plus,
  Pro or Special.
- **Trusted IP guidance says which calls are checked.** App Functions' own Admin API calls are
  not checked against the app's trusted IPs; calls made with the app's OAuth access token are,
  so every server that calls the API with that token must be listed. Stated in
  `salla-app-auth`, `salla-app-functions`, `salla-publication-consistency`, `salla-app-builder`,
  `salla-app-expert` and the private apps reference.

## [1.0.27] — 2026-11-19

### Changed

- **Settings validation is an App Function.** `salla-app-settings` now validates the merchant's
  settings with the synchronous `app.settings.validating` trigger. The function gets the values
  in `context.payload.data.fields`; `Resp.success()` saves and a 422 with field errors blocks
  the save with each message under its field. The Validation URL is documented as legacy: the
  Portal refuses a new or changed URL once the partner is moved to the function, and
  `set_validation_url` accepts `null` to clear an old one. `salla-app-functions-design` lists
  the trigger with the other `merchant_actions` sync actions.

## [1.0.26] — 2026-11-19

### Changed

- **Skills state the two access policy rules now on for every account.** An app's first
  publication needs at least one trusted IP or network (countries alone do not count; updates of
  a published app are not checked), and a save that would leave the policy with no IP and no
  network is refused with nothing saved. `salla-app-auth` replaces "`[]` clears it" with the
  keep-at-least-one rule, says to send both lists in one call when moving from IPs to networks,
  and gains a Red Flags row. `salla-publication-consistency`, `salla-app-builder` (with its
  private apps reference, which gains the refusal in its error table) and `salla-app-expert` add
  the prerequisite to their publish steps and gates.

## [1.0.25] — 2026-11-19

### Changed

- **Skills cover whitelisting a network (ASN) and countries for an app, alongside IPs.**
  `salla-app-auth` renames "IP whitelisting" to "Access policy: IPs and networks": a call passes
  when its IP is listed, or when its network and its country both match; a network needs at
  least one country and countries need a network; a list you send replaces the stored one, so
  the Connect step gains a gate and a Red Flags row for sending each list whole; IPs and
  networks share `access_limits.max_entries` and countries use `access_limits.max_countries`;
  and the change reaches every merchant without approval. `salla-app-builder` and
  `salla-app-expert` list the new fields and point to it.

## [1.0.23] — 2026-11-08

### Changed

- **`salla-checkout-sdk-purchase` covers non-embedded public apps.** Embedded mode is needed only
  for the in-app drawer (`embedded.checkout.create`); a public app with no embedded pages creates
  the checkout on its backend and sends the merchant to `checkout_url`. Salla picks the return
  page after payment from the app type: `/embedded/app/<app_id>?paid=1&legacy=0` for an embedded
  app, `/apps/installed/<installed app id>?paid=1&legacy=0` (the installed-app page in the Salla
  merchant dashboard) for a non-embedded app; a `redirect_uri` is ignored. `app.checkout.paid` is
  delivered for every paid checkout, embedded or not. On a partner demo store a Checkout API
  purchase costs 0 (`subtotal`, `tax`, `total` are 0, no card, the webhook arrives with total 0);
  a normal store is charged the requested amount. The test recipe is updated accordingly.

## [1.0.22] — 2026-10-19

### Added

- **`salla-checkout-sdk-purchase` skill (DPD-20561).** Charging a server-computed amount (usage,
  credits, top-ups, quotes) from an embedded public app: add the `checkouts` scope, create the
  checkout on the partner backend (`POST /admin/v2/checkouts` with the store access token;
  `reference_id` required, line `amount` totals, `name` per locale; `201` returns the full checkout — abandoned-cart structure, money as `{ amount, currency }`, with `id` and `checkout_url`; read it
  with `GET /admin/v2/checkouts/{id}`; checkouts do not expire, a create with the same
  `reference_id` replaces an unpaid checkout and answers `403 reference_id_already_paid` once
  paid), let the merchant pay in the embedded drawer (`embedded.checkout.create({ checkout_id })`) or through the direct `checkout_url` (`@salla.sa/embedded-sdk`
  0.2.7+; after payment the merchant returns to the app's default embedded page), fulfil only on
  the `app.checkout.paid` webhook (one per checkout, idempotent by `checkout.id`, the same object as create and show,
  `tax.amount` = VAT amount, `paid_at` ISO 8601), note Salla's own Checkout SDK commission (default
  15 %), and request VAT-exempt checkouts through the publication Pricing step
  (`cart_tax_policy: 1`, offered when `can_request_non_taxable` is true, read from the approved
  publication). Every API response maps to an action; payloads and the demo-store test recipe
  live in `references/`.
- Routing: `AGENTS.md`, `salla-app-expert` (skill + agent), `salla-embedded-app` and
  `salla-addon-purchase-embedded` send dynamic-amount charges to the new skill;
  `salla-app-billing` pricing shapes, `salla-webhooks` (`app.checkout.paid`),
  `salla-publication-consistency` (`cart_tax_policy`) and `salla-app-auth` (`checkouts` scope)
  document their part.

## [1.0.21] — 2026-10-12

### Changed

- **Private apps accept merchant verification (DPD-19963).** `private-apps.md` (in
  `salla-app-builder`) now reads `verified_for_private_apps` from `salla_private_apps action=status`
  — `id_verified || is_merchant_verified` — as the gate for publishing a private app, so a merchant
  partner whose store is verified is not sent to complete partner ID verification first. The
  `id_verification` error row says what fixes it for each account kind, the account-kinds table has a
  "Verification to publish" row, and an older MCP without the field falls back to `id_verified`. Merchant
  verification counts for private apps only; public apps, app transfers and the development-store limit
  still need `id_verified`. Requires a Partners MCP that returns `verified_for_private_apps`
  (SallaApp/partners-mcp).

## [1.0.20] — 2026-10-05

### Added

- **Skills use the new `salla_themes_docs` Partners MCP tool** (`search`, `read`, `list`) to read the
  Twilight **React theme** docs (routes, hooks, components, slots, the store API client, the Salla CLI)
  from the same MCP server, with no second server to set up. `salla-docs` gets a row for React theme
  docs and its "theme internals are out of scope" note now routes React theme questions to the tool (or
  the scoped `llms.txt`, never `llms-full.txt`); `salla-theme-builder`'s Step 5 hand-off and cross-links
  point at it. Requires a Partners MCP that ships the tool (SallaApp/partners-mcp).

### Fixed

- `salla-docs`' routing description — the interface Cursor and Copilot read in isolation — did not
  mention theme documentation at all, so "where are the React theme hooks documented" could not
  route here however many rows the body gained.
- The PreToolUse hook matches tool names exactly, so `salla_themes_docs` fell through to the no-op
  arm and loaded no skill (it does not inherit `salla_themes`). It now maps to `salla-docs`.

## [1.0.19] — 2026-10-05

### Fixed

- **Webhook URL reported as missing after `connect` (DPD-19218).** The publication flow told the
  agent to read the webhook config from the draft (`publication.webhook_url`), which the Portal
  only copied at submit (now at `validate` and submit) — so a freshly saved URL read back as `NULL`.
  `salla-publication-consistency` now reads `webhook_config` from `app_publish action=get` (or
  `salla_apps action=get`), and the `salla-webhooks` gate names that read-back. Needs the MCP that
  returns `webhook_config`.
- **Development, latest publication and approved webhook config.** `step-app-config.md` explains
  `webhook_config`: development (`connect`/`subscribe` — demo stores get it at once), the latest
  publication (draft, in review, …) and the approved one live stores keep using until the next
  approval, each with `differs_from_development`; what to tell the partner at connect, get,
  validate and submit (relay `note` / `_reaches`), including withdrawing an in-review
  publication that carries an older config. An unreadable config is reported as "couldn't be
  checked", never as missing.
- **Secret rotation on a published app.** Live stores sign with the last approved secret until the
  next approval (`webhook_config.approved.webhook_secret`); `salla-webhooks`,
  `salla-app-expert` and `step-app-config.md` now tell the agent to set that approved secret as
  `SALLA_WEBHOOK_SECRET_PREVIOUS` and accept both instead of replacing it, and how to debug
  "demo stores receive, live stores don't".
- **When merchants see a change.** `salla-app-expert` now has one table — needs-approval vs instant
  config — and one rule: after any write, read `_reaches.live_stores` (from the MCP) and tell the
  partner when merchants get it; never call an `after_approval` change live.
- `commands/audit.md` no longer checks the removed `salla_apps action=publish` save; the
  `salla-app-expert` agent no longer cites a nonexistent `generate_secret` action.

## [1.0.18] — 2026-10-05

### Added

- **Private apps through the MCP** (DPD-19842): the new `salla_private_apps` tool publishes a
  private app and sends it to stores as access requests (`status`, `publish`,
  `withdraw`, `list_requests`, `get_request`, `create_request`, `update_request`,
  `delete_request`; `status` without `app_id` returns the account kind before create). New
  reference `salla-app-builder/references/private-apps.md` covers the flow and the two account
  kinds:
  - **Merchant partners** (merchants signed in with their store) create free private apps,
    are usually auto-approved on publish (live immediately), and send one free request to
    their own store only.
  - **Regular partners** create paid private apps and send paid requests, monthly or yearly
    only, at or above the minimum price that `status` returns (DPD-19813).

  `publish` is confirm-gated like `send_publish_request`.

- The PreToolUse hook maps `salla_private_apps` → `salla-app-builder`; the prompt nudge
  matches "private app".

### Changed

- Every skill that said "a private app is published by the partner from its app-details page,
  no MCP action" (`salla-app-builder`, `salla-app-expert`, `salla-app-functions`,
  `salla-app-functions-release`, `salla-publication-consistency`, `salla-shipping-app`) now
  routes to `salla_private_apps`.
- `salla-app-builder`'s free-private-app rule was "the first private app is free". Regular
  partners now get no free private apps by default (`private_apps_limit` 0, admin grant only);
  merchant partners may create them free.
- Scopes (DPD-19811): on a merchant partner's private app, `shippings`, `settlements`,
  `subscriptions` and `customer_wallets` are hidden and never saved; `salla_scopes action=set`
  reports them under `dropped`.

- Shipping apps are public: `salla-app-builder` and `salla-shipping-app` no longer say a
  shipping app can be private (`type` is a single value). A private carrier integration is a
  `type: "private"` app, where `shippings` stays disabled unless Salla allow-lists it.
- `salla-app-functions-release` covers the private publish path in its gate and has a Red
  Flags table.

### Fixed

- Two lines that a Prettier re-wrap had pushed to column 0 (`salla-shipping-app` search
  options, this changelog's 1.0.15 entry) are indented again.
- `docs/getting-started.md` listed a `publish` action on `salla_apps` that doesn't exist. The
  table now lists `app_publish` and `salla_private_apps`.

## [1.0.17] — 2026-09-20

### Added

- **`salla-theme-builder` covers the rest of the theme lifecycle**, matching the `salla_themes`
  actions added in the paired `partners-mcp` PR: editing details, support contact, price and
  visibility (`update_details`), preview media, components and global settings in
  `twilight.json`, publishing, status and the preview / sample stores. New Steps 5–7 carry the
  rules an agent cannot infer from the endpoints: only the endpoints your fields touch are
  called and the rest are merged (support and visibility are all-or-nothing server-side); the
  settings endpoint replaces the whole array, so a write that would drop an unnamed setting is
  refused; passing `null` clears `author_email`, the support description (both languages),
  `external_service_id`, `old_price` and the discount dates, while every other field keeps its
  value; a component field-schema change is proposed before it is applied, because stores
  already running the theme read those fields; and `publish` is a review request that freezes
  the version, not a go-live. `references/theme-api-notes.md` gains a per-action write-rules
  table and the create-field table.

### Fixed

- The routing description advertised only find / inspect / create, so "publish my theme" or
  "change my theme's price" could not route here at all. It now names the edit and publish
  surface, as do the "when to use" paths and the SessionStart context.
- `agents/salla-app-expert.md` omitted `salla_themes` from its MCP tool list while the skill's
  table carried it — the three surfaces are back in sync.
- The reference held two create-field tables after this PR's edit; they are merged into one.
- The skill described the theme allowlist as covering less than it does: the components and
  settings controllers' own routes (`component_get` plus the `component_*` writes, and
  `settings_update`) are behind `theme_allowed_users`, as are `update_details` and `publishing`
  through the `GET /theme/{id}` each opens with. The **other** reads — `list`, `github_config`,
  `action=components` and `action=settings` — are not, so a 401 there is the session.

## [1.0.16] — 2026-09-16

### Added

- **New skill: `salla-theme-builder`** — partner-side Twilight themes through the new
  `salla_themes` MCP tool (`list`, `get`, `github_config`, `categories`, `create`). Themes were entirely
  absent from the kit. The skill covers what's non-obvious about the Portal's theme API:
  a theme is a GitHub repository, so creating one needs a GitHub App installation and is
  not safe to retry; a theme's components and global settings are readable only from its
  `twilight.json` (`github_config`), never from the theme record; the Portal forces
  `price = 250` on every new theme; a 403 is the user's role missing `manage-themes`, while a
  401 on `get`/`create` with `list` still working means the company isn't on the themes
  allowlist — reconnecting fixes neither. Writes the
  MCP doesn't support yet (details, price, components, settings, publishing) are routed to
  the Partners Portal, with notes on why several are destructive if done naively.
- **Apps and Twilight themes are routed as separate products.** `AGENTS.md`, the
  `salla-app-expert` skill and agent, and the SessionStart context now open with a "pick the
  product" branch: a Twilight theme is not an app (no OAuth, install webhooks, App Settings or
  `app_publish`) and goes straight to `salla-theme-builder`, so it never meets the app
  architecture gate. The theme row moved out of the app routing table, the UserPromptSubmit nudge
  targets `salla-theme-builder` only for explicit theme signals (`salla_themes`, `twilight.json`,
  the Twilight CLI, or "twilight/salla/storefront theme" without an app artifact); a bare
  "theme" and an app listing's "App Theme" category stay with the app expert. The product
  choice is a `Gate:` in the `salla-app-expert` skill and agent, defended by a new Red Flags
  table in the skill, and both SessionStart fallback messages branch the same way.
- The PreToolUse hook now maps `salla_themes` → `salla-theme-builder`; the routing brain
  (`AGENTS.md`, `salla-app-expert`, the `salla-app-expert` agent) and the SessionStart
  context route theme work to it; the prompt nudge also matches Twilight theme prompts
  (`twilight theme` / `twilight.json` / `twilight cli` / `twilight-bundle`, not a bare
  "twilight") and "partners portal", and both SessionStart fallback messages name theme work.

### Fixed

- `AGENTS.md`'s editing rule said to bump the version in only `package.json` and
  `.claude-plugin/plugin.json`. The validator enforces all five manifests; the rule now
  lists them.
- `README.md` counted 26 skills and omitted `salla-snippets-migration` (added in 1.0.14).
  Now 28, with both skills listed.

## [1.0.15] — 2026-07-13

### Changed

- **Publication: the app-publish `main_category_id` is now an "App Theme"/"App Impact" id,
  a shared list independent of the app/shipping/communication type.** A backend change
  moved the publish-time main category off the app/shipping category tree onto a new
  `app_impact` category type — one set for every app type.
  `salla_reference action=categories` now returns THREE independent lists per call instead of two:
  `main_categories` (type `app_impact` — publish `main_category_id`), `categories` (type
  `app`, always — publish `categories` array), and `sub_categories` (type `sub_app` /
  `sub_shipping`, per the caller's `type` — create's `sub_category_id`, unchanged). Updated
  `salla_reference` and `app_publish` tool descriptions in the MCP, and the affected
  guidance in `salla-publication-consistency` (`step-basic-information.md`),
  `salla-app-builder`, `salla-shipping-app` (which previously — incorrectly — pointed
  publish's `main_category_id` at the shipping category tree), `salla-communication-app`,
  and `salla-app-expert`.

## [1.0.14] — 2026-07-13

### Added

- **New skill: `salla-snippets-migration`.** Salla retired the backend converter that
  resolved `{{namespace.key}}` tokens server-side before a legacy HTML snippet reached the
  browser — `salla_snippets` now only accepts pure JavaScript. Agents handed old HTML/Twig
  content had no conversion guidance and no way to discover the problem before a failed
  parse. The new skill owns the conversion (HTML→JS element mapping, token rewriting, the
  `salla.onReady` bootstrap-timing rule) and hands back to `salla-snippets` to actually
  deploy — it never calls the MCP tool itself. Forbidden `customer.*`/`store.domain` tokens
  are never mechanically renamed, but Step 3 actively guides finding each token's real,
  available replacement by meaning (e.g. `{{customer.email}}` → `user.email`) against the
  live `device-mode.md` catalog — data isn't left unfetched just because its old namespace
  is forbidden; it's only dropped once confirmed unavailable.
  `.agents/skills/salla-snippets-migration/`.

### Changed

- **`hooks/pretool-skill-inject` content-sniffs `salla_snippets` create/update calls.**
  Previously routed purely by MCP tool name. Now, when the payload contains HTML tags or a
  `{{namespace.key}}` token, it points the agent at `salla-snippets-migration` instead of
  `salla-snippets` — the concrete "on tool use" trigger for the migration hand-off.
- **`salla-snippets` gains a forbidden-parameter rule.** `customer.*` and `store.domain` are
  deprecated/removed parameters with no live replacement — using them is now a hard gate
  failure in the create/update validate loop (Step 2 of that loop), not just a suggestion.
  Clarified that `user.*` in `salla.config` means the shopper/customer — a hard namespace
  flip from the legacy `{{ }}` template system, where `{{user.*}}` meant the store owner —
  and, consistent with `salla-snippets-migration`, that `user.*` is **not** a mechanical
  1:1 rename target for `customer.*`: check what data is actually needed against the
  catalog rather than substituting the namespace. `references/device-mode.md`'s "Store
  context & language" catalog corrected to match (it previously documented
  `customer.id`/`customer.email` as valid, which is now forbidden), and extended with
  `user.mobile` and `salla.config.isGuest()` — call it before branching on any `user.*`
  field; never write code that assumes every visitor is an authenticated customer. Added
  Step 0.5 (detect legacy content, hand off to `salla-snippets-migration`
  before scaffolding) and both `docs.salla.dev`
  snippet docs to the Resources table. Touches `AGENTS.md`, `salla-snippets`,
  `salla-snippets-migration`.

## [1.0.13] — 2026-07-13

### Added

- **Shipping settings support.** `salla_shipping` now covers rate zones and the shipping
  policy/shipment-feature search-options, with a guided merchant/partner interview so an
  agent asks for rates, coverage, and packaging details instead of inventing them. Touches
  `salla-shipping-app`.

## [1.0.12] — 2026-07-05

### Changed

- **Embedded UI: turn design guidance into binding, gated enforcement.** `salla-embedded-ui` was a
  thin advisory file agents could satisfy without shipping a native-looking iframe. Rewrote it into
  the kit's standard shape — Step 0 forces loading the canonical design-token source, Steps 1–5 each
  end in a hard `Gate:` (theme/locale/dir, No-Chrome SDK modules, dashboard tokens + bilingual copy,
  RTL, and a live demo-store screenshot), backed by a Red Flags table and a
  `references/compliance-report-template.md` sidecar. Sharpened the `AGENTS.md` routing split against
  `salla-embedded-app` and added a hand-off callout so agents reach these gates instead of routing
  around them. Touches `AGENTS.md`, `salla-embedded-app`, `salla-embedded-ui`.

## [1.0.11] — 2026-07-02

### Fixed

- **Billing: SAR currency rule + addon required fields.** All price fields across the pricing
  section (`one_time_price`, `one_time_old_price`, plan `price`, `initialization_cost`, `balance`,
  `plan_additional_features[].price`, addon `price`, `unsubscribe_reward`,
  `unsubscribe_email_reward`) are now annotated **SAR** inline — there is no currency field or
  selector anywhere in the pricing section. Added a global SAR rule at the top of
  `references/pricing-shapes.md`. For addons specifically: `name`, `price`, and `slug` are marked
  **required** on every entry (server rejects an incomplete addon), and the max-5-per-app cap is
  documented. Added a Red Flags row for the "slug/price is optional" assumption. Touches
  `salla-app-billing` (Step 1 + `references/pricing-shapes.md`) and
  `salla-publication-consistency` (`references/step-pricing.md`).

## [1.0.10] — 2026-06-25

### Changed

- **Onboarding: enforce form-before-handler ordering and a confirm-the-form-exists gate.** From
  FlashTimer QA: an agent that saved the App Function before the step existed (or created a step
  with empty `fields`) hit a confusing `Unknown trigger` and produced non-functional steps. The
  onboarding contract now states the order explicitly — build the step (the form, with non-empty
  `fields`) FIRST, confirm it with `salla_onboarding_steps action=list`, THEN save the handler —
  because the trigger `app.onboarding.step.creating.{slug}` is resolved from the saved step and
  only exists once the step does (saving first returns `Unknown trigger`; the trigger is
  dynamic/per-step and correctly absent from `list_triggers`). Added a Red Flags table
  (handler-before-form, the absent `list_triggers` entry, empty `fields`, `{ar,en}` `title`) and
  strengthened the handler-step gate to require the form-exists confirmation. Touches
  `salla-app-builder` (Step 5a + `references/onboarding-steps.md`).
- **App Functions: poll `deploy_status` with `job`, not `job_id`.** `salla_functions action=save`
  returns the deploy id under the key `job`; the polling docs now use `job` to match, so an agent
  passes back the exact key it received. Touches `salla-app-functions-test` and
  `salla-app-functions-release`.
- **Skill ↔ tool coherence (FlashTimer QA round 2).** Updated skill notes to match the MCP's
  new responses: `salla_apps` / `salla_embedded_pages` / `salla_snippets` updates now **echo the
  changed fields** (not an empty `{}`), and `app_page_builder set` **normalizes a scalar dropdown
  value to a one-element array** (so a scalar no longer 422s). Touches `salla-app-builder`,
  `salla-embedded-app`, `salla-snippets`, `salla-app-ui-builder`.
- **App-Store builder: document the `items`/dropdown array value shape.** A `type: "items"`
  element (`dropdown-list`/`radio-list`/`checkbox-list`) value is always an array — even a
  single-select dropdown takes a one-element array; a scalar is rejected. Added to
  `salla-app-ui-builder` (`references/payloads.md`).
- **Publication: section examples are now valid copy-paste payloads.** Replaced placeholder
  values that weren't valid schemas (a `<demo>` `video_url`, a `<temporary-test-only>`
  `trial_password`) with valid example values, so an agent that copies a section's example
  produces a valid `app_publish action=set`. The rich per-section field schemas live in the
  skill (the tool stays light). Touches `salla-publication-consistency`
  (`step-basic-information`, `step-service-trial`).

## [1.0.9] — 2026-06-25

### Changed

- **Addons are always one-time at the publication level — renewal is the single `support_renew`
  flag.** Removed `price_model` and `frequency` from the addon publish shape (the platform now
  ignores them and pins the addon to `once`). Partners send `{name, description, price, slug,
support_renew}`: `support_renew:false` (default) ⇒ a one-time purchase, merchant receives addon
  subscription events with type `once`; `support_renew:true` ⇒ an `external_recurring` addon — the
  partner drives each renewal via the addon renewal API and must state the cycle plainly in the
  addon title/description (the merchant can't infer it). Touches `salla-app-billing`
  (`references/pricing-shapes.md` addon table + the Addons bullet) and
  `salla-publication-consistency` (`references/step-pricing.md` Addons row). Renewal runtime
  (webhook `once` vs `external_recurring`, the renew API) stays owned by `salla-addon-purchase`.
- **Onboarding steps: no `url`, single-language `title`, mandatory settings + handler, and a
  re-entrant rule.** Corrected the onboarding-steps contract: a step is a **settings form, not
  an iframe** (there is **no `url`** input), and `title` is a **single-language plain string**,
  not an `{ar,en}` object. Each step is **two mandatory parts**: (1) `salla_onboarding_steps
action=create` with a fixed `slug` and **non-empty `fields`** (the **same schema as public
  app settings** → salla-app-settings); (2) its App Function via `salla_functions` with trigger
  `app.onboarding.step.creating.{slug}` and context `Onboarding`. The merchant's saved input
  arrives as key/value in `context.payload.data.fields` (step identified by `step.slug` +
  `step.sort`) for validation or custom logic. **The handler must be re-entrant** — it fires on
  every submit (the merchant can edit and re-save before activating), so upsert and re-validate
  each run. Touches `salla-app-builder` (Step 5a + `references/onboarding-steps.md`).

## [1.0.8] — 2026-06-24

### Changed

- **App events are auto-delivered — subscribe only to store events (kit-wide).** Corrected the
  event-subscription model across the kit: `app.*` events (`app.installed`, `app.store.authorize`,
  `app.updated`, `app.uninstalled`, `app.trial.*`, `app.subscription.*`, `app.settings.updated`)
  arrive at the app's `webhook_url` automatically — the app is subscribed to its own app events by
  default — so partners **set a `webhook_url` and HANDLE them**, never `salla_events
action=subscribe`; that action is scoped to non-app **store** events (`order.*`, `product.*`,
  `customer.*`, `cart.*`, store-side `shipment.*`). Touches `salla-app-billing` (Step 2 + gate +
  Red Flag + `references/subscription-events.md`), `salla-publication-consistency` (Step 6b billing
  gate + Red Flags + `step-app-config`), `salla-app-lifecycle`, `salla-app-auth`,
  `salla-addon-purchase`, `salla-webhooks` (app-event vs store-event split), and a
  `salla-live-testing` note. Grounded in the App Events ref `421413m0`. This also corrects the
  v1.0.7 billing-cycle gate, which had said to verify `app.subscription.*` is _subscribed_.
- **App Function handlers are gated on the fetched type definitions, and stay minimal.** A build
  post-mortem (a shipping handler guessed `sender_address`/`weight` instead of reading the real
  `Shipments` payload) surfaced a missing gate: `salla-app-functions-handler` now opens with a
  numbered, gated step — fetch every URL in the `types` array from `salla_functions action=get`
  and read the exact `context.payload.data` field names from those `.d.ts` before writing — and
  the rule is **strict for writing OR modifying** any function. Adds a "keep it minimal — delegate
  to your own API" principle (the function is a thin transform layer: read payload → call your
  backend → map to `Resp`). `salla-shipping-app` Step 4 routes the handler body here with a
  matching gate.

Paired with partners-mcp: `app_publish` maps the `already_submitted` 403 to withdraw/check-status
guidance, and the `salla_events` tool description scopes `subscribe` to store events.

## [1.0.7] — 2026-06-23

### Changed

- **`salla-publication-consistency` is now the master publication router.** Added the
  `app_publish action=get` step to read the FULL current draft (`publication_last_save`) before
  filling/validating — resume/review without re-asking; per-step **reference docs**
  (`references/step-*.md`) carrying data retrieval + submission schema + how-to-submit, aligned
  with the front-end's steps; a **step-by-step validation** model (`set` = per-section format,
  `readiness` = completeness, `validate` = cross-field gate); a **billing-cycle submit gate**
  (paid pricing → verify `app.subscription.*` subscribed + handlers confirmed, else save a draft
  and wire the cycle first) with Red Flags; first-publish onboarding now **suggests the
  publication-only monetization features** (addons, trials, promotions, comparison matrix,
  recommended plan, strikethrough pricing, adjustable features, unsubscribe rewards); and routes
  the partner to the **educational-video guide** when `video_url` is missing.
- **`salla-app-billing` — full pricing models.** New `references/pricing-shapes.md` documents
  subscriptions + one-time grounded in the real payloads + server rules: full plan object
  (`recommended`/`balance`/`promotions`/`id`…), `recurring` incl. `one-time`, the `plan_features`
  matrix, `on_demand_type`, the once-model (`one_time_old_price`, `plan_additional_features`), the
  addon object, and the `plan_type` vs `plan.recurring` / `plan_additional_features` vs
  `additional_features` naming traps. Documented the **renew API**
  (`POST /apps/subscriptions/{id}/renew`, external_recurring = partner-driven) and the **app+addon
  subscription retrieval**, citing the live OpenAPI docs as source of truth (renew `37396517e0`,
  subscription events `2213496m0`, subscription schema `5401098e0`, app events `421413m0`).
- **Free plans are eligibility-gated.** `salla-app-billing` now states `plan_type: "free"` (and a
  plan's `recurring: "free"`) is allowed only when `can_have_free_plan` is true (shipping/communication
  app or the `show_app_free_plan` feature) — read it from app details before offering free; the
  Portal rejects it for an ineligible app on both `set` and submit (mirrors the FE). Paired with the
  DevelopersPortal change exposing `can_have_free_plan` + gating the per-section `set`.
- **Publish prerequisites documented.** `salla-publication-consistency` now gates the flow on three
  prerequisites: the app must be publishable (`can_publish` true — read from app details), the
  partner's account must be verified at `portal.salla.partners/account` (else submit fails with
  `id_verification`), and an SMS communication app must upload a **CITC certification** on the
  verification form (`salla-communication-app`) — read concretely from the `requires_citc` flag.
  `app_publish action=get` surfaces `can_publish`, `requires_citc`, and `can_have_free_plan`.
- **`salla-addon-purchase` / `salla-addon-purchase-embedded`** — the external_recurring renewal
  obligation (renew API); external_recurring addons may renew on any custom logic, which must be
  stated in the addon `description`; in-app purchase runs through the **checkout SDK** (cited the
  create/add-ons/result module docs); the addon `slug` is the partner's own pre-known identifier.
- **Pretool hook** — `app_page_builder` now routes through the master publication skill (it is the
  publication-coupled App Store listing builder, distinct from the embedded dashboard UI).

Paired with partners-mcp: `app_publish action=get`, per-section validation-error surfacing on
`set`, the `one_time_old_price`/`plan_additional_features` pricing fields, and a paid-pricing
billing-cycle warning on `validate`.

- **Skill-quality pass** (kit-wide judge findings): added **Red Flags** tables to
  `salla-communication-app` (declare-features-before-publish/403, App-Functions-over-server,
  CITC-for-SMS, never-store-provider-keys) and `salla-addon-purchase-embedded`
  (activate-only-on-verified-webhook, Salla-owns-billing, match-by-`item_slug`,
  reconcile-server-not-client); added per-step **`Gate:`** lines to `salla-communication-app`
  (create/declare/handler/test) and `salla-storefront-ui` (build-native); and reworded
  descriptions to explicit **"Use when…"** triggers (`salla-communication-app`,
  `salla-shipping-app`, `salla-storefront-ui`, and trimmed the workflow summary out of
  `salla-app-functions-release`).

## [1.0.6] — 2026-06-23

### Changed

- **`salla-webhooks`** — document that `salla_events action=subscribe` REPLACES the whole
  subscription list, and that removing ALL subscriptions is done with `clear_all: true` (an
  empty `events: []` is rejected to avoid an accidental wipe).

## [1.0.5] — 2026-06-23

### Changed

- **The merchant settings form is for public/private/communication apps — not shipping
  apps.** `salla-app-settings` now states up front that the form (`salla_settings
define_form` / `set_validation_url`) applies to public, private, and communication apps,
  and that shipping apps have no merchant settings form — they configure shipping via
  `salla_shipping` (zones/settings); the Portal rejects `POST /settings` for a shipping app.
  Added a Red Flags row to that effect, routing to `salla-shipping-app`. `salla-shipping-app`
  Step 3 gains the matching note (don't call `salla_settings define_form`; shipping config is
  `salla_shipping`), routing the settings-form concept back to `salla-app-settings`.
- **Private apps are published in the Portal, not via the MCP.** `salla_apps action=publish_private`
  was removed from the Salla Partners MCP. A private app has no onboarding and no MCP publish
  action — the partner sends its publish request from the app-details page
  `https://portal.salla.partners/apps/{app_id}`; public apps still use the stepwise
  `app_publish` flow. Swept every `publish_private` / `POST /app/{id}/private-publish`
  reference accordingly (and dropped the obsolete `update_note`) across `salla-app-builder`
  (Tools table, Step 8 decision + Gate, publishing Red Flags), `salla-app-expert` (MCP/routing
  tables), `salla-publication-consistency` (private hand-off), `salla-shipping-app` (Tools
  table + publish note), `salla-app-functions` (Step-6 row + `salla_apps` cell), and
  `salla-app-functions-release` (description, publish step, checklist, gate).
- **Documented the free-private-app limit.** A company gets a limited number of free private
  apps (`private_apps_limit`, effectively one); creating an additional private app requires it
  be paid — set `is_paid: "1"` on `salla_apps action=create`, otherwise `create` returns
  `free_private_apps_disabled` (403). `salla-app-builder` Step 1 now states this as a positive
  recipe (create-app field table + a create-step Red Flags row).

## [1.0.4] — 2026-06-23

### Changed

- **Publish flow now stops at a validated draft.** `app_publish` no longer submits to admin
  review — its terminal action is `validate`, which validates every section and **saves a
  DRAFT**, returning a valid publication. After a clean validate, the agent guides the
  **partner** to review and submit in one click at
  `https://portal.salla.partners/apps/{app_id}/publish` (with the app's **real** id
  substituted). The agent never submits to Salla review itself. Updated
  `salla-publication-consistency` (loop table, sequence, gates, Red Flags),
  `salla-app-builder` (Step 8), and the `salla-app-expert` routing/MCP tables.
- **Swept every remaining `salla_apps action=publish` reference** (that action was removed —
  publishing is now `app_publish` for public apps, `salla_apps action=publish_private` for
  private apps) across `salla-app-builder`, `salla-app-expert`, `salla-app-billing`,
  `salla-addon-purchase`, `salla-app-functions`, `salla-app-functions-release`, and
  `salla-shipping-app`. Pricing/plans/addons are now set via the publication's `pricing`
  section (`app_publish action=set section=pricing`) then `validate`, not a separate publish
  call. `salla-app-functions-release` reframed: the agent **validates** the publication
  (saves a draft) and the **partner** does the one-click submit in the Portal — the agent
  never admin-submits; the pre-publish security scan runs before the partner submits.
- **salla-webhooks** — document the two verification strategies distinctly: `token` is
  plain equality (`Authorization` header `===` `webhook_secret`, **not** HMAC); `signature`
  is HMAC-SHA256 of the raw body. `webhook_security_strategy` must be set **explicitly** —
  unset = `none` = no verification. Added the `@salla.sa/*` server packages
  (`webhooks-actions`, `passport-strategy`, `event`, `embedded-sdk`) with the Next.js
  serverless caveat on `webhooks-actions`' file-dispatch.
- **salla-app-auth** — persist merchant tokens in a real datastore keyed by `merchant`
  (`/tmp` / in-memory are wiped on cold start → 403, app looks uninstalled); `generate_secret`
  **rotates** the signing secret, so read the live `webhook_secret` via `salla_apps action=get`
  before deploy and never reuse one carried across sessions.
- **salla-app-expert / salla-app-builder** — read every concrete value (URLs/domains,
  secrets, event names, algorithms, package APIs) from its **live source at point of use**,
  never invented or carried across a context compaction; verify the deployed domain before
  writing any URL into Salla; domain-change consistency checklist; read back after every mutate.

### Added

- **Listing-image asset rule** (owned by `salla-app-ui-builder`, referenced from
  `salla-publication-consistency`): the listing needs real `logo` + ≥3 screenshots (App
  Information) and `banner` + `embedded_image` (App Features). Ask the user to provide the
  required images; if they decline, proceed with clearly-marked placeholders **and**
  explicitly tell the partner to replace them in the Portal before the one-click submit.
  Never invent a real-looking image or silently ship a placeholder as final. Added as a
  positive recipe plus Red Flags rows on both skills.
- **Public app vs Private app publish decision** (owned by `salla-app-builder`, Step 8): a
  type-based rule — `type: private` → direct one-shot `salla_apps action=publish_private`
  (`POST /app/{id}/private-publish`, body just `update_note` on updates; no public listing,
  no stepwise onboarding, no readiness sections; prerequisites: `type: private` +
  DEVELOPMENT, ID-verified company, not already submitted, `private_apps_limit` /
  `free_private_apps_disabled` 403 guard). Public apps → the stepwise `app_publish`
  onboarding (hand off to `salla-publication-consistency`). Scoped
  `salla-publication-consistency` to **public** apps with a one-line hand-off to
  `publish_private`. Added a publishing Red Flags table on `salla-app-builder`.

Closes the skill gaps from the ConversionKit build post-mortem (paired with partners-mcp's
required `webhook_security_strategy` + `generate_secret` rotation warning).

## [1.0.3] — 2026-06-22

### Added

- `CHANGELOG.md` — version history so installed kits can detect when their skills are stale.
- `docs/skill-anatomy.md` — contributor guide and checklist for authoring new skills
  (required sections, description-as-trigger format, red-flags tables, progressive
  disclosure, line limits).
- **Red Flags tables** on the gated skills most exposed to rationalization shortcuts —
  `salla-app-auth`, `salla-webhooks`, `salla-app-billing`, `salla-app-lifecycle` — each
  pairing a tempting "skip" thought with why it breaks in production, tied to the step it
  guards.

### Changed

- **Progressive disclosure:** moved heavy code/payloads out of the largest `SKILL.md`
  files into their `references/` sidecars, keeping steps, gates, and Red Flags inline —
  `salla-app-auth` (`token-refresh.md`, `custom-mode.md`), `salla-webhooks`
  (`server-setup.md`), `salla-app-billing` (`subscription-api.md`), `salla-app-builder`
  (`onboarding-steps.md`).

- Reworded skill `description` frontmatter that lacked an explicit trigger so each
  self-activates with a "Use when…" clause on hosts that read the description in isolation
  (Cursor, Copilot): `salla-app-billing`, `salla-app-settings`, `salla-app-ui-builder`,
  `salla-embedded-app`.
- Documented the authoring standard (description triggers, gates + red-flags, progressive
  disclosure, changelog/version discipline) in `AGENTS.md`.

## [1.0.2] — 2026-06-22

### Changed

- Stepwise publication flow and the App Store presentation **builder** flow
  (`app_page_builder`), plus build-feedback hardening across skills (#23). Added the
  `salla-embedded-ui` skill and a consolidated `salla-docs` docs map.

## [1.0.1] — 2026-06-21

### Changed

- `salla-app-auth`: default to **Easy Mode**; flag Custom Mode's review-rejection risk
  (#21).
- Grounded skills in source-of-truth docs and corrected API facts across the kit (#20).
- Replaced external blog links with captured local references plus a link finder
  (`scripts/find-blog-links.sh`) (#18).

### Added

- SessionStart hook that injects the routing rule so any Salla task starts with
  `salla-app-expert`; tighter `salla-app-expert` routing (#17).

## [1.0.0] — 2026-06

### Added

- Initial release: skills covering the full Salla Partner app lifecycle (create, hook
  events, build UI, monetize, publish), a `salla-app-expert` master agent, an `audit`
  command, and the Salla Partners MCP wiring.
- Native multi-host packaging: Claude Code + Cursor (`.claude-plugin/`), vendor-neutral
  Codex target (`.plugin/`), single canonical `.agents/skills/` tree with no symlinks
  (CI-enforced).
- App Functions skill split into a router plus step skills (design, handler, validate,
  test, release) (#12).
