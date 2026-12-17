# Design note: `{component}` theme

> [!NOTE]
> **How to use this template**
> - **Boxes marked "Note", like this one, are information.** Read them, don't edit them. Delete them once your note is filled in.
> - **Everything outside the boxes is yours to fill in.** Replace every `{placeholder}` in curly braces.
> - **Table rows that start with *e.g.* are examples.** They show the format only. Replace them with your own rows.
> - This is a plan, written before any code. The goal is to agree on everything here, change what needs changing, and only then start building.
> - Save it as `igniteui-theming/openspec/changes/{yyyy-mm-dd}-{component}-theme/design.md`.
> - If you don't know something yet, put it in section 7 under "Needs a decision". Don't guess.

| | |
|---|---|
| **Author / reviewer** | `{@author}` / `{@reviewer}` |
| **Tracking issue** | `{IgniteUI/igniteui-theming#123}` |
| **Figma handoff** | `{link}` |
| **Status** | Draft · In review · Implemented |
| **Target release** | theming `{x.y}` · Angular `{x.y}` · WC `{x.y}` · React `{x.y}` · Blazor `{x.y}` |

## Summary

We are planning to add theming for the new `{component}` component. The theme will expose `{N}` tokens, and `{M}` of them are primary: `{primary tokens}`. We will ship schemas for Material, Bootstrap, Fluent and Indigo in light and dark, add Tailwind utilities, and wire the theme into `{Angular and Web Components}`.

**Not part of this plan:** `{e.g. an "outlined" variant the handoff shows}` *(only real scope cuts; delete the line when there are none)*

---

## 1. Tokens and parameters

> [!NOTE]
> Every token is public, and users can set any of them. Some tokens are primary and their values might be used to derive other tokens, if they are not explicitly set by the user.
> The tokens are not written by hand from the developer, they are exported from the Figma Handoff by the Agent.
> For the moment, we the developers decide which tokens are primary based on the design requirements. (This may change in the future as the process evolves, designer may set the primary tokens instead in the Figma variable description.) 

`{One or two sentences about the tokens of this component: what the primary tokens are and what follows them.}`

**Primary tokens:** `{primary tokens, and the design systems where they are primary if that differs}`. They are in bold in the table.

| Token | What it styles | Where it's used (state / specific theme) | If not set, derives from |
|---|---|---|---|
| *e.g.* **`background`** | component background | default | primary |
| *e.g.* `hover-background` | component background | :hover | `background` |
| | | | |

`default-size` is not listed here: it isn't a theme parameter, only a schema value (section 3.1). *(Delete this line when the component has no sizes.)*

### Renamed or removed tokens

| Old token | New token | Where it's used (state / specific theme) | Why it was changed |
|---|---|---|---|
| *e.g.* `outline-color` | `shadow-color` | :focus | the `outline` name was needed for another property |
| | | | |

## 2. Derived values

> [!NOTE]
> When a user sets only the primary tokens, these tokens are calculated from them. Users can still override every derived token.
> Fill in the derived values, their primary tokens and how they are calculated.

| Token | Derived from | How | Why |
|---|---|---|---|
| *e.g.* `text-color` | `background` | `adaptive-contrast(var(--background))` | readable on any background the user picks |
| *e.g.* `hover-background` | `background` | `dynamic-shade(var(--background))` | visible hover without a new color |
| | | | |

## 3. Values from Figma

> [!NOTE]
> The initial token values are exported from the Figma Handoff by the Agent.

### 3.1. Schemas

> [!NOTE]
> We create a shared light schema, 4 design system schemas and 4 dark schemas, built in layers:
> The Figma variables description may help us with the sassdoc documentation in the schemas.
> 1. **`$light-<c>`** holds the values that are the same in most or all design systems.
> 2. **Each design system schema** extends `$light-<c>` and adds or overrides only its own values.
> 3. **Each dark schema** extends its own light design system schema plus `$dark-base-<c>`, and overrides only what is different in dark.
>
> An empty Dark cell means the dark schema inherits the light value. A design system with no rows only extends `$light-<c>`.

#### `$light-{c}` (shared)

| Token | Value | Same in |
|---|---|---|
| *e.g.* `background` | `color: ('gray', 200)` | Material, Fluent, Indigo |
| | | |

#### Material: `$material-{c}` / `$dark-material-{c}`

| Token | Light | Dark | Why |
|---|---|---|---|
| *e.g.* `focus-ring-color` | `color: ('primary', 500)` | `color: ('primary', 300)` | Material only |
| | | | |

#### Bootstrap: `$bootstrap-{c}` / `$dark-bootstrap-{c}`

| Token | Light | Dark | Why |
|---|---|---|---|
| | | | |

#### Fluent: `$fluent-{c}` / `$dark-fluent-{c}`

| Token | Light | Dark | Why |
|---|---|---|---|
| | | | |

#### Indigo: `$indigo-{c}` / `$dark-indigo-{c}`

| Token | Light | Dark | Why |
|---|---|---|---|
| | | | |

### 3.2. Layout and spacing values (not tokens)

> [!NOTE]
> These values are not theme tokens. They are written straight into the Web Components and Angular component style files, and users can't change them through the theme. Both platforms use the same values.
> Values that change with the size (paddings, gaps, icon sizes) are written with `sizable()` and `pad()` / `pad-inline()` / `pad-block()`, so the component follows `--ig-size` and `--component-size` (small, medium, large).

| Element | What | Small / Medium / Large | Differs in |
|---|---|---|---|
| *e.g.* item | left and right padding | `2px / 2px / 4px` | |
| *e.g.* component | space between item and separator | `2px` | Bootstrap, Indigo: `4px` |
| | | | |

## 4. Forced colors, RTL and other reminders for implementation

> [!NOTE]
> We can only see most forced-colors problems once the theme is running, so this section is a list of what to check, not a final design. Tick each item when you check it in the browser during implementation, and write down what you found.

**Forced colors (`@media (forced-colors: active)`), check for:**

- [ ] **Focus disappears.** `box-shadow` is removed in forced colors. Plan: use `outline` (or a transparent outline as a fallback) for focus.
- [ ] **States only differ by color.** Hover, current and selected may look identical. Plan: add an underline, border/outline, or `Highlight`/`HighlightText` colors for those states.
- [ ] **Background-only shapes vanish.** Chips, badges and pills drawn only with a background. Plan: add a `1px solid transparent` border so the shape stays visible.
- [ ] **Icons and SVGs.** Hard-coded fills don't adapt. Plan: use `currentColor`.
- [ ] **Disabled.** Plan: map to `GrayText`.
- [ ] **Links and actions.** Plan: map to `LinkText` / `ButtonText` where they make sense.

**Found during implementation:** `{what broke and how we fixed it}`

**RTL, check for:**

- [ ] Only logical properties (`margin-inline-start`, `padding-inline`, `inset-inline-*`, `border-start-start-radius`)
- [ ] Directional icons mirror (separators, chevrons, arrows)
- [ ] `translateX` / transforms and animations flip direction
- [ ] `text-align: start`, not `left`

**Found during implementation:** `{what broke and how we fixed it}`

**MCP**

- [ ] Is the new component added to the MCP metadata

## 5. Tailwind

> [!NOTE]
> **What this is.** Besides the Sass theme, `igniteui-theming` gives each component two Tailwind utility classes, `light-<c>` and `dark-<c>`. A user adds one to the component to apply its theme, then changes single tokens with Tailwind arbitrary properties:
>
> ```html
> <igc-<c> class="light-<c> ![--ig-<c>-background:var(--ig-primary-500)]"></igc-<c>>
> ```
>
> The design system comes from the CSS file the user imports (`igniteui-theming/tailwind/utilities/material.css`, `bootstrap.css`, `fluent.css` or `indigo.css`).
>
> **How to plan it:**
>
> 1. **Choose the file.** Add the entry to `tailwind/utilities/_common.scss` if the component needs the classes in all four design systems, which is the usual case. If only one design system needs them, add it to that design system's file, `tailwind/utilities/<design-system>.scss`.
> 2. **List the primary tokens in `$props`.** Use every primary token from section 1, and only those. Don't add derived tokens: they follow the primary ones on their own.
> 3. **Write the entry** below, in the same form as the existing entries:
>    ```scss
>    // <Component>
>    @include tailwind-theme(
>        $component: <c>,
>        $props: (
>            background,
>        )
>    );
>    ```
> 4. **Plan a sample.** Add a `tailwind-styling` sample for WC, React and Blazor that changes a primary token with an arbitrary property, and list it in section 6.
>
> **Why only the primary tokens.** The mixin passes the tokens in `$props` to `<c>-theme()` as if a user had set them, so the theme runs its derivations from section 2. A user who changes only `--ig-<c>-background` then also gets matching hover, focus and text colors. If a primary token is left out of `$props`, the tokens that derive from it won't follow it.

**Where the entry goes:** `{tailwind/utilities/_common.scss, or tailwind/utilities/<design-system>.scss and why}`

**The entry:**

```scss
// {Component}
@include tailwind-theme(
    $component: {c},
    $props: (
        {primary-token},
    )
);
```

**Sample:** `{tailwind-styling sample for WC, React and Blazor}`

## 6. Platform impact

| Platform | What we will change | Samples | Docs | Owner |
|---|---|---|---|---|
| Theming | *e.g.* theme function, schemas, Tailwind entry, Sassdoc | - | Sassdoc | `{@owner}` |
| Angular | | | | |
| Web Components | | | | |
| React | | | | |
| Blazor | | | | |

## 7. Work split: what we can do now and what needs a decision

**Ready to start now** (no open questions):

- [ ] *e.g.* Theme function and token names (section 1)
- [ ] *e.g.* `$light-{c}`, the design system schemas and the dark schemas (section 3.1)
- [ ] `{task}`

**Needs a decision before we build it:**

| Question | Options | Who decides | By when |
|---|---|---|---|
| *e.g.* Do we expose the border tokens in Tailwind? | A: yes. B: primary tokens only | `{@name}` | `{date}` |
| | | | |

**Depends on other teams:** *(not the component's own PR; delete this heading and table when nothing depends on another team)*

| What we need | From whom | By when | Status |
|---|---|---|---|
| *e.g.* the final DOM and parts of the WC component | `{@name}` | `{date}` | `{status}` |
| | | | |
