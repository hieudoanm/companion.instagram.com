# instagram.com — Product Specification

Product strategy · Functional requirements · Architecture · Data model ·
Delivery roadmap

> This document is the product-strategy source. The normative implementation set
> is [`00`–`12`](#normative-documents). Where this document and the numbered
> documents disagree on implementation detail, the numbered documents govern.

## Normative documents

| #   | Document                                                 | Governs                                                      |
| --- | -------------------------------------------------------- | ------------------------------------------------------------ |
| 00  | [`00-overview.md`](00-overview.md)                       | Product vision and scope                                     |
| 01  | [`01-requirements.md`](01-requirements.md)               | Functional/non-functional requirements                       |
| 02  | [`02-features.md`](02-features.md)                       | User-visible behaviour                                       |
| 03  | [`03-user-stories.md`](03-user-stories.md)               | User goals and acceptance scenarios                          |
| 04  | [`04-architecture.md`](04-architecture.md)               | Package boundaries, collection pipeline, site structure      |
| 05  | [`05-data-model.md`](05-data-model.md)                   | Media item model, filenames, storage keys                    |
| 06  | [`06-api-specification.md`](06-api-specification.md)     | Extension message contract, chrome.downloads, site routes    |
| 07  | [`07-ui-ux-design.md`](07-ui-ux-design.md)               | Popup, landing site UX, branding                             |
| 08  | [`08-tech-stack.md`](08-tech-stack.md)                   | Allowed technologies and dependency policy                   |
| 09  | [`09-testing-strategy.md`](09-testing-strategy.md)       | Test layers, fixtures, acceptance criteria                   |
| 10  | [`10-implementation-plan.md`](10-implementation-plan.md) | Phased delivery plan                                         |
| 11  | [`11-deployment.md`](11-deployment.md)                   | CI, releases, GitHub Pages, packaging                        |
| 12  | [`12-operations.md`](12-operations.md)                   | Operations: monitoring, security, rollback                   |

---

## 1. Product vision

An Instagram media downloader: a browser extension that saves images
**and videos** from instagram.com posts via the right-click context menu,
plus a static landing site with downloads and install instructions.

## 2. Target users

| Persona        | Primary need                        | Desired outcome                  |
| -------------- | ----------------------------------- | -------------------------------- |
| Instagram user | Save post media in full quality     | Right-click → file in Downloads  |
| Visitor        | Install the extension               | `/downloads` + install scripts   |

## 3. Scope and priorities

- **P0** — Image + video download via context menus (image, video, post,
  page scopes); MV2+MV3 builds; landing site.
- **P1** — Popup "download all media on page", canonical branding
  pipeline under `assets/`.

## 4. Functional requirements

See [`01-requirements.md`](01-requirements.md).

## 5. User journeys

### Journey A — Save a post

1. On instagram.com, right-click a post → "Download media in this post".
2. Every image/video in the carousel queues via `chrome.downloads` to
   `Instagram/<slug>/NN.<ext>`.

### Journey B — Save one video

1. Right-click a reel/video → "Download Instagram video".

## 6. Application surface

| Surface                   | Purpose                                  |
| ------------------------- | ---------------------------------------- |
| `packages/extensions/browsers` | MV2+MV3 extension: background, content, popup |
| `packages/landing`        | Next.js static site → GitHub Pages       |
| `assets/`                 | Canonical branding SVG/PNG + sync scripts|
| `scripts/`                | install.sh / install-local.sh            |

## 7. Technical architecture

See [`04-architecture.md`](04-architecture.md) and [`architecture.md`](architecture.md).

## 8. Current implementation status

Extension implemented (webpack dual build, context menus for image/video/
post scopes, Shadow-free content script, `chrome.downloads` flow);
landing deployed; canonical icons under `assets/branding` synced to both
packages; 26+6 tests pass.

## 9. Non-functional requirements

See [`01-requirements.md`](01-requirements.md).

## 10. Design and UX

See [`07-ui-ux-design.md`](07-ui-ux-design.md).

## 11. Testing strategy

See [`09-testing-strategy.md`](09-testing-strategy.md).

## 12. Deployment

See [`11-deployment.md`](11-deployment.md) and [`12-operations.md`](12-operations.md).

## 13. Contributing

See [`CONTRIBUTING.md`](../CONTRIBUTING.md) and [`AGENTS.md`](../AGENTS.md).

## 14. License

See [LICENSE](../LICENSE) (MIT).
