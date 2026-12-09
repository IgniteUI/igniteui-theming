# Theme Islands

A theme island is a part of a page with its own theme, such as an Indigo dark panel in a Material light app. Generate it with `create_theme` and pass the island's selector as `scope`.

## How an island works

An island changes two things:

| Part | Angular | Web Components, React, Blazor |
| --- | --- | --- |
| Custom properties (palette, typography, elevations, `--ig-theme`, `--ig-theme-variant`) | `theme()` and `typography()` inside the island's selector | Same |
| Component styles (per design system) | Automatic, through `@container style(--ig-theme: ...)` | A theme provider with the island's `theme` and `variant` |

Include the island's theme after the page's theme.

## Angular

Include the island's theme in a selector of the global styles, after `core()` and the page's theme:

```scss
@use 'igniteui-angular/theming' as *;

@include core();
@include typography($font-family: $material-typeface, $type-scale: $material-type-scale);
@include theme($palette: $light-material-palette, $schema: $light-material-schema);

.reports-panel {
  @include typography($font-family: $indigo-typeface, $type-scale: $indigo-type-scale);
  @include theme($palette: $dark-indigo-palette, $schema: $dark-indigo-schema);
}
```

```html
<div class="reports-panel">
  <igx-grid [data]="data"></igx-grid>
</div>
```

The theme can also go in the island component's `:host`. With emulated encapsulation, modal overlays (`igx-dialog`, pickers in dialog mode) keep the page's design system there. Prefer the global selector for islands with dialogs.

**`THEME_TOKEN`** holds the page's `--ig-theme`, read once from `<body>`, for decisions made in TypeScript, such as theme-specific icons. For an island with another design system, provide its own:

```ts
providers: [
  { provide: THEME_TOKEN, useFactory: () => new ThemeToken('indigo') },
  IgxIconService,
],
```

## Web Components, React and Blazor

Wrap the island's content in a theme provider, inside the island's element:

```html
<div class="reports-panel">
  <igc-theme-provider theme="indigo" variant="dark">
    <igc-grid></igc-grid>
  </igc-theme-provider>
</div>
```

React: `<IgrThemeProvider theme="indigo" variant="dark">`. Blazor: `<IgbThemeProvider Theme="Theme.Indigo" Variant="ThemeVariant.Dark">`.

Set the island's custom properties with either:

- **Sass:** the `create_theme` output with `scope`.
- **A prebuilt theme file in `@scope`.** Requires a file built with the `:root, :scope, :host` root selector.
  - Sass: `@use 'sass:meta';` then `@scope (.reports-panel) { @include meta.load-css('igniteui-webcomponents/themes/dark/indigo'); }`.
  - JavaScript: import the file's text (for example with Vite's `?inline`), call `sheet.replaceSync('@scope (.reports-panel) {' + css + '}')` and add the sheet to `document.adoptedStyleSheets`.
  - Not supported: `@import url(...) scope(...)`, and `@import` inside `@scope`.

## Overlays and drag ghosts

- Overlays inherit the theme where they are declared, not where they are anchored.
- **Angular 21.2+:** overlays render in place, in the top layer. Declare them inside the island. Earlier versions render them in `<body>`, with the page's theme.
- **Web Components:** popovers and dialogs stay in the component's shadow root. A tooltip or dropdown declared outside the island takes the page's theme.
- **Drag ghosts** render in `<body>`, with the page's theme (grid row dragging, chip dragging, tile manager). For `igxDrag`, set `[ghostHost]` to an element inside the island.

## Shadow DOM

- A theme file adopted by a shadow root applies to its host, so a custom element can be an island.
- Inside an island, don't adopt the page's theme file in a shadow root: it resets the subtree to the page's theme.

## Nested islands and elevations

- The closest island wins. Include inner islands after outer ones, as the `.ig-scrollbar` rule depends on the order.
- `$elevation: false` turns the shadows off in an island; `$elevation: true` turns them back on in a nested one. By default an island inherits the factor.
