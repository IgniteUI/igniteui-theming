import { describe, expect, it } from "vitest";
import {
  CHART_BRUSHES_COLOR_BLIND,
  CHART_BRUSHES_REGULAR,
} from "../../../knowledge/chart-colors.js";
import { handleGetChartSeriesColors } from "../../../tools/handlers/chart-colors.js";

describe("handleGetChartSeriesColors", () => {
  describe("default palette retrieval", () => {
    it("returns the full regular palette by default", async () => {
      const result = await handleGetChartSeriesColors({});
      const text = result.content[0].text;

      expect(text).toContain("regular, 10 colors");
      expect(text).toContain("var(--chart-brushes)");
      for (const color of CHART_BRUSHES_REGULAR) {
        expect(text).toContain(color);
      }
    });

    it("returns the color-blind palette when requested", async () => {
      const result = await handleGetChartSeriesColors({ mode: "color-blind" });
      const text = result.content[0].text;

      expect(text).toContain("color-blind, 10 colors");
      for (const color of CHART_BRUSHES_COLOR_BLIND) {
        expect(text).toContain(color);
      }
    });

    it("mentions the accessibility toggle only for the regular Sass palette", async () => {
      const regular = await handleGetChartSeriesColors({ output: "sass" });
      const colorBlind = await handleGetChartSeriesColors({
        mode: "color-blind",
        output: "sass",
      });

      expect(regular.content[0].text).toContain("$enhanced-accessibility");
      expect(colorBlind.content[0].text).not.toContain(
        "$enhanced-accessibility",
      );
    });
  });

  describe("single brush lookup by index", () => {
    it("returns the brush at the given 1-based index", async () => {
      const result = await handleGetChartSeriesColors({ index: 1 });
      const text = result.content[0].text;

      expect(text).toContain(CHART_BRUSHES_REGULAR[0]);
    });

    it("respects mode when looking up by index", async () => {
      const result = await handleGetChartSeriesColors({
        index: 2,
        mode: "color-blind",
      });
      const text = result.content[0].text;

      expect(text).toContain(CHART_BRUSHES_COLOR_BLIND[1]);
    });
  });

  describe("chart-type-aware guidance", () => {
    it("returns the token table and theme function for a known chart type", async () => {
      const result = await handleGetChartSeriesColors({
        chartType: "category-chart",
      });
      const text = result.content[0].text;

      expect(text).toContain("category-chart-theme()");
      expect(text).toContain("brushes");
      expect(text).toContain("negative-brushes");
      expect(text).toContain("fixed (chart-specific)");
    });

    it("uses the tokens() mixin, not the deprecated css-vars() mixin, in generated snippets", async () => {
      const result = await handleGetChartSeriesColors({
        chartType: "category-chart",
        output: "sass",
      });
      const text = result.content[0].text;

      expect(text).toContain("@include tokens($custom-theme);");
      expect(text).not.toContain("css-vars(");
    });

    it("mentions the theme-vs-component-property precedence", async () => {
      const result = await handleGetChartSeriesColors({
        chartType: "financial-chart",
      });

      expect(result.content[0].text).toContain("takes precedence");
    });

    it("returns an error with a sparkline-specific explanation", async () => {
      const result = await handleGetChartSeriesColors({
        chartType: "sparkline",
      });

      expect(result.isError).toBe(true);
      expect(result.content[0].text).toContain("intentionally out of scope");
    });

    it("returns an error with suggestions for an unknown chart type", async () => {
      const result = await handleGetChartSeriesColors({
        chartType: "not-a-real-chart",
      });

      expect(result.isError).toBe(true);
      expect(result.content[0].text).toContain("not found");
    });
  });

  describe("custom brush list validation", () => {
    it("accepts a valid, distinguishable custom brush list", async () => {
      const result = await handleGetChartSeriesColors({
        customBrushes: ["#4285f4", "#ea4335", "#fbbc05", "#34a853"],
      });
      const text = result.content[0].text;

      expect(result.isError).toBeUndefined();
      expect(text).toContain("is valid");
      expect(text).toContain("#4285f4, #ea4335, #fbbc05, #34a853");
    });

    it("rejects an invalid color in the custom list", async () => {
      const result = await handleGetChartSeriesColors({
        customBrushes: ["#4285f4", "not-a-color"],
      });

      expect(result.isError).toBe(true);
      expect(result.content[0].text).toContain("validation failed");
    });

    it("warns when fewer than the recommended minimum brushes are provided", async () => {
      const result = await handleGetChartSeriesColors({
        customBrushes: ["#4285f4"],
      });

      expect(result.content[0].text.toLowerCase()).toContain(
        "at least 3 distinguishable",
      );
    });

    it("describes a custom list as custom, not as the built-in palette", async () => {
      const result = await handleGetChartSeriesColors({
        platform: "angular",
        customBrushes: ["#4285f4", "#ea4335", "#fbbc05"],
      });
      const text = result.content[0].text;

      expect(text).toContain("**Custom brush list** (3 colors)");
      expect(text).not.toContain("palette** (regular");
      expect(text).not.toContain("var(--chart-brushes)");
      expect(text).not.toContain("$enhanced-accessibility");
    });

    it("rejects index combined with a custom list", async () => {
      const result = await handleGetChartSeriesColors({
        customBrushes: ["not-a-color"],
        index: 2,
      });

      expect(result.isError).toBe(true);
      expect(result.content[0].text).toContain("can't be combined");
    });

    it("warns about brushes with similar hues", async () => {
      const result = await handleGetChartSeriesColors({
        customBrushes: ["#ff0000", "#fe0101", "#0000ff"],
      });

      expect(result.content[0].text).toContain("similar hues");
    });
  });

  describe("output", () => {
    it("defaults to Sass for Angular and CSS for the other platforms", async () => {
      const angular = await handleGetChartSeriesColors({
        platform: "angular",
        chartType: "pie-chart",
      });
      const blazor = await handleGetChartSeriesColors({
        platform: "blazor",
        chartType: "pie-chart",
      });

      expect(angular.content[0].text).toContain("```scss");
      expect(blazor.content[0].text).toContain("```css");
    });

    it("sets the Financial Chart overlay outlines", async () => {
      const angular = await handleGetChartSeriesColors({
        platform: "angular",
        chartType: "financial-chart",
      });
      const react = await handleGetChartSeriesColors({
        platform: "react",
        chartType: "financial-chart",
      });

      expect(angular.content[0].text).toContain("$overlay-outlines:");
      expect(react.content[0].text).toContain(
        "--financial-chart-overlay-outlines:",
      );
    });

    it("compiles the chart theme for Angular CSS output", async () => {
      const result = await handleGetChartSeriesColors({
        platform: "angular",
        chartType: "pie-chart",
        customBrushes: ["#4285f4", "#ea4335", "#fbbc05"],
        output: "css",
      });

      expect(result.content[0].text).toContain(
        "--ig-pie-chart-brushes: #4285f4, #ea4335, #fbbc05;",
      );
    });

    it("uses the custom brushes in the Sass chart theme", async () => {
      const result = await handleGetChartSeriesColors({
        platform: "angular",
        chartType: "category-chart",
        customBrushes: ["#4285f4", "#ea4335", "#fbbc05"],
      });

      expect(result.content[0].text).toContain(
        "$brushes: (#4285f4, #ea4335, #fbbc05),",
      );
    });

    it("notes when the platform isn't specified", async () => {
      const result = await handleGetChartSeriesColors({});

      expect(result.content[0].text).toContain("Platform: Not specified");
    });
  });

  describe("Web Components, React and Blazor", () => {
    it("returns the custom properties the chart reads", async () => {
      const result = await handleGetChartSeriesColors({
        platform: "blazor",
        chartType: "category-chart",
      });
      const text = result.content[0].text;

      expect(text).toContain(
        `--category-chart-brushes: ${CHART_BRUSHES_REGULAR.slice(0, 4).join(", ")};`,
      );
      expect(text).toContain("--category-chart-outlines: ");
      expect(text).toContain("--category-chart-trend-line-brushes: ");
      expect(text).toContain("`--category-chart-negative-outlines`");
      expect(text).not.toContain("--category-chart-negative-brushes: ");
      expect(text).not.toContain("tokens(");
      expect(text).not.toContain("--ig-category-chart");
    });

    it("returns the same custom properties for Sass output", async () => {
      const result = await handleGetChartSeriesColors({
        platform: "webcomponents",
        chartType: "linear-gauge",
        customBrushes: ["#4285f4", "#ea4335", "#fbbc05"],
        output: "sass",
      });
      const text = result.content[0].text;

      expect(text).toContain("```scss");
      expect(text).toContain(
        "--linear-gauge-range-brushes: #4285f4, #ea4335, #fbbc05;",
      );
    });

    it("uses the ring series properties for the doughnut chart", async () => {
      const result = await handleGetChartSeriesColors({
        platform: "react",
        chartType: "doughnut-chart",
      });

      expect(result.content[0].text).toContain(
        "--doughnut-chart-ring-series-brushes",
      );
    });

    it("returns an error for a chart type without a component", async () => {
      const result = await handleGetChartSeriesColors({
        platform: "react",
        chartType: "shape-chart",
      });

      expect(result.isError).toBe(true);
    });

    it("doesn't validate the brushes of an unknown chart type", async () => {
      const result = await handleGetChartSeriesColors({
        platform: "react",
        chartType: "not-a-real-chart",
        customBrushes: ["#4285f4", "#ea4335", "#fbbc05"],
      });

      expect(result.isError).toBe(true);
      expect(result.content[0].text).not.toContain("is valid");
    });

    it("points to the chart custom properties for the palette", async () => {
      const result = await handleGetChartSeriesColors({
        platform: "webcomponents",
      });
      const text = result.content[0].text;

      expect(text).toContain(CHART_BRUSHES_REGULAR.join(", "));
      expect(text).toContain("--category-chart-brushes");
      expect(text).not.toContain("$enhanced-accessibility");
    });
  });
});
