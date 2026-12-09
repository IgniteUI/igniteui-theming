/**
 * Handler for get_chart_series_colors tool.
 * Retrieves the shared chart series brush palette (regular/color-blind),
 * per-chart-type color-token guidance, and optionally validates a
 * user-supplied custom brush list.
 */

import {
  formatCssOutput,
  generateChartThemeCss,
} from "../../generators/css.js";
import {
  CHART_TYPES,
  type ChartColorToken,
  type ChartTypeColorInfo,
  chartsReadThemeTokens,
  getChartBrushPalette,
  getChartTypeColorTokens,
} from "../../knowledge/chart-colors.js";
import { PLATFORM_METADATA } from "../../knowledge/platforms/index.js";
import {
  analyzeColorsWithHue,
  DEFAULT_HUE_TOLERANCE,
  huesAreClose,
  validateColorsInBatch,
} from "../../utils/color.js";
import {
  formatValidationMessages,
  validationFailure,
  validationSuccess,
} from "../../utils/result.js";
import { generateChartThemeSass } from "../../utils/sass.js";
import type { OutputFormat, Platform } from "../../utils/types.js";
import type { GetChartSeriesColorsParams } from "../schemas.js";

const MIN_RECOMMENDED_BRUSHES = 3;

const GUIDANCE_URI = "theming://guidance/colors/charts";

type Mode = "regular" | "color-blind";

function response(text: string, isError?: boolean) {
  return {
    content: [{ type: "text" as const, text }],
    ...(isError ? { isError } : {}),
  };
}

function platformNote(platform?: Platform): string {
  return platform
    ? `Platform: ${PLATFORM_METADATA[platform]?.name ?? platform}`
    : "Platform: Not specified (generic output). Specify `platform` for optimized code.";
}

function codeBlock(output: OutputFormat, code: string): string[] {
  return [output === "sass" ? "```scss" : "```css", code.trimEnd(), "```"];
}

function brushList(output: OutputFormat, brushes: string[]): string {
  return output === "sass" ? `(${brushes.join(", ")})` : brushes.join(", ");
}

export async function handleGetChartSeriesColors(
  params: GetChartSeriesColorsParams,
) {
  const {
    mode = "regular",
    index,
    chartType,
    customBrushes,
    platform,
  } = params;
  const output = params.output ?? (platform === "angular" ? "sass" : "css");
  const palette = getChartBrushPalette(mode);

  if (index !== undefined && customBrushes) {
    return response(
      "`index` looks up the built-in palette and can't be combined with `customBrushes`.",
      true,
    );
  }

  if (index !== undefined) {
    return response(singleBrushText(mode, index, palette));
  }

  const info = chartType ? getChartTypeColorTokens(chartType) : undefined;

  if (chartType && !info) {
    return response(chartTypeNotFoundText(chartType), true);
  }

  if (info && !chartsReadThemeTokens(platform) && info.cssPrefix === null) {
    return response(
      `${info.displayName} has no ${PLATFORM_METADATA[platform as Platform].name} component.`,
      true,
    );
  }

  const lines: string[] = [];

  if (customBrushes) {
    const validation = await validateCustomBrushes(customBrushes);

    if (validation.isError) {
      return response(validation.text, true);
    }

    lines.push(validation.text, "");
  }

  lines.push(platformNote(platform), "");

  if (info && chartType) {
    const brushes = customBrushes ?? palette.slice(0, 4);
    lines.push(
      ...(await chartTypeLines(chartType, info, brushes, output, platform)),
    );
  } else {
    lines.push(
      ...(customBrushes
        ? customBrushLines(customBrushes, output)
        : paletteLines(mode, palette, output, platform)),
    );
  }

  return response(lines.join("\n"));
}

/**
 * Validates a user-supplied brush list: each color must parse, and similar hues are flagged.
 */
async function validateCustomBrushes(
  customBrushes: string[],
): Promise<{ text: string; isError: boolean }> {
  const colorMap = Object.fromEntries(
    customBrushes.map((color, i) => [`brush-${i + 1}`, color]),
  );

  const validity = await validateColorsInBatch(colorMap);
  const invalidBrushes = customBrushes.filter(
    (_, i) => !validity[`brush-${i + 1}`],
  );

  if (invalidBrushes.length > 0) {
    const result = validationFailure(
      invalidBrushes.map((color) => ({
        field: color,
        message: `"${color}" could not be resolved as a valid CSS color by Sass.`,
        suggestion:
          "Use a hex, rgb(), hsl(), or named CSS color that Sass can parse.",
      })),
    );

    return {
      text: [
        `**Custom brush list validation failed** (${invalidBrushes.length}/${customBrushes.length} invalid)`,
        "",
        formatValidationMessages(result),
      ].join("\n"),
      isError: true,
    };
  }

  const analysis = await analyzeColorsWithHue(colorMap);
  const warnings: string[] = [];

  if (customBrushes.length < MIN_RECOMMENDED_BRUSHES) {
    warnings.push(
      `Only ${customBrushes.length} brush(es) provided. Most chart series palettes work best with at least ${MIN_RECOMMENDED_BRUSHES} distinguishable colors.`,
    );
  }

  const entries = Object.entries(analysis);
  for (let i = 0; i < entries.length; i++) {
    for (let j = i + 1; j < entries.length; j++) {
      const [keyA, dataA] = entries[i];
      const [keyB, dataB] = entries[j];

      if (huesAreClose(dataA.hue, dataB.hue, DEFAULT_HUE_TOLERANCE)) {
        const colorA = customBrushes[Number(keyA.replace("brush-", "")) - 1];
        const colorB = customBrushes[Number(keyB.replace("brush-", "")) - 1];
        warnings.push(
          `"${colorA}" and "${colorB}" have similar hues (within ${DEFAULT_HUE_TOLERANCE}°) and may be hard to visually distinguish as separate series.`,
        );
      }
    }
  }

  const lines = [
    `**Custom brush list is valid** (${customBrushes.length} colors)`,
  ];

  if (warnings.length > 0) {
    const result = validationSuccess(
      warnings.map((message) => ({ message, severity: "warning" as const })),
    );
    lines.push("", formatValidationMessages(result));
  }

  return { text: lines.join("\n"), isError: false };
}

function singleBrushText(mode: Mode, index: number, palette: string[]): string {
  const color = palette[index - 1];

  return [
    `Chart series brush ${index} of 10 (${mode} palette): \`${color}\``,
    "",
    ...codeBlock("css", color),
  ].join("\n");
}

function paletteLines(
  mode: Mode,
  brushes: string[],
  output: OutputFormat,
  platform?: Platform,
): string[] {
  const lines = [
    `**Chart series brush palette** (${mode}, ${brushes.length} colors)`,
    "",
    ...codeBlock(output, brushList(output, brushes)),
    "",
  ];

  if (chartsReadThemeTokens(platform)) {
    lines.push("Charts resolve the palette through `var(--chart-brushes)`.");

    if (mode === "regular" && output === "sass") {
      lines.push(
        "Switch every chart to the color-blind palette with `@include configure-colors($enhanced-accessibility: true);`.",
      );
    }
  } else {
    lines.push(
      "Charts on this platform default to their own built-in palette. Set this one as a chart's custom property, such as `--category-chart-brushes`.",
    );
  }

  lines.push("", chartTypeHint());

  return lines;
}

function customBrushLines(brushes: string[], output: OutputFormat): string[] {
  return [
    `**Custom brush list** (${brushes.length} colors)`,
    "",
    ...codeBlock(output, brushList(output, brushes)),
    "",
    chartTypeHint(),
  ];
}

function chartTypeHint(): string {
  return `Pass \`chartType\` (one of: ${CHART_TYPES.join(", ")}) to get the code for a chart type.`;
}

async function chartTypeLines(
  chartType: string,
  info: ChartTypeColorInfo,
  brushes: string[],
  output: OutputFormat,
  platform?: Platform,
): Promise<string[]> {
  const seriesTokens = info.colorTokens.filter(
    (t) => t.defaultSource === "series",
  );

  if (!chartsReadThemeTokens(platform)) {
    const prefix = info.cssPrefix ?? chartType;
    const declarations = seriesTokens.map(
      (t) => `  --${prefix}-${t.name}: ${brushes.join(", ")};`,
    );

    return [
      `**${info.displayName}** — custom properties`,
      "",
      tokenTable(
        info.colorTokens,
        "Custom property",
        (t) => `\`--${prefix}-${t.name}\``,
      ),
      "",
      `The chart reads these when it's added to the page, so load them before it renders. A color-list property set on the chart, such as \`brushes\` (\`Brushes\` in Blazor), takes precedence. See ${GUIDANCE_URI}.`,
      "",
      ...codeBlock(output, [":root {", ...declarations, "}"].join("\n")),
    ];
  }

  const sass = generateChartThemeSass(
    info.themeFunctionName,
    seriesTokens.map((t) => t.name),
    brushes,
  );
  const code =
    output === "sass"
      ? sass
      : formatCssOutput(
          await generateChartThemeCss(sass),
          `${info.displayName} theme`,
        );

  return [
    `**${info.displayName}** — \`${info.themeFunctionName}()\``,
    "",
    tokenTable(info.colorTokens, "Default", (t) =>
      t.defaultSource === "series"
        ? "shared series palette"
        : "fixed (chart-specific)",
    ),
    "",
    `This sets the theme default. A color-list property set on the chart, such as \`brushes\`, takes precedence. See ${GUIDANCE_URI}.`,
    "",
    ...codeBlock(output, code),
  ];
}

function tokenTable(
  tokens: ChartColorToken[],
  header: string,
  column: (token: ChartColorToken) => string,
): string {
  return [
    `| Token | ${header} | Description |`,
    "|---|---|---|",
    ...tokens.map((t) => `| \`${t.name}\` | ${column(t)} | ${t.description} |`),
  ].join("\n");
}

function chartTypeNotFoundText(chartType: string): string {
  const suggestions = CHART_TYPES.filter((t) =>
    t.includes(chartType.toLowerCase()),
  );

  const notes =
    chartType.toLowerCase() === "sparkline"
      ? "\n\nSparkline is intentionally out of scope: its color tokens (`brush`, `low-marker-brush`, etc.) are singular and default from the `primary` palette, not this shared series palette."
      : "";

  return [
    `Chart type "${chartType}" not found.${notes}`,
    "",
    suggestions.length > 0
      ? `**Similar chart types:** ${suggestions.join(", ")}`
      : `**Available chart types:** ${CHART_TYPES.join(", ")}`,
  ].join("\n");
}
