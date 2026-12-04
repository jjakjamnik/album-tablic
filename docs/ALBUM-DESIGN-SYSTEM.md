# Album Tablic — unified visual system

## Purpose

This document records the visual-system rebuild started on 2026-12-04.
The design system is presentation-only. It must not change authentication,
Supabase data, collection ownership, plate generation, navigation, messaging,
friend permissions, scanner processing, or other application behavior.

## One theme across the whole application

The selected theme is stored as `albumTablicTheme` and resolved by
`js/core/theme.js`. Supported visual themes are:

- `light`
- `dark`
- `night`
- `pink`

The effective theme is exposed as `data-album-theme` on the document and body.
All application views must use the same theme tokens. Country identity belongs
in flags and registration-plate artwork, not in the page paper or section
heading colors.

## Current visual entry points

| View | Entry point | Existing layout stylesheet(s) | Unified theme layer |
|---|---|---|---|
| Home / sign-in | `index.html` | `css/pages/index.css` | `css/base/album-design-system.css` |
| Main album / country spreads / statistics | `album.html` | `css/base/style.css`, `css/components/paper.css`, `css/pages/album.css` | `css/base/album-design-system.css` |
| Community / friends / shared collection view | `friends/index.html` | `css/pages/friends.css` | `css/base/album-design-system.css` |
| Private chat / mailbox | `messages/index.html` | `css/pages/messages.css` | `css/base/album-design-system.css` |
| Plate scanner | `scan.html` | `css/pages/scan.css` | `css/base/album-design-system.css` |
| Help / FAQ | `help.html` | `css/pages/help.css` | `css/base/album-design-system.css` |

Plate artwork remains owned by the plate system and is intentionally not themed
by the album surface system.

## Rebuild strategy

1. Preserve the existing working application and create a recoverable baseline.
2. Establish one theme-token and component layer, loaded after legacy view CSS.
3. Bring every view (including community and private conversations) under that
   same layer.
4. Verify the four themes on desktop and mobile, then consolidate/remove legacy
   duplicate visual rules in small reviewed steps.
5. Rework the album book surface only after the common design system is stable.

The first foundation stylesheet intentionally sits above legacy layout CSS.
It does not delete old styles yet: this avoids breaking responsive layout,
interactive controls, page-turn behavior, or specialist components before
their dependencies are mapped and visually verified.

## Album surface rules

- Every country page uses the same theme-colored paper.
- Country flags and registration-plate graphics remain unchanged.
- Country headers, typography, borders, controls, page edges, and spine use
  the active theme rather than country-specific color overrides.
- Paper is represented by layered low-contrast gradients and fiber texture.
- The desktop spread retains two pages and a central spine; existing mobile
  one-page behavior remains owned by the album layout.

## Cross-view rules

- Community cards, friend rows, online indicators, filters, and actions use the
  active theme.
- Chat and mailbox tabs, conversation list, message bubbles, composer, and
  unread indicators use the active theme.
- Home/sign-in, scanner, FAQ, and account-settings dialog share the same
  surfaces, typography, borders, inputs, and focus states.
- Functional states (disabled, active, error, success, unread, online/offline)
  remain distinguishable and accessible.

## Validation still required

The repository checks can validate links, cache entries, and static structure,
but cannot prove visual correctness. A human browser pass is still required
for all four themes on desktop and mobile, especially:

- country pages with different historic color overrides;
- front matter, statistics, and special collection pages;
- community and shared-friend collection view;
- chat and mailbox, including selected conversations and message bubbles;
- scanner controls and result form;
- account settings and theme switching.

Do not declare the visual rebuild complete until those checks have been done.
