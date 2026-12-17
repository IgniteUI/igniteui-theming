# Design note: `skeleton` theme

| | |
|---|---|
| **Author / reviewer** | `{@adrianptrv}` |
| **Tracking issue** | Component PR: [IgniteUI/igniteui-webcomponents#2205](https://github.com/IgniteUI/igniteui-webcomponents/pull/2205)  |
| **Figma handoff** | [Skeleton](https://www.figma.com/design/uWH93MNYwYt2mPBEx5hkQb/Skeleton) |
| **Status** | Implemented (PRs in review) |
| **Target release** | theming `{30.5.0}` · Angular `{n/a}` · WC `{7.6.0}` · React `{x.y}` · Blazor `{x.y}` |

| Revision | Date | Change |
|---|---|---|
| 1 | 2026-12-04 | Design agreed |
| 2 | 2026-12-04 | Implemented. Each section now describes what was built; "Changed during implementation" lists what differs from revision 1 and why |

> [!NOTE]
> **How to read this note.** Each section describes the theme as it is now. When something changed from the agreed
> plan, the section ends with a **Changed during implementation** table (plan, now, why). The "Plan" column keeps the
> agreed values of revision 1.

## Summary

`igc-skeleton` has its own theme, `skeleton-theme()`, with 2 tokens. `shape-color` is primary; `border-radius` is
the radius of the shapes whose source element has no radius of its own (text lines, plain elements). There are schemas
for Material, Bootstrap, Fluent and Indigo in light and dark, a Tailwind utility for `shape-color`, MCP metadata, and
the WC component reads the theme through `addThemingController`. The theme is modelled on `divider`: no derivations,
the same color in every design system.


> [!NOTE]
> **Where the values come from.** The shape colors and border radius were read through the Figma MCP from the
> "Theme values" table of each design system page (Material, Fluent, Bootstrap, Indigo) and from the Figma variables
> those tables use (`Grays/Light/grays.300`, `Grays/Dark/grays.100`). The animation values come from the Material
> "Animation values" board, which says they are the same in every theme. No value is missing.

---

## 1. Tokens and parameters

The skeleton draws flat shapes with one fill. `shape-color` is the only color, so it is the primary token. Nothing
derives from it: the component has no states, borders or text.

**Primary tokens:** `shape-color`, in every design system. It is in bold in the table.

| Token | What it styles | Where it's used (state / specific theme) | If not set, derives from |
|---|---|---|---|
| **`shape-color`** | background of every `shape` part | while `loading`; all design systems | primary |
| `border-radius` | corners of a shape whose source element has no radius (text lines, plain boxes) | while `loading`; all design systems | - |

The names follow the component's existing public API: the WC component already documents
`--ig-skeleton-shape-color`, which is exactly the CSS variable `tokens()` emits for `shape-color`. `border-radius`
is the name every other theme uses for a radius token (avatar, card, chip…); it replaces the component's unprefixed
`--border-radius` variable (decided in section 7).

**Which shapes use `border-radius`.** The component measures the radius of each element it covers (also of a shadow
part that covers it, such as the base of an avatar or a button) and writes it inline on that shape, so those shapes
keep their own corners: a circle avatar stays a circle. Only the shapes with no radius of their own (text lines, plain
boxes, the image at the top of a card) get no inline radius and take the token. The token replaced the WC fallback
that was the same in every theme, `border-radius(rem(6px), $max: rem(24px))` (Svilen's design review, item 5).


### Renamed or removed tokens

None, this is a new theme.

## 2. Derived values

None. The theme has one color token and no state tokens, like `divider-theme`, whose Sassdoc says "This theme has no
automatic token derivation. All tokens are independent." The skeleton theme function will say the same.

| Token | Derived from | How | Why |
|---|---|---|---|
| - | - | - | - |

## 3. Values from Figma

### 3.1. Schemas

#### `$light-skeleton` (shared)

| Token | Value | Same in |
|---|---|---|
| `shape-color` | `color: ('gray', 300)` | Material, Fluent, Bootstrap, Indigo (Figma `Grays/Light/grays.300`) |
| `border-radius` | `border-radius: (rem(4px), rem(0), rem(24px))` | Material, Bootstrap |

`$dark-base-skeleton` sets `shape-color: (color: ('gray', 100))` for every design system (Figma
`Grays/Dark/grays.100`). The dark palettes are generated from a light gray, so `('gray', 100)` resolves to the dark
shade Figma shows (`#424242` Material and Fluent, `#3B4249` Bootstrap, `#3B3D47` Indigo). Divider's dark Indigo
schema uses the same reference.

Every radius token in the schemas is written as `border-radius: (default, min, max)`. The function returns
`clamp(min, var(--ig-radius-factor, default / max) * max, max)`, so without `--ig-radius-factor` the result is the
Figma value. `--ig-radius-factor` is set only when an app calls `theme()` with `$roundness` (0 to 1); then every
component scales together, from `min` at 0 to `max` at 1. The theme always emits the token, so the WC component needs
no fallback radius anymore: the range moves from the WC fallback into the schema. The planned `0` to `24px` keeps the
range the fallback had and matches the card schema. Decided in section 7.

#### Material: `$material-skeleton` / `$dark-material-skeleton`

No own values: extends `$light-skeleton` (radius `4px`) and, in dark, `$dark-base-skeleton`.

| Token | Light | Dark | Why |
|---|---|---|---|
| - | - | - | - |

#### Bootstrap: `$bootstrap-skeleton` / `$dark-bootstrap-skeleton`

No own values: extends `$light-skeleton` (radius `4px`) and, in dark, `$dark-base-skeleton`.

| Token | Light | Dark | Why |
|---|---|---|---|
| - | - | - | - |

#### Fluent: `$fluent-skeleton` / `$dark-fluent-skeleton`

| Token | Light | Dark | Why |
|---|---|---|---|
| `border-radius` | `border-radius: (rem(2px), rem(0), rem(24px))` | | Figma: `2px` in Fluent |

#### Indigo: `$indigo-skeleton` / `$dark-indigo-skeleton`

| Token | Light | Dark | Why |
|---|---|---|---|
| `border-radius` | `border-radius: (rem(6px), rem(0), rem(24px))` | | Figma: `6px` in Indigo |

### 3.2. Layout and spacing values (not tokens)

These are in the WC component (`themes/skeleton.base.scss`) and match the handoff. Only the `breathe` scale changed
during the work (see the table below).

| Element | What | Value | Differs in |
|---|---|---|---|
| shape | `breathe` animation (default) | opacity `0.6 → 1 → 0.6`, scale `1/1.02 → 1 → 1/1.02`, `1.5s ease-in-out infinite` | none ("default in all themes") |
| shape | `wave` animation | translateY `0 → -6px → 0`, `1s ease-in-out infinite`, delay `+0.1s` per shape, restarts after 10 shapes | none |
| shape | `none` | no motion | none |
| content | reveal after loading | `600ms ease-out` fade in (the WC code also moves it up from `8px`, not shown in Figma) | none |
| shape | radius | the source element's own radius; otherwise the `border-radius` token | per design system (3.1) |
| component | background | none: no overlay and no background behind the shapes, in light and dark | none |
| shape | reduced motion | no animation with `prefers-reduced-motion: reduce` | none |

**Changed during implementation:**

| Plan | Now | Why |
|---|---|---|
| `breathe` scale `1 → 1.02 → 1` | `1/1.02 → 1 → 1/1.02` (`math.div(1, 1.02)`): the same growth, with the peak at the size of the element | at `1.02` the widest shapes went past the edge of the shape layer at the peak, and the layer cut them flat |

There are no size-dependent values: the shapes take their size from the content, so no `sizable()` or `pad()`.
The handoff's "Layout and spacing (reference only)" board (item spacing 16px and 8px in the form, inputs and content
examples) only measures the example compositions; its note says it is not for implementation, because the skeleton
takes its spacing from the component it covers.

## 4. Forced colors, RTL and other reminders for implementation

**Forced colors (`@media (forced-colors: active)`), check for:**

- [x] **Focus disappears.** Not applicable: the skeleton isn't focusable, and the content is inert while loading.
- [x] **States only differ by color.** Not applicable: no states.
- [x] **Background-only shapes vanish.** The shapes are drawn only with `background-color`, which forced colors
  replaces with `Canvas`, so every shape would disappear. `shared/skeleton.common.scss` gives `[part~='shape']` a
  `rem(1px) solid transparent` border in `@media (forced-colors: active)`, which the browser draws in the text color.
  The shapes are `border-box`, so the border doesn't change their size.
- [x] **Icons and SVGs.** Not applicable: the shapes are plain `div`s.
- [x] **Disabled.** Not applicable.
- [x] **Links and actions.** Not applicable.
- [ ] **Shapes are still visible as a loading placeholder** in forced colors, with each animation. Waits for the
  browser check with the packed theming build (section 8).

**Found during implementation:** nothing so far; the browser check is still open.

**RTL, check for:**

- [x] Only logical properties in the new theme rules (the shape layer is positioned from measured `left`/`top`
  values, which the component already mirrors with `MOTION_ROOM` on the correct side)
- [x] Directional icons mirror: not applicable
- [x] `translateX` / transforms: `wave` uses `translateY` and `breathe` a uniform scale, so nothing flips
- [x] `text-align: start`: not applicable

**Found during implementation:** nothing; the new rules (fill, radius, forced-colors border) have no direction.

**MCP**

- [x] `skeleton` added to `packages/mcp/src/knowledge/component-metadata.ts`, after `select`/before `slider`
  alphabetically, with `angular: null` (no Angular skeleton, section 7), `webcomponents:
  "igc-skeleton"`, `react: "IgrSkeleton"`, `blazor: "IgbSkeleton"`, aliases such as `placeholder`, `loading
  placeholder`, `shimmer`.

## 5. Tailwind

**Where the entry goes:** `tailwind/utilities/_common.scss`, after Select and before Snackbar, because all four design
systems need the classes.

**The entry:**

```scss
// Skeleton
@include tailwind-theme($component: skeleton, $props: (shape-color));
```

**Sample:** a `tailwind-styling` sample for WC, React and Blazor that sets
`![--ig-skeleton-shape-color:var(--ig-primary-100)]`.

## 6. Platform impact

| Platform | What we will change | Samples | Docs | Owner |
|---|---|---|---|---|
| Theming | `components/skeleton/_skeleton-theme.scss` and its `@forward`; `schemas/components/light/_skeleton.scss` and `dark/_skeleton.scss`; entries in both schema `_index.scss` files; Tailwind entry; MCP metadata; Sassdoc | - | Sassdoc | `{@owner}` |
| Angular | Nothing, there is no Angular component | - | - | - |
| Web Components | `themes/light/`, `themes/dark/` and `themes.ts` in the divider/breadcrumbs layout; no `shared/skeleton.<ds>.scss` files (every design system uses the same rules), so `material: materialLight` etc.; `shared/skeleton.common.scss` reads `shape-color` and `border-radius` with `var-get` instead of the hard-coded `color(gray, 300)` and `--border-radius`; the radius rule moves from `skeleton.base.scss` to the common file and `--_fallback-radius` is removed; forced-colors rule; `addThemingController(this, all)`; JSDoc `@cssproperty` lines; `spec.md` (revision row, "Customizing the colors", CSS custom properties table); stories show the tokens | stories | `spec.md` | `{@owner}` |
| React | Nothing beyond the generated wrapper | tailwind-styling, styling | styling topic | `{@owner}` |
| Blazor | Nothing beyond the generated wrapper | tailwind-styling, styling | styling topic | `{@owner}` |

**Changed during implementation:**

| Plan | Now | Why |
|---|---|---|
| The unprefixed `--border-radius` goes away | `--ig-skeleton-border-radius` is the documented property; the host still sets `--border-radius` (and `--shape-color`) to `var(--ig-skeleton-*, <schema value>)` | `css-vars-from-theme` writes these local variables on `:host` in every themed component; the common styles read them with `var-get` |
| Stories show the tokens | the existing Styling story uses `--ig-skeleton-border-radius` instead of `--border-radius` | it already showed both tokens; no new story needed |
| Not listed | `public-api.json` and `api-reference/igc-skeleton.md` regenerated with `npm run public-api:update` | the `@cssproperty` JSDoc changed, and `npm run check` compares both |


## 7. Decisions and open questions

**Decided:**

| Question | Decision |
|---|---|
| Is there an Angular skeleton? | No. Angular is `n/a` (header); the MCP metadata gets `angular: null`. |
| Token name for the fill | `shape-color`: it keeps the already documented `--ig-skeleton-shape-color` and says what it colors. |
| The unprefixed `--border-radius` variable in the WC component | Replaced by the `border-radius` token (`--ig-skeleton-border-radius`). The component isn't released, so nothing breaks, and no other themed component reads an unprefixed `--border-radius`. |
| Forced colors: how the shapes stay visible | A `1px solid transparent` border on `[part~='shape']`, the pattern the other components use. Revisit `GrayText` fill only if the browser check shows the shapes look like content boxes. |
| Radius range of `border-radius` | `0` to `24px` in every design system, the range the WC fallback had and the card uses. |

**Left for later:**

| Question | Notes | Who decides |
|---|---|---|
| Tailwind sample | the `tailwind-styling` samples for WC, React and Blazor (section 5) aren't written; they live in the samples repos | `{@owner}` |

## 8. Verification

- [x] Theming: `npm run build`, stylelint, prettier on the changed scss files, `lint:sassdoc` and the tests (1575)
  pass. Prettier flags `component-metadata.ts`, but it did before this change too.
- [x] Theming: `skeleton-theme()` compiled for each design system, light and dark, and with only `$shape-color`:
  gray 300 light, gray 100 dark; radius 4px Material and Bootstrap, 2px Fluent, 6px Indigo, 0 to 24px with
  `--ig-radius-factor`.
- [x] WC, compiled against the local theming source: `check-types`, `check-stories`, `check-aliases`, oxlint, oxfmt,
  stylelint and the skeleton tests (72) pass.
- [ ] WC with the packed theming build installed: `npm run build:styles`, the full test run, every story in the four
  design systems, light and dark, and forced colors.
