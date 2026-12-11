/**
 * Tests for tool handler functions.
 *
 * These tests verify that handlers:
 * 1. Return the correct MCP response format
 * 2. Include expected content in responses
 * 3. Handle validation and warnings correctly
 */

import { describe, expect, it } from "vitest";
import { handleCreateComponentTheme } from "../../../tools/handlers/component-theme.js";
import { handleCreateCustomPalette } from "../../../tools/handlers/custom-palette.js";
import { handleCreateElevations } from "../../../tools/handlers/elevations.js";
import {
  handleSetRoundness,
  handleSetSize,
  handleSetSpacing,
} from "../../../tools/handlers/layout.js";
import { handleCreatePalette } from "../../../tools/handlers/palette.js";
import { handleCreateTheme } from "../../../tools/handlers/theme.js";
import { handleCreateTypography } from "../../../tools/handlers/typography.js";
import { compileString } from "../../../utils/compiler.js";
import {
  SASS_USE_ASSEMBLY_NOTE,
  SASS_USE_INLINE_COMMENT,
} from "../../../utils/sass.js";
import { themingImporter } from "../../../utils/theming-resolve.js";

describe("handleCreatePalette", () => {
  it("returns MCP response format", async () => {
    const result = await handleCreatePalette({
      primary: "#2ab759",
      secondary: "#f7bd32",
      surface: "white",
    });

    expect(result).toHaveProperty("content");
    expect(result.content).toBeInstanceOf(Array);
    expect(result.content[0]).toHaveProperty("type", "text");
    expect(result.content[0]).toHaveProperty("text");
  });

  it("includes generated Sass code", async () => {
    const result = await handleCreatePalette({
      platform: "angular",
      primary: "#2ab759",
      secondary: "#f7bd32",
      surface: "white",
    });

    const text = result.content[0].text;
    expect(text).toContain("```scss");
    expect(text).toContain("palette(");
    expect(text).toContain("$primary: #2ab759");
  });

  it("shows platform info when specified", async () => {
    const result = await handleCreatePalette({
      platform: "angular",
      primary: "#2ab759",
      secondary: "#f7bd32",
      surface: "white",
    });

    const text = result.content[0].text;
    expect(text).toContain("Ignite UI for Angular");
  });

  it("shows platform hint when not specified (Sass output)", async () => {
    const result = await handleCreatePalette({
      output: "sass",
      primary: "#2ab759",
      secondary: "#f7bd32",
      surface: "white",
    });

    const text = result.content[0].text;
    expect(text).toContain("Platform: Not specified");
    expect(text).toContain("Specify `platform`");
  });

  it("includes validation warnings for incorrect surface/variant", async () => {
    const result = await handleCreatePalette({
      primary: "#2ab759",
      secondary: "#f7bd32",
      surface: "#121212", // dark surface for light variant
      variant: "light",
    });

    const text = result.content[0].text;
    expect(text).toContain("Warning");
    expect(text).toContain("surface");
  });

  it("includes variable names in response (Sass output)", async () => {
    const result = await handleCreatePalette({
      platform: "angular",
      primary: "#2ab759",
      secondary: "#f7bd32",
      surface: "white",
      name: "my-brand",
    });

    const text = result.content[0].text;
    expect(text).toContain("$my-brand-palette");
  });

  it("includes inline @use placement comment in generated Sass", async () => {
    const result = await handleCreatePalette({
      platform: "angular",
      primary: "#2ab759",
      secondary: "#f7bd32",
      surface: "white",
    });

    const text = result.content[0].text;
    expect(text).toContain(SASS_USE_INLINE_COMMENT);
  });

  it("includes assembly note after Sass code block", async () => {
    const result = await handleCreatePalette({
      platform: "angular",
      primary: "#2ab759",
      secondary: "#f7bd32",
      surface: "white",
    });

    const text = result.content[0].text;
    expect(text).toContain(SASS_USE_ASSEMBLY_NOTE);
  });

  describe("generator and scales", () => {
    const colors = {
      primary: "#0078d4",
      secondary: "#2b88d8",
      surface: "#ffffff",
    };
    const shade = (text: string, name: string) =>
      text.match(new RegExp(`--ig-${name}: [^;]+;`))?.[0];

    it("builds a legacy palette in CSS output", async () => {
      const result = await handleCreatePalette({
        ...colors,
        output: "css",
        generator: "legacy",
      });

      const text = result.content[0].text;
      expect(text).toContain("--ig-primary-500: #0078d4");
      expect(text).toContain("hsl(from var(--ig-primary-500)");
    });

    it("applies the requested scale in CSS output", async () => {
      const fitted = await handleCreatePalette({ ...colors, output: "css" });
      const scaled = await handleCreatePalette({
        ...colors,
        output: "css",
        scales: "carbon",
      });
      const { css: carbon } = await compileString(
        `@use 'igniteui-theming/sass/color' as *;
        :root {
          @include palette(palette(${colors.primary}, ${colors.secondary}, ${colors.surface}, $scales: 'carbon'));
        }`,
        { importers: [themingImporter], style: "expanded" },
      );

      for (const name of ["primary-50", "primary-900", "gray-100"]) {
        const expected = shade(carbon, name);

        expect(expected).toBeDefined();
        expect(expected).not.toBe(shade(fitted.content[0].text, name));
        expect(shade(scaled.content[0].text, name)).toBe(expected);
      }
    });

    it("passes generator and scales to palette() in Sass output", async () => {
      const result = await handleCreatePalette({
        ...colors,
        output: "sass",
        generator: "legacy",
        scales: { gray: "carbon" },
      });

      const text = result.content[0].text;
      expect(text).toContain("$generator: 'legacy'");
      expect(text).toContain("$scales: ('gray': 'carbon')");
    });

    it("passes generator and scales to palette() for Angular", async () => {
      const result = await handleCreatePalette({
        ...colors,
        platform: "angular",
        generator: "legacy",
        scales: "carbon",
      });

      const text = result.content[0].text;
      expect(text).toContain('@use "igniteui-angular/theming"');
      expect(text).toContain("$generator: 'legacy'");
      expect(text).toContain("$scales: 'carbon'");
    });
  });
});

describe("handleCreateTheme", () => {
  const baseThemeParams = {
    platform: "angular" as const,
    primaryColor: "#2ab759",
    secondaryColor: "#f7bd32",
    surfaceColor: "white",
    includeTypography: true,
    includeElevations: true,
    includeSpacing: true,
  };

  it("returns MCP response format", async () => {
    const result = await handleCreateTheme(baseThemeParams);

    expect(result).toHaveProperty("content");
    expect(result.content).toBeInstanceOf(Array);
    expect(result.content[0]).toHaveProperty("type", "text");
    expect(result.content[0]).toHaveProperty("text");
  });

  it("includes generated Sass code", async () => {
    const result = await handleCreateTheme(baseThemeParams);

    const text = result.content[0].text;
    expect(text).toContain("```scss");
    expect(text).toContain("palette");
  });

  it("passes generator and scales to the Angular palette", async () => {
    const result = await handleCreateTheme({
      ...baseThemeParams,
      platform: "angular",
      output: "sass",
      generator: "legacy",
      scales: { gray: "carbon" },
    });

    const text = result.content[0].text;
    expect(text).toContain("$generator: 'legacy'");
    expect(text).toContain("$scales: ('gray': 'carbon')");
  });

  it("includes typography when not explicitly excluded", async () => {
    const result = await handleCreateTheme(baseThemeParams);

    const text = result.content[0].text;
    expect(text).toContain("typography");
  });

  it("excludes typography when requested", async () => {
    const result = await handleCreateTheme({
      ...baseThemeParams,
      includeTypography: false,
    });

    const text = result.content[0].text;
    expect(text).not.toContain("@include typography(");
  });

  it("accepts extreme seed colors without a luminance warning", async () => {
    for (const primaryColor of ["#fafafa", "#050a14"]) {
      const result = await handleCreateTheme({
        ...baseThemeParams,
        primaryColor,
      });
      const text = result.content[0].text;

      expect(text).not.toContain("luminance");
      expect(text).not.toContain("SUITABILITY");
    }
  });

  it("shows Angular-specific content for angular platform", async () => {
    const result = await handleCreateTheme({
      ...baseThemeParams,
      platform: "angular",
    });

    const text = result.content[0].text;
    expect(text).toContain("Angular");
    expect(text).toContain("core()");
    expect(text).toContain("theme(");
  });

  it("shows Web Components-specific content for webcomponents platform", async () => {
    const result = await handleCreateTheme({
      ...baseThemeParams,
      platform: "webcomponents",
    });

    const text = result.content[0].text;
    // WC defaults to CSS output — platform name appears in CSS response
    expect(text).toContain("Web Components");
    expect(text).toContain("```css");
  });

  it("shows React-specific platform name for react platform", async () => {
    const result = await handleCreateTheme({
      ...baseThemeParams,
      platform: "react",
    });

    const text = result.content[0].text;
    // React defaults to CSS output — platform name appears in CSS response
    expect(text).toContain("Platform: Ignite UI for React");
    expect(text).toContain("```css");
  });

  it("shows Blazor-specific platform name for blazor platform", async () => {
    const result = await handleCreateTheme({
      ...baseThemeParams,
      platform: "blazor",
    });

    const text = result.content[0].text;
    // Blazor defaults to CSS output — platform name appears in CSS response
    expect(text).toContain("Platform: Ignite UI for Blazor");
    expect(text).toContain("```css");
  });

  it("includes inline @use placement comment in generated Sass", async () => {
    const result = await handleCreateTheme(baseThemeParams);

    const text = result.content[0].text;
    expect(text).toContain(SASS_USE_INLINE_COMMENT);
  });

  it("includes assembly note after Sass code block", async () => {
    const result = await handleCreateTheme(baseThemeParams);

    const text = result.content[0].text;
    expect(text).toContain(SASS_USE_ASSEMBLY_NOTE);
  });

  it("puts an island's typography and theme in its scope, after the palette, without core()", async () => {
    const result = await handleCreateTheme({
      ...baseThemeParams,
      platform: "webcomponents",
      designSystem: "indigo",
      variant: "dark",
      surfaceColor: "#222",
      output: "sass" as const,
      scope: ".reports-panel",
    });

    const text = result.content[0].text;
    expect(text).not.toContain("@include core(");
    expect(text).toMatch(/^\$custom-dark-palette: palette\(/m);
    expect(text).toMatch(
      /^\.reports-panel \{\n {2}@include typography\([^\n]*\);\n {2}@include theme\([^\n]*\);\n\}$/m,
    );
    expect(text).toContain(
      '<igc-theme-provider theme="indigo" variant="dark">',
    );
    expect(text).toContain("theming://guidance/theme-islands");
  });

  it("leaves core() out of an Angular island", async () => {
    const result = await handleCreateTheme({
      ...baseThemeParams,
      scope: ".reports-panel",
    });

    const text = result.content[0].text;
    expect(text).not.toContain("@include core(");
    expect(text).toMatch(/^\.reports-panel \{\n {2}@include typography\(/m);
    expect(text).toMatch(
      /^ {2}@include theme\(\n {4}\$palette: [^\n]+,\n {4}\$schema: \$light-material-schema\n {2}\);\n\}$/m,
    );
  });

  it("compiles an island's CSS to its scope", async () => {
    const result = await handleCreateTheme({
      ...baseThemeParams,
      platform: "react",
      output: "css",
      scope: ".reports-panel",
    });

    const text = result.content[0].text;
    expect(text).toMatch(
      /^\.reports-panel \{\n {2}--ig-theme: bootstrap;\n {2}--ig-theme-variant: light;$/m,
    );
    expect(text).toMatch(/^ {2}--ig-primary-500: rgb\(/m);
    expect(text).not.toMatch(/^:root, :scope, :host \{/m);
    expect(text).toContain(
      '<IgrThemeProvider theme="bootstrap" variant="light">',
    );
  });
});

describe("handleCreateTypography", () => {
  it("returns MCP response format", async () => {
    const result = await handleCreateTypography({
      platform: "angular",
      fontFamily: "Roboto",
    });

    expect(result).toHaveProperty("content");
    expect(result.content).toBeInstanceOf(Array);
    expect(result.content[0]).toHaveProperty("type", "text");
  });

  it("includes typography mixin in code", async () => {
    const result = await handleCreateTypography({
      platform: "angular",
      fontFamily: "Roboto",
    });

    const text = result.content[0].text;
    expect(text).toContain("```scss");
    expect(text).toContain("@include typography(");
    expect(text).toContain("Roboto");
  });

  it("uses specified design system type scale", async () => {
    const result = await handleCreateTypography({
      platform: "angular",
      fontFamily: "Inter",
      designSystem: "indigo",
    });

    const text = result.content[0].text;
    expect(text).toContain("$indigo-type-scale");
  });
});

describe("layout handlers", () => {
  it("set_size returns size override code", async () => {
    const result = await handleSetSize({
      size: "small",
      component: "flat-button",
      platform: "webcomponents",
    });

    const text = result.content[0].text;
    expect(text).toContain("--ig-size: 1;");
    expect(text).toContain('igc-button[variant="flat"]');
  });

  it("set_spacing requires spacing and returns override code", async () => {
    const result = await handleSetSpacing({
      spacing: 0.75,
      scope: ".compact",
    });

    const text = result.content[0].text;
    expect(text).toContain("--ig-spacing: 0.75;");
    expect(text).toContain(".compact");
  });

  it("set_roundness returns radius factor override", async () => {
    const result = await handleSetRoundness({
      radiusFactor: 0.8,
      component: "avatar",
      platform: "angular",
    });

    const text = result.content[0].text;
    expect(text).toContain("--ig-radius-factor: 0.8;");
    expect(text).toContain("igx-avatar");
  });

  it("set_size with generic platform and component merges selectors like undefined", async () => {
    const resultGeneric = await handleSetSize({
      size: "small",
      component: "avatar",
      platform: "generic",
    });

    const resultUndefined = await handleSetSize({
      size: "small",
      component: "avatar",
    });

    // Both should produce the same merged-selectors output
    expect(resultGeneric.content[0].text).toBe(resultUndefined.content[0].text);
  });

  it("set_size with generic platform and scope works correctly", async () => {
    const result = await handleSetSize({
      size: "large",
      scope: ".my-section",
      platform: "generic",
    });

    const text = result.content[0].text;
    expect(text).toContain("--ig-size: 3;");
    expect(text).toContain(".my-section");
  });

  it("set_size without a component or scope uses the root selector of the themes", async () => {
    const result = await handleSetSize({ size: "medium" });

    expect(result.content[0].text).toContain(
      ":root,\n:scope,\n:host\n{\n  --ig-size: 2;\n}",
    );
  });
});

describe("handleCreateElevations", () => {
  it("returns MCP response format", async () => {
    const result = await handleCreateElevations({ platform: "angular" });

    expect(result).toHaveProperty("content");
    expect(result.content).toBeInstanceOf(Array);
    expect(result.content[0]).toHaveProperty("type", "text");
  });

  it("includes elevations mixin in code", async () => {
    const result = await handleCreateElevations({ platform: "angular" });

    const text = result.content[0].text;
    expect(text).toContain("```scss");
    expect(text).toContain("@include elevations(");
  });

  it("uses material elevations by default", async () => {
    const result = await handleCreateElevations({ platform: "angular" });

    const text = result.content[0].text;
    expect(text).toContain("$material-elevations");
  });

  it("uses indigo elevations when specified", async () => {
    const result = await handleCreateElevations({
      platform: "angular",
      designSystem: "indigo",
    });

    const text = result.content[0].text;
    expect(text).toContain("$indigo-elevations");
  });
});

describe("handleCreateCustomPalette", () => {
  it("returns MCP response format", async () => {
    const result = await handleCreateCustomPalette({
      primary: { mode: "shades", baseColor: "#2ab759" },
      secondary: { mode: "shades", baseColor: "#f7bd32" },
      surface: { mode: "shades", baseColor: "white" },
    });

    expect(result).toHaveProperty("content");
    expect(result.content).toBeInstanceOf(Array);
    expect(result.content[0]).toHaveProperty("type", "text");
  });

  it("generates palette with shades mode", async () => {
    const result = await handleCreateCustomPalette({
      platform: "angular",
      primary: { mode: "shades", baseColor: "#2ab759" },
      secondary: { mode: "shades", baseColor: "#f7bd32" },
      surface: { mode: "shades", baseColor: "white" },
    });

    const text = result.content[0].text;
    expect(text).toContain("```scss");
    expect(text).toContain("shades(");
  });

  it("shows validation errors for invalid colors", async () => {
    const result = await handleCreateCustomPalette({
      primary: { mode: "shades", baseColor: "not-a-color" },
      secondary: { mode: "shades", baseColor: "#f7bd32" },
      surface: { mode: "shades", baseColor: "white" },
    });

    const text = result.content[0].text;
    expect(text).toContain("Validation Failed");
    expect(text).toContain("Invalid");
  });

  it("shows which colors use shades mode", async () => {
    const result = await handleCreateCustomPalette({
      primary: { mode: "shades", baseColor: "#2ab759" },
      secondary: { mode: "shades", baseColor: "#f7bd32" },
      surface: { mode: "shades", baseColor: "white" },
    });

    const text = result.content[0].text;
    expect(text).toContain("shades() function");
  });

  it("supports explicit shade definitions", async () => {
    const result = await handleCreateCustomPalette({
      primary: {
        mode: "explicit",
        shades: {
          "50": "#e8f5e9",
          "100": "#c8e6c9",
          "200": "#a5d6a7",
          "300": "#81c784",
          "400": "#66bb6a",
          "500": "#4caf50",
          "600": "#43a047",
          "700": "#388e3c",
          "800": "#2e7d32",
          "900": "#1b5e20",
          A100: "#b9f6ca",
          A200: "#69f0ae",
          A400: "#00e676",
          A700: "#00c853",
        },
      },
      secondary: { mode: "shades", baseColor: "#f7bd32" },
      surface: { mode: "shades", baseColor: "white" },
    });

    const text = result.content[0].text;
    expect(text).toContain("explicit shades");
  });
});

describe("handleCreateComponentTheme", () => {
  it("tells agents how to add a scoped dark variant after a light call", async () => {
    const result = await handleCreateComponentTheme({
      platform: "webcomponents",
      component: "avatar",
      tokens: { background: "#ff5722" },
      output: "css",
    });

    const text = result.content[0].text;
    expect(text).toContain('variant: "dark"');
    expect(text).toContain('".your-dark-scope igc-avatar"');
  });

  it("tells agents to scope a dark call and add the light variant", async () => {
    const result = await handleCreateComponentTheme({
      platform: "angular",
      component: "avatar",
      variant: "dark",
      tokens: { background: "#ff5722" },
      output: "sass",
    });

    const text = result.content[0].text;
    expect(text).toContain('".your-dark-scope igx-avatar"');
    expect(text).toContain('variant: "light"');
  });

  it("returns error when platform is not provided", async () => {
    const result = await handleCreateComponentTheme({
      component: "avatar",
      tokens: {
        background: "#ff5722",
      },
    } as any);

    expect(result.isError).toBe(true);
    const text = result.content[0].text;
    expect(text).toContain("Error");
    expect(text).toContain("platform");
    expect(text).toContain("required");
  });

  it("returns error when platform is generic", async () => {
    const result = await handleCreateComponentTheme({
      platform: "generic",
      component: "avatar",
      tokens: {
        background: "#ff5722",
      },
    });

    expect(result.isError).toBe(true);
    const text = result.content[0].text;
    expect(text).toContain("Error");
    expect(text).toContain("generic");
    expect(text).toContain("not supported");
  });

  it("resolves linear progress phrasing to progress-linear", async () => {
    const result = await handleCreateComponentTheme({
      platform: "angular",
      component: "linear progress",
      tokens: {
        "fill-color-info": "#ff5722",
      },
    });

    expect(result.isError).toBeUndefined();
    expect(result.content[0].text).toContain("progress-linear");
  });

  it("suggests progress components for common typo phrasing", async () => {
    const result = await handleCreateComponentTheme({
      platform: "angular",
      component: "pogress",
      tokens: {
        background: "#ff5722",
      },
    });

    expect(result.isError).toBe(true);

    const text = result.content[0].text;
    expect(text).toContain('Component "pogress" not found.');
    expect(text).toContain("**Similar components:**");
    expect(text).toContain("- progress-circular");
    expect(text).toContain("- progress-linear");
  });

  it("returns MCP response format for valid component", async () => {
    const result = await handleCreateComponentTheme({
      platform: "webcomponents",
      designSystem: "material",
      variant: "light",
      component: "avatar",
      tokens: {
        background: "#ff5722",
      },
    });

    expect(result).toHaveProperty("content");
    expect(result.content).toBeInstanceOf(Array);
    expect(result.content[0]).toHaveProperty("type", "text");
    expect(result.content[0]).toHaveProperty("text");
  });

  it("generates Sass code when output is sass (webcomponents)", async () => {
    const result = await handleCreateComponentTheme({
      platform: "webcomponents",
      designSystem: "material",
      variant: "light",
      component: "avatar",
      output: "sass",
      tokens: {
        background: "#ff5722",
      },
    });

    const text = result.content[0].text;
    expect(text).toContain("```scss");
    expect(text).toContain("avatar-theme(");
    expect(text).toContain("$background: #ff5722");
    expect(text).toContain("igc-avatar"); // Platform-specific selector
    expect(text).toContain("@include tokens("); // tokens mixin
  });

  it("generates CSS code when output is css", async () => {
    const result = await handleCreateComponentTheme({
      platform: "webcomponents",
      designSystem: "material",
      variant: "light",
      component: "avatar",
      tokens: {
        background: "#ff5722",
      },
      output: "css",
    });

    const text = result.content[0].text;
    expect(text).toContain("```css");
    expect(text).toContain("--ig-avatar-background:");
    expect(text).toContain("#ff5722");
  });

  it("returns error for base button component (has variants)", async () => {
    const result = await handleCreateComponentTheme({
      platform: "webcomponents",
      designSystem: "material",
      variant: "light",
      component: "button",
      tokens: {
        background: "#ff5722",
      },
    });

    const text = result.content[0].text;
    expect(result.isError).toBe(true);
    expect(text).toContain("Error");
    expect(text).toContain("multiple variants");
    expect(text).toContain("flat-button");
    expect(text).toContain("contained-button");
    expect(text).toContain("outlined-button");
    expect(text).toContain("fab-button");
  });

  it("returns error for base icon-button component (has variants)", async () => {
    const result = await handleCreateComponentTheme({
      platform: "webcomponents",
      designSystem: "material",
      variant: "light",
      component: "icon-button",
      tokens: {
        background: "#ff5722",
      },
    });

    const text = result.content[0].text;
    expect(result.isError).toBe(true);
    expect(text).toContain("Error");
    expect(text).toContain("multiple variants");
    expect(text).toContain("flat-icon-button");
    expect(text).toContain("contained-icon-button");
    expect(text).toContain("outlined-icon-button");
  });

  it("works with specific button variant (flat-button)", async () => {
    const result = await handleCreateComponentTheme({
      platform: "webcomponents",
      designSystem: "material",
      variant: "light",
      component: "flat-button",
      output: "sass",
      tokens: {
        background: "#ff5722",
      },
    });

    const text = result.content[0].text;
    expect(result.isError).not.toBe(true);
    expect(text).toContain("```scss");
    expect(text).toContain("flat-button-theme(");
  });

  it("works with components that have no variants (avatar)", async () => {
    const result = await handleCreateComponentTheme({
      platform: "webcomponents",
      designSystem: "material",
      variant: "light",
      component: "avatar",
      output: "sass",
      tokens: {
        background: "#ff5722",
      },
    });

    const text = result.content[0].text;
    expect(result.isError).not.toBe(true);
    expect(text).toContain("```scss");
    expect(text).toContain("avatar-theme(");
  });

  it("validates tokens and returns error for invalid token", async () => {
    const result = await handleCreateComponentTheme({
      platform: "webcomponents",
      designSystem: "material",
      variant: "light",
      component: "avatar",
      tokens: {
        invalidToken: "#ff5722",
      },
    });

    const text = result.content[0].text;
    expect(result.isError).toBe(true);
    expect(text).toContain("Error");
    expect(text).toContain("invalidToken");
  });

  it("uses correct prefix for Angular platform", async () => {
    const result = await handleCreateComponentTheme({
      component: "avatar",
      platform: "angular",
      designSystem: "material",
      variant: "light",
      tokens: {
        background: "#ff5722",
      },
      output: "css",
    });

    const text = result.content[0].text;
    expect(text).toContain("igx-avatar"); // Angular selector
    expect(text).toContain("--ig-avatar-background:");
  });

  it("includes platform-specific selector when platform is provided", async () => {
    const result = await handleCreateComponentTheme({
      component: "avatar",
      platform: "webcomponents",
      designSystem: "material",
      variant: "light",
      tokens: {
        background: "#ff5722",
      },
      output: "css",
    });

    const text = result.content[0].text;
    expect(text).toContain("igc-avatar");
  });

  it("includes design system and variant in response", async () => {
    const result = await handleCreateComponentTheme({
      component: "avatar",
      platform: "webcomponents",
      designSystem: "bootstrap",
      variant: "dark",
      tokens: {
        background: "#ff5722",
      },
    });

    const text = result.content[0].text;
    expect(text).toContain("Bootstrap");
    expect(text).toContain("dark");
  });

  it("defaults to the platform's design system, light, when not specified", async () => {
    const webcomponents = await handleCreateComponentTheme({
      component: "avatar",
      platform: "webcomponents",
      tokens: { background: "#ff5722" },
    });
    const angular = await handleCreateComponentTheme({
      component: "avatar",
      platform: "angular",
      tokens: { background: "#ff5722" },
    });

    expect(webcomponents.content[0].text).toContain(
      "Design System: Bootstrap (light)",
    );
    expect(angular.content[0].text).toContain(
      "Design System: Material (light)",
    );
  });

  it("includes schema parameter in generated Sass code", async () => {
    const result = await handleCreateComponentTheme({
      component: "avatar",
      platform: "webcomponents",
      designSystem: "bootstrap",
      variant: "light",
      output: "sass",
      tokens: {
        background: "#ff5722",
      },
    });

    const text = result.content[0].text;
    expect(text).toContain("$schema: $bootstrap-avatar");
  });

  // ===== Child Component Tests =====

  it("uses parent selector for child component (Sass)", async () => {
    const result = await handleCreateComponentTheme({
      platform: "angular",
      component: "list-item",
      tokens: {
        "item-background": "#ff0000",
      },
    });

    expect(result.isError).toBeUndefined();

    const text = result.content[0].text;

    // Should use parent's selector (igx-list), not child's (igx-list-item)
    expect(text).toContain("igx-list {");
    expect(text).not.toContain("igx-list-item {");

    // Should use parent's theme function
    expect(text).toContain("list-theme(");
  });

  it("uses parent selector for child component (CSS output)", async () => {
    const result = await handleCreateComponentTheme({
      platform: "webcomponents",
      component: "list-item",
      output: "css",
      tokens: {
        "item-background": "#ff0000",
      },
    });

    expect(result.isError).toBeUndefined();

    const text = result.content[0].text;

    // Should scope to parent's selector
    expect(text).toContain("igc-list");
  });

  it("textarea alias still uses own selector (not parent)", async () => {
    const result = await handleCreateComponentTheme({
      platform: "angular",
      component: "textarea",
      tokens: {
        "box-background": "#ffffff",
      },
    });

    expect(result.isError).toBeUndefined();

    const text = result.content[0].text;

    // textarea is a same-element alias, should use its own selector
    expect(text).toContain(".igx-input-group--textarea-group");
  });

  it("includes inline @use placement comment in generated Sass", async () => {
    const result = await handleCreateComponentTheme({
      platform: "webcomponents",
      component: "avatar",
      output: "sass",
      tokens: { background: "#ff5722" },
    });

    const text = result.content[0].text;
    expect(text).toContain(SASS_USE_INLINE_COMMENT);
  });

  it("includes assembly note after Sass code block", async () => {
    const result = await handleCreateComponentTheme({
      platform: "webcomponents",
      component: "avatar",
      output: "sass",
      tokens: { background: "#ff5722" },
    });

    const text = result.content[0].text;
    expect(text).toContain(SASS_USE_ASSEMBLY_NOTE);
  });

  it("CSS output does not include inline comment or assembly note", async () => {
    const result = await handleCreateComponentTheme({
      platform: "webcomponents",
      component: "avatar",
      output: "css",
      tokens: { background: "#ff5722" },
    });

    const text = result.content[0].text;
    expect(text).not.toContain(SASS_USE_INLINE_COMMENT);
    expect(text).not.toContain(SASS_USE_ASSEMBLY_NOTE);
  });
});
