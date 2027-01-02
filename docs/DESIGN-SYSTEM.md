# Gamepad Hub Homepage V2 — design system

Рабочая комбинация Homepage V2: **Prototype D / Surface E / Technical Blue / Editorial**.
Документ описывает правила, которые должны переноситься на остальные разделы Gamepad Hub.

## Палитра и семантика

| Роль | Значение |
| --- | --- |
| Page background | `#0E1115` |
| Header / footer bar | `#0B0D10` |
| Default surface | `#151A20` |
| Raised surface | `#1D242B` |
| Technical panel / field | `#11171C` / `#0B0D10` |
| Primary text | `#F3F5F7` |
| Secondary text | `#B7C1CC` |
| Helper text | `#8B98A6` |
| Technical rule | `#738391` |
| Brand accent | `#38BDF8` |
| Text on accent | `#08141C` |

Blue is the single active accent. It marks actions, focus, active states and signal values;
it is not used as a decorative glow. Success, warning and error colors are reserved for
explicit state messaging.

## Typography

- **Russo One** — large presentation headings and model titles.
- **Golos Text** — interface, navigation, ordinary copy, model/manufacturer names,
  technology names and explanatory text.
- **JetBrains Mono** — explicitly technical values: polling rate with units, axis
  coordinates, percentages, dead-zone numbers, linearity, article/version identifiers
  and technical counters.
- Do not apply mono to a whole definition row when only one fragment is numeric. Mark
  the numeric fragment in the data model and render it as `.is-technical`.
- Mobile targets: H1 `clamp(30px, 8.8vw, 38px)`, model title
  `clamp(36px, 10vw, 44px)`, H2 `clamp(22px, 6vw, 28px)`, body/UI `16px`.

## Surfaces and marks

Surface E uses one continuous asphalt texture at low opacity with sparse, edge-cropped
ProStreet marks. Marks remain behind content, never cover product photography or controls,
and are reduced/removed on narrow screens. Asphalt is a material cue, not a card fill;
avoid gradients, glass effects, glow and extra shadows.

## Grid and responsive behavior

- Mobile-first layout: 4 columns, then 8 columns at `768px`, and 12 columns at `1200px`.
- Content container is capped at `1440px`; gutters use the 4/8px spacing rhythm.
- Preserve 44px minimum touch targets and visible keyboard focus.
- In low-height landscape, keep the first-screen hero compact: H1 32px and lead 16px.
- Prevent horizontal overflow; media is contained or cropped deliberately.

## Accessibility

- Keep semantic headings, landmarks, labels, live statuses and bilingual accessible names.
- RU and EN content must remain synchronized without mixing languages in one UI state.
- Preserve keyboard navigation, Escape behavior and focus return for menus/search.
- Respect `prefers-reduced-motion`; animation is supplementary and never required to read
  or operate the page.
- Maintain readable contrast for primary/secondary text and a 2px visible focus outline.
