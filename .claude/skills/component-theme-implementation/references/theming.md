# igniteui-theming patterns

Paths are under `packages/theming/sass/themes/` unless they start with `packages/`. `<c>` is the component name in
kebab case.

## Schemas

`schemas/components/light/_<c>.scss`:

```scss
@use '../../../../utils/map' as *;
// (mirror the @use lines of a neighbouring schema file)

/// Generates a base light <c> schema.
/// @type {Map}
/// @prop {Map} foreground [color: ('gray', 900)] - The ...
/// ... one @prop per token, with its default ...
$light-<c>: (
    foreground: (
        color: ('gray', 900),
    ),
    // ...
    _meta: (
        name: '<c>',
        variant: 'light',
    ),
);

/// Generates a material <c> schema.
/// @type {Map}
/// @prop ... only the tokens this design system overrides ...
/// @requires {Map} $light-<c>
$material-<c>: extend(
    $light-<c>,
    (
        // overrides
        border-radius: (border-radius: (rem(18px), rem(0), rem(18px))),
        size: (sizable: (rem(24px), rem(30px), rem(36px))),
        default-size: 3,
        _meta: (theme: 'material'),
    )
);
// $fluent-<c>, $bootstrap-<c>, $indigo-<c> the same way
```

`schemas/components/dark/_<c>.scss`:

```scss
@use '../../../../utils/map' as *;
@use '../light/<c>' as *;

$dark-base-<c>: (
    // only tokens that differ in dark for every design system
    _meta: (
        name: '<c>',
        variant: 'dark',
    ),
);

$dark-material-<c>: extend($material-<c>, $dark-base-<c>, (/* dark material overrides */));
// one per design system; a design system with no dark changes still gets one (only the two extends)
```

Rules:

- Values are palette references only: `color: ('primary', 500)`, `color: ('gray', 900, .08)`,
  `contrast-color: ('primary', 600)`, `contrast-color: ('gray', 50, .8)` for "white at x%" in dark.
- Sizes and radii use `sizable:` and `border-radius:` with three steps (small, medium, large) plus `default-size`.
  `tokens()` and Tailwind skip sizable values; that's existing behavior.
- **Every token gets a palette value in the schema**, as in the other components, also when a token only repeats
  another one (hover foreground = foreground, status colors = idle colors). Write the resolved value for each design
  system, light and dark. Don't link tokens with `var(--other-token)` in a schema (only `qr-code` does it).
  Derivations (only the ones that make sense) belong in the theme function: a change made only in CSS
  (`--ig-<c>-foreground: red`) doesn't update the derived tokens in any component, only a Sass theme call does,
  and that is expected.
- **A token lives only in the schemas of the design systems that use it.** When a design system has no such
  element in the handoff (for example, no borders in Material, or a focus ring only in Bootstrap), leave the token out of the
  base schema and out of that design system's schema, and add it only to the design systems that use it, as
  breadcrumbs does with `focus-border-color`. Don't put it in the base as `transparent`. In WC, the styles that use
  such a token go in `shared/<c>.<ds>.scss` for those design systems, not in the common file (`var-get` on a missing
  token fails, and an unset border color falls back to `currentColor`).
- A dark schema lists every token whose resolved value changes in dark, including the ones that only repeat a
  changed token (if the dark border changes, so do the hover, focus and status borders that equal it).
- Index entries: in `light/_index.scss` and `dark/_index.scss` add `@use './<c>' as *;` and the
  `<c>: $<ds>-<c>,` / `<c>: $dark-<ds>-<c>,` line in each of the four design system maps, in alphabetical order
  with the neighbours.
- Format with prettier afterwards (`npx prettier --write <files>`); one-element lists have no trailing comma.

## Theme function

`components/<c>/_<c>-theme.scss`, forwarded from `components/_index.scss` (alphabetical).

Skeleton (copy the header, `@use` lines and Sassdoc layout from a neighbouring theme such as
`components/breadcrumb/_breadcrumb-theme.scss`):

```scss
@function <c>-theme(
    $schema: $light-material-schema,
    $foreground: null, // the primary token(s) from the design note first
    // then every token, null by default
) {
    $selector: #{config.element-prefix() + '-' + '<c>'};
    $<c>-schema: ();

    @if map.has-key($schema, '<c>') {
        $<c>-schema: map.get($schema, '<c>');
    } @else {
        $<c>-schema: $schema;
    }

    $theme: digest-schema($<c>-schema);
    $variant: map.get($theme, '_meta', 'theme');

    // derivations

    @return extend($theme, (selector: $selector, foreground: $foreground, /* every token */));
}
```

Derivation rules, all taken from the existing functions:

- Form: `@if not($token) and $source { $token: <expression>; }`, one block per token, grouped by
  `@if $variant == '<ds>'` when a design system differs.
- Expressions in use: `var(--token)`, `hsl(from var(--token) h s l / 0.12)`, `dynamic-shade(var(--token))`,
  `dynamic-shade(var(--token), $factor: 0.2)`, `adaptive-contrast(var(--background))`,
  `hsl(from adaptive-contrast(var(--background)) h s l / 0.5)`.
- **When the component renders another igc component, copy that component's theme per design system.**
  - Check which variant of the inner component each design system shows in the handoff, and copy the theme function
    of that variant: the same primary token, expressions, alphas and order.
  - Keep the inner theme's token names and roles, also when they differ per design system, and don't add state tokens
    it doesn't have. When its schema gives a state the idle value, keep the one token.
  - Derive tokens the inner theme doesn't have only from a sibling (a combined state from the state it extends).
  - Copy the whole chain, in order, including the derivations that run after the design-system blocks, and check
    which state colors the inner WC styles take from other tokens.
  - The derived results may differ from the Figma steps; the schemas keep the Figma values. Compile a call with only
    the primary token and check every state.
  - Example (copy-to-clipboard, an `igc-icon-button` inside): Material looks like the contained icon button, so it
    copies `contained-icon-button-theme` and `background` is primary; Fluent, Bootstrap and Indigo look outlined, so
    they copy `outlined-icon-button-theme` and `foreground` is primary. The contained type derives each state
    foreground from its state background (`adaptive-contrast`); the outlined Indigo ring is `focus-border-color` and
    its border is one `border-color` that the WC styles switch to `foreground` on hover and press; the outlined Fluent
    border is `border-color` in every state, with `focus-border-color` for the inner focus border. `focus-active-*`
    comes from `active-*`.
- If the component has status states (success, error, warning, info), the schemas set the status tokens, also for
  borders: give each design system that draws a status border its own status border tokens. If the status keeps the
  idle look, the theme function falls back to the idle tokens when they aren't passed, after the design-system
  blocks (copy-to-clipboard):

  ```scss
  @if not($success-background) and $background {
      $success-background: var(--background);
  }
  ```

  Same for `-foreground` and `-border-color`, and for every other status. A status with its own colors stays
  underived.
- **Document everything that is theme specific** in the Sassdoc, as breadcrumbs does: end the parameter with
  "Only used in the Fluent and Indigo themes." when only some design systems use it, name the design system in each
  "Auto-derived from … in the … theme" clause, and list the primary token per design system under PRIMARY TOKENS when
  it differs. Do the same in the WC spec's Styling section (a table of the theme-specific tokens).
- Write short parameter descriptions, as the icon button theme does: "Border color on hover.", then the derivation
  with the design system in parentheses ("Auto-derived from border-color (Fluent).") and "Only used in …".
- **No alpha lists** (`list.nth($alphas, n)`). Each derived token has its own alpha written in place.
- One alpha per token for light and dark, as in the other functions. Different dark values go in the dark schema,
  never in an `@if` on the dark variant in the function. No theme function reads the variant.
- Derive a token only when following the primary token makes visual sense (see SKILL.md). Status colors with their
  own look (success, error, warning, info) and disabled colors keep their schema values; two tokens having the same value in a
  schema is not a reason to link them.

## Tailwind and MCP

- `packages/theming/sass/tailwind/utilities/_common.scss`: `// <Display Name>` then
  `@include tailwind-theme($component: <c>, $props: (<primary token(s)>));`, next to its nearest neighbour by name.
- `packages/mcp/src/knowledge/component-metadata.ts`: an entry after its alphabetical neighbour with the selectors
  per framework (`null` where the framework has no component) and a few search aliases.

## Verify

From the repo root:

```bash
npx prettier --check <changed scss files>
npx stylelint <changed scss files>
npm run lint:sassdoc --workspace packages/theming
npm run build
npm test
```

Don't run `npm run lint`: its `lint:styles` step runs stylelint with `--fix` on every scss file in the package.

Then compile a scratch `.scss` in the scratchpad and read the derived values, for each design system, light and dark:

```scss
@use 'packages/theming/sass/themes' as *;
@use 'packages/theming/sass/themes/schemas' as *;

.a { @include tokens(<c>-theme($schema: $light-bootstrap-schema, $<primary-token>: orange)); }
```

```bash
npx sass --load-path=. --load-path=node_modules <scratch>.scss
```

In zsh a file list in a variable isn't split into words; pass the files to prettier and stylelint directly, or the
check silently matches nothing.
