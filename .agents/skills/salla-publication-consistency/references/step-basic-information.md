# Step — Basic Information

Owner: **salla-publication-consistency** (this skill). Listing copy/logo is builder-owned (→
**salla-app-ui-builder**); everything else is set via `app_publish action=set
section=basic_information`.

## Data retrieval

Read current values from `app_publish action=get` → `publication.*`:

| Field                               | Path                                          | Notes                                                                                                                                                                                                                                                                                                |
| ----------------------------------- | --------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Short description `{ar,en}`         | `publication.short_description`               | 50–200 chars. Set here.                                                                                                                                                                                                                                                                              |
| Main category id                    | `publication.main_category_id`                | "App Theme"/"App Impact" id — `salla_reference action=categories` → `main_categories` (category type `app_impact`, one SHARED set for every app type — general, private, shipping, communication). NOT the app/shipping-specific category picked at create.                                          |
| Categories                          | `publication.categories`                      | array of ids from that same tool's `categories` list (category type `app`, always — not scoped by the app's own type). A separate list from both `main_categories` (`app_impact`) and the create-time `sub_categories` (`sub_app`/`sub_shipping`) tree — three independent lists, don't mix them up. |
| Video URL                           | `publication.video_url`                       | **REQUIRED** for completeness (readiness flags it when blank).                                                                                                                                                                                                                                       |
| Demo URL                            | `publication.demo_url`                        | optional.                                                                                                                                                                                                                                                                                            |
| Search terms                        | `publication.search_terms`                    | array of strings, max 20.                                                                                                                                                                                                                                                                            |
| Supported countries                 | `publication.supported_countries`             | array of country ids (`salla_reference action=countries`).                                                                                                                                                                                                                                           |
| Name `{ar,en}` · Description · Logo | `publication.name` / `.description` / `.logo` | **builder-owned** — author via `app_page_builder` (→ salla-app-ui-builder), not `set`.                                                                                                                                                                                                               |

**Educational/demo video:** `video_url` is required. If the partner has no video, route them to
the prep guide: **https://salla.dev/tutorial/educational-video-guidelines-apps-ar/** — ask first;
on skip, use a clearly-marked placeholder and tell them to replace it in the Portal before submit.

## Submission schema

Server rules (`PublicationSectionRequest`, section `basic_information`):

| Field                 | Type / rule                                                                                                                                                  |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `short_description`   | `{ar,en}`, string, **50–200** chars                                                                                                                          |
| `main_category_id`    | integer — an "App Theme"/"App Impact" id (`salla_reference action=categories` → `main_categories`, category type `app_impact`)                               |
| `categories`          | integer[] — from that same tool's `categories` list (category type `app`) — NOT sub-ids of `main_category_id` and NOT the create-time `sub_category_id` tree |
| `video_url`           | URL, max 255 — **required for completeness**                                                                                                                 |
| `demo_url`            | URL, max 255 — optional                                                                                                                                      |
| `search_terms`        | string[] — **max 20** items, optional                                                                                                                        |
| `supported_countries` | integer[] — country ids (`salla_reference action=countries`); pass `[]` to support ALL countries (don't enumerate every one)                                 |

Builder-owned (NOT set here): `name`, `description`, `logo` → `app_page_builder` (**salla-app-ui-builder**).

## How to submit

```jsonc
// app_publish action=set
{
  "section": "basic_information",
  "short_description": {
    "ar": "إدارة الشحنات تلقائياً",
    "en": "Automate your shipments",
  },
  "main_category_id": 1,
  "categories": [4],
  "video_url": "https://youtu.be/9bZkp7q19f0",
  "supported_countries": [1617628556],
}
```

A 422 here lists the offending field(s) — fix and `set` again. Then `app_publish action=readiness`.
