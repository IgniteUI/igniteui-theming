# Design note: `copy-to-clipboard` theme

| | |
|---|---|
| **Author / reviewer** | `@adrianptrv` |
| **Tracking issue** | Component PR: [IgniteUI/igniteui-webcomponents#2144](https://github.com/IgniteUI/igniteui-webcomponents/pull/2144) · theming issue: n/a |
| **Theme PRs** | [IgniteUI/igniteui-theming#692](https://github.com/IgniteUI/igniteui-theming/pull/692) · [IgniteUI/igniteui-webcomponents#2678](https://github.com/IgniteUI/igniteui-webcomponents/pull/2678) |
| **Figma handoff** | [Copy to Clipboard Handoff](https://www.figma.com/design/HVB0OFVKUTG8wEpk1bv9F3/Copy-to-Clipboard-Handoff) |
| **Status** | Implemented (PRs in review) |
| **Target release** | theming `30.5.0` · Angular n/a (no Angular component) · WC `7.6.0` · React, Blazor: generated wrappers |

| Revision | Date | Change |
|---|---|---|
| 1 | 2026-11-26 | Design agreed |
| 2 | 2026-12-03 | Implemented. Each section now describes what shipped; "Changed during implementation" lists what differs from revision 1 and why |
| 3 | 2026-12-04 | Review on #692: the status tokens default to the idle tokens; `border-radius`, `size` and `default-size` removed |
| 4 | 2026-12-08 | Review on #2144: the icon button paints the states with the tokens, the status is a token swap; `error` icon for the error status; focus keeps its look on hover and press during a status  |

> [!NOTE]
> **How to read this note.** Each section describes the theme as it is now. When something changed from the agreed
> plan, the section ends with a **Changed during implementation** table (plan, now, why). The "Plan" column keeps the
> agreed values of revision 1.

## Summary

`igc-copy-to-clipboard` has its own theme, `copy-to-clipboard-theme()`, so it doesn't depend on the icon-button
themes. The theme has 21 tokens. The copy button looks like a contained icon button in Material and like an outlined
one in Fluent, Bootstrap and Indigo, so each design system uses that icon button type's token names and derivations:
the primary token is `background` in Material and `foreground` in the others. Schemas cover the four design systems
in light and dark with the Figma values. Web Components applies the theme to the inner `igc-icon-button`, and a
Tailwind entry and MCP metadata are added.

**Not part of this work:** a tooltip and a disabled state (see section 7), the "Custom Trigger" boards (a slotted
text button), an Angular implementation.

> [!NOTE]
> **Where the values come from.** All theme token values were read from the Figma layers through the
> Figma MCP. 
---

## 1. Tokens and parameters

**Primary tokens:** `background` in Material, `foreground` in Fluent, Bootstrap and Indigo. They are in bold below.

| Token | What it styles | Where it's used (state / design system) | If not set, derives from |
|---|---|---|---|
| **`foreground`** | icon color | idle | primary in Fluent, Bootstrap, Indigo; `background` in Material |
| **`background`** | button background | idle | primary in Material; not derived in the others |
| `border-color` | button border | Fluent: every state; Bootstrap: idle; Indigo: idle and focus | `foreground` |
| `hover-background` | button background | :hover | `background` (Material), `foreground` (others) |
| `hover-foreground` | icon color | :hover | `hover-background` (Material, Bootstrap), `foreground` (Fluent, Indigo) |
| `focus-background` | button background | :focus-visible | `background` (Material), `foreground` (Bootstrap) |
| `focus-foreground` | icon color | :focus-visible | `focus-background` (Material, Bootstrap), `foreground` (Fluent, Indigo) |
| `focus-border-color` | Fluent: inner border on focus; Indigo: focus ring | :focus-visible; Fluent, Indigo | `foreground` |
| `focus-hover-background` | button background | :focus-visible:hover | `focus-background` (Material, Bootstrap), `hover-background` (Fluent) |
| `focus-hover-foreground` | icon color | :focus-visible:hover | `focus-hover-background` (Material, Bootstrap), `foreground` (Fluent), `hover-foreground` (Indigo) |
| `active-background` | button background | :active (pressed) | `background` (Material), `foreground` (Fluent, Bootstrap) |
| `active-foreground` | icon color | :active | `active-background` (Material, Bootstrap), `foreground` (Fluent), `hover-foreground` (Indigo) |
| `focus-active-background` | button background | :focus-visible:active | `active-background` |
| `focus-active-foreground` | icon color | :focus-visible:active | `active-foreground` |
| `shadow-color` | focus ring | :focus-visible; Bootstrap | `focus-background` |
| `success-background`, `error-background` | button background | :state(ig-success), :state(ig-error) | `background` |
| `success-foreground`, `error-foreground` | icon color | :state(ig-success), :state(ig-error) | `foreground` |
| `success-border-color`, `error-border-color` | button border | :state(ig-success), :state(ig-error); Fluent, Bootstrap, Indigo | `border-color` |

The names are the icon button's (`active-*` for pressed, `shadow-color` for the Bootstrap ring, `focus-border-color`
for the Fluent inner border and the Indigo ring), so users who know the icon button recognize them. `focus-active-*`
and the status tokens are new: the handoff gives "Focused & Pressed" its own value, and the icon button has no status.
The theme has no size or radius tokens: the inner icon button keeps its own, which match the handoff.

### Renamed or removed tokens

None. This is a new component.

**Changed during implementation:**

| Plan | Now | Why |
|---|---|---|
| 25 tokens, with `hover-border-color` and `active-border-color` | 23 tokens; the border is one `border-color`, as on the outlined icon button | design review: match the icon button, whose state borders are `border-color` |
| `foreground` is the only primary token | `background` in Material, `foreground` in the others | Material looks like the contained icon button, whose primary token is `background` |
| `shadow-color` is the ring in Bootstrap and Indigo; Indigo `focus-border-color` is the border on focus | `shadow-color` in Bootstrap only; Indigo's ring is `focus-border-color` | the outlined icon button names. One name for both rings (`shadow-color`) was considered and dropped to keep the icon button names |
| Status tokens derive from the idle tokens | each schema sets them; when not set, they fall back to the idle tokens | revision 2 left them underived, so a custom theme went back to the schema greys after a copy. Review on #692: the status keeps the idle look |
| `border-radius`, `size` and `default-size` | removed (21 tokens) | review on #692. They reached the inner icon button only because they share its token names (`--size`, `--border-radius` written on `[part~='button']`); its own values have the same sizes and look the same at the default radius, and they match the handoff |

## 2. Derived values

Each design system copies the theme function of the icon button type it looks like: `contained-icon-button-theme`
for Material and `outlined-icon-button-theme` for the others, with the same expressions and alphas.

| Design system | Derivations |
|---|---|
| Material (contained) | `foreground` = `adaptive-contrast(var(--background))`; `hover-background` = `dynamic-shade(var(--background))`; `focus-background` and `active-background` = `dynamic-shade(var(--background), $offset: 10)`; `focus-hover-background` = `dynamic-shade(var(--focus-background))`. Each state foreground is the `adaptive-contrast` of its state background, or `var(--foreground)` when `$foreground` is passed |
| Fluent (outlined) | state foregrounds = `var(--foreground)`; `hover-background` `.08` and `active-background` `.24` of `foreground`; `focus-hover-background` = `var(--hover-background)`; `focus-border-color` = `var(--foreground)`; `border-color` `.7` of `foreground` |
| Bootstrap (outlined) | `border-color`, `hover-background`, `focus-background` = `var(--foreground)`; `focus-hover-background` = `dynamic-shade(var(--focus-background))`; `active-background` = `dynamic-shade(var(--foreground), $offset: 10)`; each state foreground = `adaptive-contrast` of its background; `shadow-color` `.5` of `focus-background` |
| Indigo (outlined) | `border-color` `.8` and `hover-background` `.1` of `foreground`; `hover-foreground` = `dynamic-shade(var(--foreground))`; `focus-foreground` = `var(--foreground)`; `focus-border-color` `.2` of `foreground`; `focus-hover-foreground` and `active-foreground` = `var(--hover-foreground)` |
| All | `focus-active-*` = `var(--active-*)`. After the design-system blocks, `success-` and `error-background` fall back to `var(--background)`, `-foreground` to `var(--foreground)`, `-border-color` to `var(--border-color)` |

> [!NOTE]
> (`--ig-copy-to-clipboard-foreground`) doesn't update the derived tokens; the derivations run in Sass.

**Changed during implementation:**

| Plan | Now | Why |
|---|---|---|
| New derivations from `foreground` in every design system; Material backgrounds as alphas of `foreground`; Bootstrap active `dynamic-shade` factor `0.2`; Indigo ring `.15` / `.2` | each design system copies the icon button type it looks like (table above) | design review: follow the existing icon button themes instead of new derivations |
| Light and dark alphas picked by the schema's `variant` | one alpha per token; different dark values live in the dark schemas | no other theme function reads the variant |
| Fluent `hover-`, `active-border-color` from `border-color`; Indigo `focus-border-color` from `border-color` | no state border tokens; `focus-border-color` from `foreground` | match the outlined icon button |
| `success-*`, `error-*` from the idle tokens | fall back to the idle tokens (revision 3; not derived in revision 2) | see section 1 |

## 3. Values from Figma

### 3.1. Schemas

> [!NOTE]
> Every token has a palette value (no `var()` links), and a design system has only the
> border tokens it draws.

#### `$light-copy-to-clipboard` (shared)

| Token | Value |
|---|---|
| `foreground` and every `*-foreground` | `color: ('gray', 900)` |
| `background` and every `*-background` | `transparent` |

#### Material: `$material-copy-to-clipboard` / `$dark-material-copy-to-clipboard`

| Token | Light | Dark |
|---|---|---|
| `foreground` (and all `*-foreground`) | `color: ('gray', 900)` (shared) | |
| `background`, `success-background`, `error-background` | `color: ('gray', 900, .08)` | `color: ('gray', 900, .24)` |
| `hover-background` | `color: ('gray', 900, .12)` | `color: ('gray', 900, .32)` |
| `focus-background`, `active-background` | `color: ('gray', 900, .16)` | `color: ('gray', 900, .40)` |
| `focus-hover-background` | `color: ('gray', 900, .20)` | `color: ('gray', 900, .44)` |
| `focus-active-background` | `color: ('gray', 900, .24)` | `color: ('gray', 900, .50)` |

No border tokens and no focus ring: focus is the background.

#### Bootstrap: `$bootstrap-copy-to-clipboard` / `$dark-bootstrap-copy-to-clipboard`

Every dark color is the same as light, so `$dark-bootstrap-copy-to-clipboard` only extends the light schema and
`$dark-base-copy-to-clipboard`.

| Token | Light |
|---|---|
| `foreground`, `success-foreground`, `error-foreground` | `color: ('primary', 500)` |
| `border-color`, `success-border-color`, `error-border-color` | `color: ('primary', 500)` |
| `hover-background`, `focus-hover-background` | `color: ('primary', 600)` |
| `hover-foreground`, `focus-hover-foreground` | `contrast-color: ('primary', 600)` |
| `focus-background` | `color: ('primary', 500)` |
| `focus-foreground` | `contrast-color: ('primary', 500)` |
| `active-background`, `focus-active-background` | `color: ('primary', 800)` |
| `active-foreground`, `focus-active-foreground` | `contrast-color: ('primary', 800)` |
| `shadow-color` | `color: ('primary', 600, .5)` (Figma `#0060ED`, not a variable) |

#### Fluent: `$fluent-copy-to-clipboard` / `$dark-fluent-copy-to-clipboard`

| Token | Light | Dark |
|---|---|---|
| `foreground` (and all `*-foreground`) | `color: ('gray', 900)` (shared) | |
| `border-color`, `success-border-color`, `error-border-color` | `color: ('gray', 600)` | `color: ('gray', 400)` |
| `focus-border-color` | `color: ('gray', 700)` | `color: ('gray', 400)` |
| `hover-background`, `focus-hover-background` | `color: ('gray', 200)` | `color: ('gray', 50)` |
| `active-background`, `focus-active-background` | `color: ('gray', 300)` | `color: ('gray', 100)` |

#### Indigo: `$indigo-copy-to-clipboard` / `$dark-indigo-copy-to-clipboard`

The handoff gives dark Indigo as white at `.8`, `.6`, `.1` and `.2`. It is written as `contrast-color: ('gray', 50, …)`,
which stays white whatever the primary color is. The outlined dark Indigo icon button uses the same opacities on
`contrast-color: ('primary', 500, …)`, which turns dark with a light primary color; the copy button is gray, not
primary, in the handoff.

| Token | Light | Dark |
|---|---|---|
| `foreground`, `focus-foreground`, `success-foreground`, `error-foreground` | `color: ('gray', 600)` | `contrast-color: ('gray', 50, .8)` |
| `border-color`, `success-border-color`, `error-border-color` | `color: ('gray', 500)` | `contrast-color: ('gray', 50, .6)` |
| `hover-foreground`, `focus-hover-foreground`, `active-foreground`, `focus-active-foreground` | `color: ('gray', 700)` | `contrast-color: ('gray', 50)` |
| `hover-background`, `focus-hover-background`, `active-background`, `focus-active-background` | `color: ('gray', 900, .05)` | `contrast-color: ('gray', 50, .1)` |
| `focus-border-color` (the ring) | `color: ('gray', 900, .15)` | `contrast-color: ('gray', 50, .2)` |

**Changed during implementation:**

| Plan | Now | Why |
|---|---|---|
| Border tokens and `shadow-color` in every schema (`transparent` where unused) | only in the design systems that draw them: none in Material, `shadow-color` only in Bootstrap | a schema lists only the tokens its styles use |
| Indigo `hover-border-color`, `active-border-color` gray-600 / white 80% | removed; the WC styles use `foreground` for the border on hover and press | as on the outlined Indigo icon button |
| Bootstrap status borders follow `border-color` | `success-border-color`, `error-border-color` set to primary 500 | each schema sets the status tokens |
| `border-radius`, `size`, `default-size` in each design system | removed | review on #692, see section 1 |

### 3.2. Layout and spacing values (not tokens)

| Element | What | Value |
|---|---|---|
| icon | icon size | `18px`; Indigo `16px`, as on the Indigo icon button |
| button | border width | the icon button's `1px`; Indigo `2px`, as on the outlined Indigo icon button; Material keeps the contained icon button's transparent border |
| button | border per state | Fluent: `border-color` in every state. Bootstrap: `border-color` on idle, the state background in the other states. Indigo: `border-color` on idle and focus, `foreground` on hover and press. Status: `success-` / `error-border-color` |
| button | focus ring (`box-shadow` spread) | Bootstrap `4px` (`shadow-color`); Indigo `3px` (`focus-border-color`); Material, Fluent: none |
| button | Fluent inner focus border | `1px`, drawn by the icon button's `::after`, inset `2px` (a `1px` gap to the outer border); the focused part gets `position: relative` so the `::after` stays inside the border |
| button | offset from the top and inline-end edges | `pad(rem(4px))` |
| button | reveal | opacity 0 → 1 on `:hover` / `:focus-within`, `.2s ease-in-out`, none with `prefers-reduced-motion`; always visible with `@media (hover: none)` |
| component | how long the status icon shows | `1000ms` |
| component | status icons | copy: `copy_content`; success: `copy_success` (a check); error: `error` (Indigo `indigo_error`), as in the color panel and color picker |
| button | how the theme reaches it | the light and dark files write the tokens on `[part~='button']`, so the icon button paints idle, hover and focus with them. A status swaps `background`, `foreground` and their `hover-` and `active-` tokens for the status ones (Fluent also `border-color`), and sets `focus-hover-*` and `focus-active-*` to the `focus-*` values, so keyboard focus keeps its focus look, also on hover and press. Own rules only where the icon button differs: the icon follows the state (`::part(icon) { color: inherit }`), `active-*` and `focus-active-*` on press, the Bootstrap and Indigo state borders (with a status border rule), the Indigo `2px` border, the Fluent inset, the forced-colors outline |

**Changed during implementation:**

| Plan | Now | Why |
|---|---|---|
| Status icon shows for `600ms` | `1000ms` (unchanged) | decided in review |
| Error icon `close` | `error` (Indigo `indigo_error`); the `copy_error` alias of revision 2 is removed | review on #2144: an X reads as an action (close or clear), the error icon as a status; the color panel already uses `error` |
| Own state rules on the button's parts, as in revision 2 | the icon button paints the states with the tokens; the status is a token swap; rules only for the differences (row above) | review on #2144: a fix in the icon button reaches this component, and the rules don't copy the icon button |
| Icon `18px` everywhere | `16px` in Indigo | as on the Indigo icon button |
| Border `1px` | Indigo `2px` | as on the outlined Indigo icon button |
| Fluent inner border inset `1px` | inset `2px`, `1px` gap | inside the icon button's own border |

## 4. Forced colors, RTL and MCP

**Forced colors (`@media (forced-colors: active)`):**

- [x] **Focus disappears.** `outline: 2px solid Highlight` on the focused button.
- [x] **States only differ by color.** Covered by the focus outline; hover and pressed need no extra cue.
- [x] **Background-only shapes vanish.** Material keeps the contained icon button's transparent `1px` border.
- [x] **Icons and SVGs.** The icon part uses `color: inherit`, the icon uses `currentColor`.
- [x] **Disabled.** Not applicable: the component has no disabled state.
- [x] **Success and error.** They differ by the icon, so they stay clear without color.

**RTL:**

- [x] Only logical properties (`inset-inline-end`, `inset-block-start`; the Fluent inner border uses
  `inset-inline-start`).
- [x] No directional icons, no transforms, no text.

**MCP:**

- [x] `copy-to-clipboard` in `packages/mcp/src/knowledge/component-metadata.ts`, with the aliases `copy button` and
  `clipboard`:

  ```ts
  "copy-to-clipboard": {
    selectors: {
      angular: null,
      webcomponents: "igc-copy-to-clipboard",
      react: "IgrCopyToClipboard",
      blazor: "IgbCopyToClipboard",
    },
    aliases: ["copy button", "clipboard"],
  },
  ```

## 5. Tailwind

**Where the entry goes:** `tailwind/utilities/_common.scss`, after Combo, because all four design systems need the
classes.

```scss
@include tailwind-theme($component: copy-to-clipboard, $props: (foreground, background));
```

**Sample:** a `tailwind-styling` sample for WC, React and Blazor that sets
`![--ig-copy-to-clipboard-foreground:var(--ig-primary-500)]`, and one that sets
`--ig-copy-to-clipboard-success-foreground` to show the status colors.

**Changed during implementation:**

| Plan | Now | Why |
|---|---|---|
| `$props: (foreground)` | `$props: (foreground, background)` | `background` is the Material primary token |

## 6. Platform impact

| Platform | What changed | Samples | Docs | Owner |
|---|---|---|---|---|
| Theming | `components/copy-to-clipboard/_copy-to-clipboard-theme.scss`; `schemas/components/light/_copy-to-clipboard.scss` and `dark/_copy-to-clipboard.scss`; entries in `components/_index.scss` and both schema `_index.scss` files; Tailwind entry; MCP metadata; Sassdoc on the function and every schema token | - | Sassdoc | `@adrianptrv` |
| Angular | Nothing, there is no Angular component | - | - | - |
| Web Components | `themes/light`, `themes/dark`, `themes/shared` and `themes.ts` in the breadcrumbs layout (Material has no shared file, as in avatar); `addThemingController(this, all)`; the common styles in `static styles`; the `error` icon for the error status; the status as a token swap on the button (section 3.2); `spec.md` styling section (revisions 3 and 5); the spec test for the error icon; the Default story's `errorStatus` control and the ShareInvite story's `success-*` tokens | stories | `spec.md` styling section | `@adrianptrv` |
| React | Nothing beyond the generated wrapper | tailwind-styling, styling | styling topic | `{@owner}` |
| Blazor | Nothing beyond the generated wrapper | tailwind-styling, styling | styling topic | `{@owner}` |

## 7. Decisions and open questions

**Decided** (review with `@adrianptrv`):

| Question | Decision |
|---|---|
| How does the WC theme reach the button? | Keep `igc-icon-button` and write the copy-to-clipboard tokens on it; it paints its states with them. Own rules only where it differs (section 3.2). Review on #2144 chose this over variables on `:host`: the token names are the icon button's, so rules reading them inside the button would get its values. |
| Do the status tokens win over hover and focus? | Over hover and press. Keyboard focus keeps its focus look, also on hover and press, as in the rule of the review (WCAG 2.4.7, review on #2144). |
| Bootstrap focus ring color | Always palette colors: `color: ('primary', 600, .5)`, not `#0060ED`. |
| Placement over content | Keep the `4px` offset (`pad(rem(4px))`). |
| "Custom Trigger" boards | A usage pattern: hide the built-in button with `disable-interaction` and use an own button with `command="--copy"` (or `copy()`), as the "Recovery codes" story does. That button keeps its own theme. |
| Token names and derivations | Follow the icon button type each design system looks like (sections 1 and 2). |
| Status delay | Keep `1000ms`. |
| Tooltip | Not added. The handoff calls it "not required but recommended". The copy and status icons and the live region already give the result; a tooltip would cover the content, repeat the button name for screen readers, and need new `igniteui-i18n` keys. It can be added later without a breaking change. |
| Status tokens in a custom theme (review on #692) | Fall back to the idle tokens; explicit `$success-*` / `$error-*` arguments win. |
| Size and radius (review on #692) | No tokens; the inner icon button's own size and radius match the handoff. |
| Values that differ from the icon button (review on #692) | Kept, they come from the handoff: Material press colors (section 3.1), Bootstrap `focus-foreground` primary 500, dark Indigo on gray 50 (section 3.1). |
| Disabled state | Not added. The component copies the content it wraps and `disable-interaction` already hides the button. Add tokens if the component gets a disabled state. |

**Left for later:**

| Question | Notes | Who decides |
|---|---|---|
| Icon button: focus in forced colors | The icon button has no forced-colors focus rule; this component adds its own outline. Move it into the icon button. | WC team |
| Icon button: icon color on hover, focused press | The icon stays at `foreground` on hover, and a focused press uses `active-*`. This component overrides both; if the icon button changes, the overrides can go. | WC team |

## 8. Verification

- [x] Theming: `npm run build`, stylelint, prettier, `lint:sassdoc` and the tests pass.
- [x] Theming: `copy-to-clipboard-theme()` called with only the primary token, checked for each design system, light
  and dark.
- [x] WC with the packed theming build installed: `npm run build:styles`, the full test run, every story in the four
  design systems, light and dark, and forced colors.
