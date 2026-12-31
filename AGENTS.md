# AGENTS.md — Salla Partners Agent Kit

Guidance for any AI agent working in (or installed from) this repository.

## What this is

Skills for the products Salla partners work with: **Salla apps** end to end — create, hook
events, build UI, monetize, publish — **Twilight themes** and **ready stores** (separate
products), and **affiliate marketing** (the partner as a marketer, also separate). Designed to
pair with the **Salla Partners MCP** action tools (a private remote server — connect over HTTP per
`docs/getting-started.md`).

## Routing (this file is the ambient master router)

When this repo sits in your workspace, these rules ARE the router — load the matching
skill before acting. On platforms that install the skills instead, the same routing
lives in the `salla-app-expert` skill (and, on Claude Code, the `salla-app-expert`
agent). One routing brain, three surfaces — keep them in sync.

**First, pick the product.** Salla partners work with four different things:

- **Salla app** — reacts to store events: auth mode, webhooks / App Functions / snippets, App
  Settings, embedded UI, billing, the App Store listing (`app_publish`). → the app table below.
- **Twilight theme** — a GitHub repository of Twilight templates that renders a storefront. It is
  **not an app**: no OAuth, no install webhooks, no App Settings, and it is published from the
  Partners Portal, never with `app_publish`. → `salla-theme-builder` directly; the app decisions
  and routes below don't apply.
- **Ready store** — a finished Salla store the partner builds in the merchant dashboard and sells
  on the ready-stores marketplace (`salla_ready_stores`). It is **not an app and not a theme**:
  the MCP manages only the listing. → `salla-ready-store` directly; the app decisions and routes
  below don't apply.
- **Affiliate marketing** — the partner acting as a **marketer**: earnings, commissions, affiliate
  links and referral orders, finding a program to promote (`salla_affiliate_*`). It is **not an
  app** and not a theme: no OAuth, no webhooks, no publication. → `salla-affiliate-marketing`
  directly; the app decisions and routes below don't apply. A merchant running their own
  affiliate program is the merchant dashboard, not this kit.

An app listing's "App Theme" / "App Impact" category is app publication, not a Twilight theme →
`salla-publication-consistency`.

**Salla app routes:**

| Intent                                                        | Skill                           |
| ------------------------------------------------------------- | ------------------------------- |
| Broad / unsure                                                | `salla-app-expert`              |
| Create / configure / publish an app end to end                | `salla-app-builder`             |
| OAuth, tokens, refresh, Easy vs Custom mode, token mutex      | `salla-app-auth`                |
| Webhook transport (register, verify, idempotency)             | `salla-webhooks`                |
| Install / trial / subscription events                         | `salla-app-lifecycle`           |
| Serverless handlers on Salla triggers                         | `salla-app-functions`           |
| Storefront JS / e-commerce events                             | `salla-snippets`                |
| Legacy HTML/Twig snippet → pure-JS conversion                 | `salla-snippets-migration`      |
| Dashboard iframe — SDK boot, page registration, auth wiring   | `salla-embedded-app`            |
| Public App-Store view / builder blocks                        | `salla-app-ui-builder`          |
| Merchant settings                                             | `salla-app-settings`            |
| Plans, addons, entitlements, balance, plan/subscription state | `salla-app-billing`             |
| Post-install setup / onboarding steps                         | `salla-app-builder`             |
| Addon billing lifecycle (activation, renewal, entitlement)    | `salla-addon-purchase`          |
| In-app addon purchase UX (embedded flow)                      | `salla-addon-purchase-embedded` |
| Charge a dynamic / usage-based amount (credits, top-ups)      | `salla-checkout-sdk-purchase`   |
| SMS / WhatsApp / email apps                                   | `salla-communication-app`       |
| Carriers, shipments, labels                                   | `salla-shipping-app`            |
| Direct Admin API calls                                        | `salla-api-core`                |
| Native UI — storefront (store)                                | `salla-storefront-ui`           |
| Dashboard iframe — ANY visible UI drawn in the iframe         | `salla-embedded-ui`             |
| Test the app on a demo store                                  | `salla-live-testing`            |
| Pre-submit publication consistency                            | `salla-publication-consistency` |
| Find the right doc / API schema                               | `salla-docs`                    |

- **The hookable rule** (how behavior attaches to the platform): shopper's browser →
  snippet (`salla-snippets`); an App Function trigger exists → App Function
  (`salla-app-functions`, preferred); otherwise → webhook (`salla-webhooks`).
- **Act through the MCP** when connected (`salla_apps`, `salla_events`, …) instead of
  hand-writing Portal HTTP calls. Connection guide: `docs/getting-started.md`.
- **Finding docs**: use the `salla-docs` skill — scoped public docs entry points on
  docs.salla.dev. Don't read `docs.salla.dev/llms.txt` wholesale; most of it is not app
  development.

## Repository layout

- `.agents/skills/` — the **single canonical skill tree** (Agent Skills standard:
  `SKILL.md` + `references/`). Real directories, **no symlinks**. GitHub Copilot discovers
  it natively; every host manifest below points at it. Never commit a per-host mirror.
- `.claude-plugin/plugin.json` — manifest for **Claude Code _and_ Cursor** (Cursor's CLI
  install reuses `~/.claude/plugins`); `"skills": "./.agents/skills/"` adds the canonical
  tree to the scan. `.claude-plugin/marketplace.json` — marketplace index.
- `.plugin/plugin.json` — **vendor-neutral, write-once** (`"skills"` + `"mcpServers"`). The
  `plugins` CLI translates it to `.codex-plugin/` for Codex (and any future CLI target) at
  install — so there's no committed `.codex-plugin/` or `.cursor-plugin/`.
- `.mcp.json` — the Salla Partners MCP server (`https://partners.mcp.salla.dev`), shared by
  all hosts (Claude/Codex auto-load it from the plugin root).
- `gemini-extension.json` — **Gemini CLI** manifest: `contextFileName: "AGENTS.md"` loads
  this router at session start, and `mcpServers` inlines the Salla MCP (Gemini's `httpUrl`
  field). Skills come from the auto-discovered `.agents/skills/` tree.
- `.hermes-plugin/` — **Hermes** plugin: `plugin.yaml` (`provides_skills:` for all 30
  skills + MCP wiring), `install.sh` (clones the repo and symlinks `.hermes-plugin/` next
  to `.agents/skills/` in `~/.hermes/` at install time), and `__init__.py` (registers the
  canonical skill tree). No CLI passthrough — partners act through the MCP.
- `agents/`, `commands/` — the master agent + audit command (Claude Code plugin components).
- `hooks/` — three flow hooks, all wired through the polyglot `run-hook.cmd` and
  registered per host in `hooks.json` (Claude), `hooks-codex.json` (Codex),
  `hooks-cursor.json` (Cursor, camelCase keys). All three swallow errors, always exit 0,
  and emit the host's continue/no-op shape. Gemini has no command hooks — it primes the
  router via `contextFileName: AGENTS.md` (this file); Hermes carries it in each
  `SKILL.md`. The hooks:
  - **SessionStart** (`session-start` / `session-start-codex`) injects the routing rule
    in `hooks/session-start-context.md` so any Salla app task starts with
    `salla-app-expert` before generic brainstorming/planning, Twilight theme tasks go
    straight to `salla-theme-builder`, and affiliate marketing tasks go straight to
    `salla-affiliate-marketing`.
  - **UserPromptSubmit** (`prompt-router-nudge`) — once per context window, on the first
    Salla-intent prompt, emits the same skill directive the Vercel hooks use
    (`You must run the Skill(salla-app-expert) tool.`; Cursor `Load the /salla-app-expert skill.`) —
    or, for a Twilight theme prompt, the same directive for `salla-theme-builder`, and for an
    affiliate marketing prompt, for `salla-affiliate-marketing`.
    SessionStart clears the marker so it re-arms after a clear/compaction; else no-op.
  - **PreToolUse** (`pretool-skill-inject`, matcher `mcp__salla-partners__.*`) maps each Salla
    MCP tool to its owning skill and emits the same Vercel-style load directive
    (`You must run the Skill(<skill>) tool.` / `Load the /<skill> skill.`), deduped once per
    (session, tool); no-op on any non-Salla tool. For `salla_snippets` `create`/`update`
    specifically, it also content-sniffs the payload for HTML tags or a `{{namespace.key}}`
    token and, if found, points at `salla-snippets-migration` instead of `salla-snippets`.
    `scripts/test-pretool-skill-inject.sh` (`npm run test:hooks`, run in CI) tests every mapping —
    add a row there when you map a new tool.
- **No `.cursor/skills` or `.github/skills` symlinks** — tracked in-tree symlinks crash the
  Codex/Cursor installers (`fs.cp` → `ERR_FS_CP_EINVAL`). CI enforces this via
  `scripts/check-no-symlinks.sh`; skills live only in `.agents/skills/`.
- Each manifest's fields are documented against its host's source (Claude Code docs; the
  open-plugin/`plugins` CLI for Codex & Cursor) in **`docs/plugin-manifests.md`**.

## Editing rules

- Skill `description` frontmatter is the routing interface — keep it ≤80 words,
  self-routing, with an explicit `Use when…` trigger and hand-offs to other skills. No
  keyword dumps.
- One owner per topic: lifecycle events → `salla-app-lifecycle`; settings →
  `salla-app-settings`; webhook transport → `salla-webhooks`. Route, don't duplicate.
- Number steps; end each critical step with a `Gate:`, and defend the gates with a
  **Red Flags** table ("tempting thought → why it's wrong"); a skill with no gates (pure
  reference) has none. Push heavy code/payloads/tables into the skill's `references/` sidecar
  and point at it from the step.
- New or changed skills: follow **`docs/skill-anatomy.md`**, run the review in
  **`docs/skill-review.md`** before committing or opening a PR (every check passes), add a
  `CHANGELOG.md` entry, and
  bump the version in **all five** manifests — `package.json`, `.claude-plugin/plugin.json`,
  `.plugin/plugin.json`, `.hermes-plugin/plugin.yaml`, `gemini-extension.json` (the validator
  fails on any mismatch).
- Format Markdown with Prettier before committing: `pnpx prettier . --write`.
