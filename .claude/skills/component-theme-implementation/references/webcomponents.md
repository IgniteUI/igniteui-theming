# igniteui-webcomponents patterns

Paths are under `src/components/<c>/`. Mirror breadcrumbs (`src/components/breadcrumb/themes/`) for the folder layout
and a similar component (tabs, chip, icon button) for anything breadcrumbs doesn't cover.

## themes/ folder

```
themes/
├── <c>.base.scss                  # structural styles: layout, positioning, transitions; no theme tokens
├── light/
│   ├── _themes.scss               # digest-schema of the base and the four design system schemas
│   ├── <c>.shared.scss            # css-vars-from-theme($base)
│   └── <c>.{material,bootstrap,fluent,indigo}.scss   # css-vars-from-theme(diff($base, $theme))
├── dark/
│   ├── _themes.scss               # digest-schema of $dark-base-<c> and $dark-<ds>-<c>
│   └── <c>.{ds}.scss              # css-vars-from-theme(dark-overrides(light.$ds, $theme))
├── shared/
│   ├── <c>.common.scss            # optional: styles for every design system (added to static styles)
│   └── <c>.{ds}.scss              # structural styles per design system
└── themes.ts
```

What goes where:

- `<c>.base.scss`: the component's structure, the same in every design system (display, positioning, spacing that
  isn't a token, reveal transitions, `prefers-reduced-motion`). An existing component usually has it already; keep it
  and move only theme-specific rules out of it. A new component without one gets it in this layout.
- `shared/<c>.common.scss`: the rules that apply the theme tokens in every design system (colors per state, status
  states, forced colors). It reads the tokens with `var-get($theme, 'token')`, where `$theme` is one of the
  digested schemas from `light/_themes.scss` (only the token names matter).
- `shared/<c>.<ds>.scss`: rules for one design system only (a border, a focus ring, an icon size). Leave the file
  out when a design system has no such rules.
- `light/` and `dark/`: only `css-vars-from-theme` calls, the token values per design system.

`light/_themes.scss`:

```scss
@use 'styles/utilities' as *;
@use 'igniteui-theming/sass/themes/schemas/components/light/<c>' as *;

$base: digest-schema($light-<c>);
$material: digest-schema($material-<c>);
// bootstrap, fluent, indigo
```

`light/<c>.material.scss`:

```scss
@use 'styles/utilities' as *;
@use 'themes' as *;

$theme: $material;

:host {
    @include css-vars-from-theme(diff($base, $theme));
}
```

`dark/<c>.material.scss` adds `@use '../light/themes' as light;` and uses
`css-vars-from-theme(dark-overrides(light.$material, $theme))`.

`themes.ts` (copied from breadcrumbs, same import order and comments). A design system without a
`shared/<c>.<ds>.scss` lists only its overrides: `material: materialLight`, and in dark
`material: [materialLight, materialDark]` (see avatar).

File names in `light/` and `dark/` must end in `.shared`, `.common`, `.base` or a theme name (`.material`,
`.bootstrap`, `.fluent`, `.indigo`); `npm run build:styles` stops on any other suffix.

```ts
import type { ComponentThemes } from '#theming/types.js';
// Dark Overrides
import { styles as bootstrapDark } from './dark/<c>.bootstrap.css.js';
// ... fluent, indigo, material
// Light Overrides
import { styles as bootstrapLight } from './light/<c>.bootstrap.css.js';
// ...
import { styles as shared } from './light/<c>.shared.css.js';
// Shared Styles
import { styles as bootstrap } from './shared/<c>.bootstrap.css.js';
// ...

const light = {
  shared,
  bootstrap: [bootstrap, bootstrapLight],
  material: [material, materialLight],
  fluent: [fluent, fluentLight],
  indigo: [indigo, indigoLight],
};

const dark = {
  shared,
  bootstrap: [bootstrap, bootstrapLight, bootstrapDark],
  material: [material, materialLight, materialDark],
  fluent: [fluent, fluentLight, fluentDark],
  indigo: [indigo, indigoLight, indigoDark],
};

export const all: ComponentThemes = { light, dark };
```

## Component

```ts
import { all } from '#themes/<c>/themes/themes.js';
import { addThemingController } from '#theming/theming-controller.js';
import { styles as componentBase } from '../../styles/common/component.css.js';
import { styles } from './themes/<c>.base.css.js';
import { styles as shared } from './themes/shared/<c>.common.css.js';

public static override styles = [componentBase, styles, shared];

constructor() {
  super();
  addThemingController(this, all);
}
```

Import `themes.js` through the `#themes/` alias, as breadcrumbs and the other themed components do.

## A component that renders another igc component

When the visible element is another Ignite UI component inside the shadow root (an `igc-icon-button`,
`igc-button`…), **target the inner component, as the other components do**:

- Write the tokens on the inner element (`[part~='button'] { @include css-vars-from-theme(...) }`) instead of
  `:host`. Selectors from the outer shadow tree beat the inner `:host` rules, so tokens with the same names as the
  inner component's (`background`, `foreground`, `size`, `border-radius`, `default-size`) replace its values there.
  So add `size`, `border-radius` and `default-size` only if the component needs values that differ from the inner
  component's; otherwise leave them out and the inner component keeps its own.
- **Let the inner component paint its states.** With its token names on it, it applies them in idle, hover,
  press and focus by itself. Don't repeat its state rules (`::part(base):hover`, `::part(focused)`, its focus rings):
  they depend on its internal part names, and a fix in the inner component wouldn't reach yours. Add `::part()`
  rules only where the design differs from the inner component, and say why in a comment. Find them by comparing
  every state with the inner component in the browser (Storybook, four design systems, light and dark). Example
  (copy-to-clipboard): `::part(icon) { color: inherit }`, because the icon button keeps the icon at `foreground`;
- Don't add rules that reset something the inner component doesn't set.
- Stories or docs that styled the inner component through its own tokens (for example
  `--ig-contained-icon-button-*`) stop working, because the new tokens replace them on that element. Move them to
  the new tokens.
- Size differences the inner component imposes per design system (an icon size, a focus inset) go in the
  `shared/<c>.<ds>.scss` files.

## Styles checklist (from section 4 of the design note)

- Forced colors: an `outline: rem(2px) solid Highlight` on focus; shapes that are background-only keep a
  transparent border; icons use `currentColor` / `color: inherit`.
- RTL: logical properties only (`inset-inline-*`, `padding-inline`, `margin-block`).
- Units through `rem()`, sizes through the theme's `sizable` tokens, values through `var-get($theme, 'token')`.

## Spec, tests, stories

- `spec.md`: add a revision row; rewrite the Styling section to name the theme tokens
  (`--ig-<c>-<token>`) and remove examples that used another component's tokens. Keep the table columns aligned.
- Update the spec tests only for behavior the note changes (icon names, delays). Behavior the user kept stays as is.
- Icons: a new icon goes through an alias in `src/components/icon/icon-references.ts`
  (`{ default: '<material name>', indigo: '<indigo name>' }`); the file asks to mirror new aliases in the other
  frameworks, so list that as a follow-up.
- Show the new tokens in the existing stories (expand one rather than adding a story), formatted with oxfmt.
- The `// region default` block of a story file is generated from the component (`npm run build:meta`); don't edit
  it. A story-only control goes after `// endregion` with `Object.assign(metadata.argTypes!, …)` and
  `Object.assign(metadata.args!, …)`, plus a story type that adds the arg (see `calendar.stories.ts`).

## Verify before the theming package is installed

WC compiles its Sass with load paths `[node_modules, src]`, so it resolves `igniteui-theming` from `node_modules`.
To compile against the local theming source without installing it, run the bundled script (it symlinks the local
`packages/theming` into a scratch `nm/` folder and writes the `.css.ts` files the way `scripts/sass.mjs`
does):

```bash
node <skill>/scripts/compile-wc-styles.mjs <wc-repo> <c> <theming-repo> <scratchpad>
```

`<c>` is the folder name under `src/components/` (`copy-to-clipboard`), not a path. The script compiles only this
component; `check-types` and the tests also need the other components' `.css.ts` files, so run `npm run build:styles`
once in WC first (with the installed theming package) if `src/components/**/*.css.ts` files are missing.

Rerun it after every theming change. The generated files are gitignored and get rebuilt by `npm run build:styles`
after the user installs the packed theming.

Then:

```bash
npm run check-types
npm run check-stories
npm run check-aliases
npx oxlint src/components/<c>
npx oxfmt --check src/components/<c> <the component's story file>
npx stylelint "src/components/<c>/**/*.scss"
npx wtr --files "src/components/<c>/*.spec.ts"
```

Never run biome in WC. The browser check (all stories, four design systems, light and dark, forced colors) waits
for the packed build; leave it unchecked in the design note's Verification section.
