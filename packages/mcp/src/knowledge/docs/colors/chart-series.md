# Ignite UI Theming - Chart Series Colors

## The Shared Series Brush Palette

Ignite UI charts pull their default categorical colors from **one shared palette of 10 colors**, not from the primary/secondary/gray palette used by other components. This palette is identical across all four design systems (Material, Fluent, Bootstrap, Indigo) and both light and dark variants — there is no per-theme variation to configure.

Two variants of this palette exist:

- **Regular** — the default, visually distinct categorical colors.
- **Color-blind** — an alternate palette chosen for better distinguishability under common color vision deficiencies.

In Angular, both are exposed as a single CSS custom property, `--chart-brushes`, set once at `:root, :scope, :host` by the chart theme mixin. Web Components, React and Blazor charts use their own built-in palette; see [Web Components, React and Blazor](#web-components-react-and-blazor).

```scss
--chart-brushes: var(--ig-chart-brushes, #{color.chart-brushes()});
```

Switch to the color-blind palette with the `configure-colors` mixin:

```scss
@use 'igniteui-theming/sass/color' as *;

.enhanced-accessibility {
  @include configure-colors($enhanced-accessibility: true);
}
```

Individual chart theme tokens whose value is the literal keyword `series` (see the token table below) resolve to `var(--chart-brushes)` automatically — you don't reference the palette directly unless you want to inspect or override its raw values.

## ⚠️ Theme Default vs. Component Override (read this first)

Setting Sass theme brushes only changes the **default** color for chart instances rendered with that theme. Every in-scope chart component also exposes its own color-list properties directly (e.g. Angular's `brushes`, `outlines`, `markerBrushes`, `markerOutlines`, `rangeBrushes`, `rangeOutlines` inputs). **A value bound on the component instance takes precedence over the Sass theme default.**

If you change `category-chart-theme($brushes: ...)` and a chart still doesn't reflect the new colors, check whether the app is also binding `[brushes]` (or the equivalent property in your framework) on that chart instance — the component-level value wins.

For Angular, `get_chart_series_colors` generates a chart theme, as Sass or compiled CSS. For Web Components, React and Blazor, it generates the custom properties their charts read. It doesn't generate component bindings.

## Per-Chart-Type Color Tokens

Each theme function below accepts arguments for its list-valued series color tokens. Passing an explicit list overrides `series` (the shared palette) with your own colors. Tokens marked "fixed default" resolve to a specific hardcoded value rather than the shared palette, even though they still accept custom color lists.

| Chart Type | Theme Function | Tokens (default source) |
|---|---|---|
| Category Chart | `category-chart-theme()` | `brushes` (series), `marker-brushes` (series), `outlines` (series), `marker-outlines` (series), `trend-line-brushes` (series), `negative-brushes` (fixed default: red, for Waterfall-style negative values), `negative-outlines` (fixed default: red) |
| Data Chart | `data-chart-theme()` | `brushes` (series), `marker-brushes` (series), `outlines` (series), `marker-outlines` (series) |
| Doughnut Chart | `doughnut-chart-theme()` | `brushes` (series), `outlines` (series) |
| Pie Chart | `pie-chart-theme()` | `brushes` (series), `outlines` (series) |
| Funnel Chart | `funnel-chart-theme()` | `brushes` (series), `outlines` (series) |
| Shape Chart | `shape-chart-theme()` | `brushes` (series), `marker-brushes` (series), `outlines` (series), `marker-outlines` (series), `trend-line-brushes` (series) |
| Financial Chart | `financial-chart-theme()` | `brushes` (series), `outlines` (series), `marker-brushes` (series), `marker-outlines` (series), `negative-brushes` (series), `negative-outlines` (series), `indicator-brushes` (series), `indicator-negative-brushes` (series), `overlay-brushes` (series), `trend-line-brushes` (series), `volume-brushes` (series), `volume-outlines` (series) |
| Linear Gauge | `linear-gauge-theme()` | `range-brushes` (series), `range-outlines` (series) |
| Radial Gauge | `radial-gauge-theme()` | `range-brushes` (series), `range-outlines` (series) |
| Bullet Graph | `bullet-graph-theme()` | `range-brushes` (series), `range-outlines` (series) |

Note that Financial Chart's `negative-brushes`/`negative-outlines` default to the **shared series palette** (`series`), unlike Category Chart's `negative-brushes`/`negative-outlines`, which default to a **fixed red** intended for Waterfall-style contextual coloring. Always check the "default source" column rather than assuming consistent behavior across chart types.

## Overriding Series Colors in Sass

Pass an explicit color list to any of the tokens above to override the shared palette for that chart instance's theme:

```scss
@use 'igniteui-theming/sass/themes' as *;
@use 'igniteui-theming/sass/themes/charts' as *;

$custom-chart-theme: category-chart-theme(
  $brushes: (#4285f4, #ea4335, #fbbc05, #34a853),
  $marker-brushes: (#4285f4, #ea4335, #fbbc05, #34a853),
);

@include tokens($custom-chart-theme);
```

`tokens()` is the current mixin for emitting a theme's CSS custom properties — it superseded the deprecated `css-vars()` mixin (which now just forwards to `tokens($theme, $mode: 'scoped')` internally). Chart themes are applied globally, so use the default `'global'` mode at the top level of the stylesheet as shown above, which writes to `:root, :scope, :host`, matching the pattern the framework itself uses in `themes/charts/_theme.scss` (`@include tokens(category-chart-theme($schema: $schema));`).

In Angular, you can also override the shared palette globally (affecting every chart using `series` for a given token) by setting the `--ig-chart-brushes` CSS custom property, which the theme mixin reads before falling back to the built-in palette:

```css
:root {
  --ig-chart-brushes: #4285f4, #ea4335, #fbbc05, #34a853;
}
```

## Web Components, React and Blazor

These charts don't read the Sass chart themes. The `--ig-*` properties that `tokens()` emits, `--ig-chart-brushes` and `configure-colors()` have no effect on them. Each chart reads unprefixed custom properties when it's added to the page:

- `--<chart-type>-<token>`, such as `--category-chart-brushes` or `--linear-gauge-range-brushes`.
- The Doughnut Chart's colors belong to its ring series: `--doughnut-chart-ring-series-brushes` and `--doughnut-chart-ring-series-outlines`.
- The unprefixed `--brushes`, `--outlines` and so on apply to every chart type, and the prefixed properties override them.
- These platforms have no Shape Chart.

```css
:root {
  --category-chart-brushes: #4285f4, #ea4335, #fbbc05, #34a853;
  --category-chart-marker-brushes: #4285f4, #ea4335, #fbbc05, #34a853;
}
```

- Replace `:root` with any selector that contains the chart to scope the colors.
- Load the CSS before the chart renders. A chart doesn't pick up changes made after it's added to the page.
- A color-list property set on the chart, such as `brushes` (`Brushes` in Blazor), takes precedence.
- Call `get_chart_series_colors` with `platform` and `chartType` for the properties of a chart type.

## Not Covered by This Guidance

Two chart-adjacent color surfaces are intentionally **not** covered here:

- **Sparkline** colors (`brush`, `low-marker-brush`, `high-marker-brush`, `first-marker-brush`, `last-marker-brush`, `negative-brush`, `normal-range-fill`, `trend-line-brush`) are all **singular**, not list-valued, and default from the `primary` palette color rather than the shared series brushes — a different theming model from the charts above.
- **Selection/highlight colors** (`selectionBrush`, `focusBrush`, `selectionMode`) are component-only properties with no discovered Sass theme equivalent.

## Legend Colors

Legend swatches (`IgxDataLegendComponent`, `IgxItemLegendComponent`, etc.) derive automatically from each series' actual brush — there is no separate "legend color" theme token to set.
