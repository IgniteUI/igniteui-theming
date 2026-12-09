/**
 * Sass code generator for Ignite UI Theming.
 * Generates valid Sass code that uses the igniteui-theming library.
 *
 * Supported platforms:
 * - Angular: Uses `igniteui-angular/theming` with `core()` and `theme()` mixins
 * - Web Components, React, Blazor and standalone: Use `typography()` and `theme()` from the
 *   igniteui-theming modules the theme uses
 */

import {
  COMPONENT_METADATA,
  getThemingSelector,
} from "../knowledge/component-metadata.js";
import { getComponentTheme } from "../knowledge/component-themes.js";
import { generateAngularThemeSass } from "../knowledge/platforms/angular.js";
import { SCHEMAS as SCHEMA_PRESETS } from "../knowledge/platforms/common.js";
import { TYPOGRAPHY_PRESETS } from "../knowledge/typography.js";
import {
  appendShadeArgs,
  componentSchemaVariable,
  componentThemeStatements,
  componentThemeUses,
  generateHeader,
  generatePresetImports,
  generateThemeSass,
  generateUseStatement,
  quoteFontFamily,
  SASS_USE_INLINE_COMMENT,
  toVariableName,
} from "../utils/sass.js";
import {
  type CreateElevationsInput,
  type CreatePaletteInput,
  type CreateThemeInput,
  type CreateTypographyInput,
  type DesignSystem,
  defaultDesignSystem,
  type GeneratedCode,
  type Platform,
  type ThemeVariant,
} from "../utils/types.js";

export type {
  ElevationsCodeOptions,
  PaletteCodeOptions,
  PaletteCodeResult,
  TypographyCodeOptions,
} from "../utils/sass.js";
// Re-export utilities for external use
export {
  appendShadeArgs,
  generateElevationsCode,
  generateHeader,
  generatePaletteCode,
  generatePresetImports,
  generateTypographyCode,
  generateUseStatement,
  quoteFontFamily,
  toVariableName,
} from "../utils/sass.js";

/**
 * Generate a palette definition.
 */
export function generatePalette(input: CreatePaletteInput): GeneratedCode {
  const variant = input.variant ?? "light";
  const name = input.name ? toVariableName(input.name) : `custom-${variant}`;
  const varName = `$${name}-palette`;

  // Primary, secondary, and surface are required by the Sass palette() function
  const paletteArgs: string[] = [
    `$primary: ${input.primary}`,
    `$secondary: ${input.secondary}`,
    `$surface: ${input.surface}`,
  ];

  // Optional colors
  if (input.gray) paletteArgs.push(`$gray: ${input.gray}`);
  if (input.info) paletteArgs.push(`$info: ${input.info}`);
  if (input.success) paletteArgs.push(`$success: ${input.success}`);
  if (input.warn) paletteArgs.push(`$warn: ${input.warn}`);
  if (input.error) paletteArgs.push(`$error: ${input.error}`);

  appendShadeArgs(paletteArgs, input);

  const code = `${generateHeader(`${variant} palette with primary color ${input.primary}`)}
${generateUseStatement(input.platform, input.licensed, "igniteui-theming/sass/color")}

// Custom ${variant} palette
${varName}: palette(
  ${paletteArgs.join(",\n  ")}
);

// Apply the palette (generates CSS custom properties)
@include palette(${varName});
`;

  return {
    code,
    description: `Generated a ${variant} color palette with primary color ${input.primary}`,
    variables: [varName],
  };
}

/**
 * Generate typography setup.
 */
export function generateTypography(
  input: CreateTypographyInput,
): GeneratedCode {
  const designSystem: DesignSystem =
    input.designSystem ?? defaultDesignSystem(input.platform);
  const typeScaleVar = `$${designSystem}-type-scale`;

  // Get the typeface from preset
  const preset = TYPOGRAPHY_PRESETS[designSystem];
  const typeface = input.fontFamily || preset.typeface;

  const presetImports = generatePresetImports({
    platform: input.platform,
    includeTypography: true,
  });

  const imports = [
    generateUseStatement(
      input.platform,
      input.licensed,
      "igniteui-theming/sass/typography",
    ),
    ...presetImports,
  ].join("\n");

  const code = `${generateHeader(`Typography setup using ${designSystem} type scale`)}
${imports}

// Typography setup with ${designSystem} type scale
@include typography(
  $font-family: ${quoteFontFamily(typeface)},
  $type-scale: ${typeScaleVar}
);
`;

  return {
    code,
    description: `Generated typography setup using ${designSystem} design system with font family ${typeface}`,
    variables: [typeScaleVar],
  };
}

/**
 * Generate elevations setup.
 */
export function generateElevations(
  input: CreateElevationsInput,
): GeneratedCode {
  const preset = input.designSystem ?? "material";
  const elevationsVar = `$${preset}-elevations`;

  const presetImports = generatePresetImports({
    platform: input.platform,
    includeElevations: true,
  });

  const imports = [
    generateUseStatement(
      input.platform,
      input.licensed,
      "igniteui-theming/sass/elevations",
    ),
    ...presetImports,
  ].join("\n");

  const code = `${generateHeader(`Elevations setup using ${preset} preset`)}
${imports}

// Elevations setup with ${preset} shadows
@include elevations(${elevationsVar});
`;

  return {
    code,
    description: `Generated elevations setup using ${preset} preset (25 elevation levels)`,
    variables: [elevationsVar],
  };
}

/**
 * Generate a complete theme (palette + typography + elevations).
 *
 * - `angular`: Uses `igniteui-angular/theming` with `core()` and `theme()` mixins
 * - Every other platform, and no platform: Uses `typography()` and `theme()` from the
 *   igniteui-theming modules the theme uses
 */
export function generateTheme(input: CreateThemeInput): GeneratedCode {
  const platform = input.platform;
  const designSystem: DesignSystem =
    input.designSystem ?? defaultDesignSystem(input.platform);
  const variant = input.variant ?? "light";

  // Use platform-specific generators if platform is specified
  switch (platform) {
    case "angular":
      return generateAngularTheme(input, designSystem, variant);
    default:
      return generateGlobalTheme(input, designSystem, variant);
  }
}

/**
 * Generate Angular-specific theme using core() and theme() mixins.
 */
function generateAngularTheme(
  input: CreateThemeInput,
  designSystem: DesignSystem,
  variant: ThemeVariant,
): GeneratedCode {
  const code = generateAngularThemeSass({
    designSystem,
    variant,
    primaryColor: input.primaryColor,
    secondaryColor: input.secondaryColor,
    surfaceColor: input.surfaceColor,
    customPaletteName: input.name
      ? `$${toVariableName(input.name)}-palette`
      : undefined,
    fontFamily: input.fontFamily,
    includeTypography: input.includeTypography !== false,
    scope: input.scope,
  });

  const variables: string[] = [];
  if (input.name) {
    variables.push(`$${toVariableName(input.name)}-palette`);
  }
  variables.push(`$${variant}-${designSystem}-schema`);
  if (input.includeTypography !== false) {
    // If custom font family provided, we're not using the preset variable
    if (!input.fontFamily) {
      variables.push(`$${designSystem}-typeface`);
    }
    variables.push(`$${designSystem}-type-scale`);
  }

  return {
    code,
    description: `Generated Angular ${variant} theme based on ${designSystem} design system`,
    variables,
  };
}

const PLATFORM_NAMES: Record<Exclude<Platform, "angular">, string> = {
  webcomponents: "Ignite UI for Web Components",
  react: "Ignite UI for React",
  blazor: "Ignite UI for Blazor",
  generic: "Ignite UI Theming",
};

/**
 * Generate a theme with `typography()` and `theme()` from the igniteui-theming modules it uses.
 */
function generateGlobalTheme(
  input: CreateThemeInput,
  designSystem: DesignSystem,
  variant: ThemeVariant,
): GeneratedCode {
  const platform = input.platform === "angular" ? undefined : input.platform;
  const { code, variables } = generateThemeSass({
    designSystem,
    variant,
    platform,
    primaryColor: input.primaryColor,
    secondaryColor: input.secondaryColor,
    surfaceColor: input.surfaceColor,
    paletteName: input.name ? toVariableName(input.name) : undefined,
    generator: input.generator,
    scales: input.scales,
    fontFamily: input.fontFamily,
    includeTypography: input.includeTypography !== false,
    includeElevations: input.includeElevations !== false,
    scope: input.scope,
  });
  const target = PLATFORM_NAMES[platform ?? "generic"];

  return {
    code: `${generateHeader(`${target}: ${variant} theme based on the ${designSystem} design system`)}

${code}`,
    description: `Generated ${target} ${variant} theme based on ${designSystem} design system`,
    variables,
  };
}

// ============================================================================
// Component Theme Generator
// ============================================================================

/**
 * Input for generating a component theme.
 */
export interface CreateComponentThemeInput {
  platform: Platform;
  /** Whether to use licensed @infragistics package (Angular only, defaults to false) */
  licensed?: boolean;
  /** Design system (defaults to the platform's, see `defaultDesignSystem()`) */
  designSystem?: DesignSystem;
  /** Theme variant - light or dark (defaults to 'light') */
  variant?: ThemeVariant;
  /** Component name (e.g., "flat-button", "avatar") */
  component: string;
  /** Token name-value pairs */
  tokens: Record<string, string | number>;
  /** Optional CSS selector to scope the theme */
  selector?: string;
  /** Optional custom variable name */
  name?: string;
}

/**
 * Generate Sass code for a component theme.
 */
export function generateComponentTheme(
  input: CreateComponentThemeInput,
): GeneratedCode {
  const theme = getComponentTheme(input.component);

  if (!theme) {
    throw new Error(`Unknown component: ${input.component}`);
  }

  const designSystem: DesignSystem =
    input.designSystem ?? defaultDesignSystem(input.platform);
  const variant: ThemeVariant = input.variant ?? "light";
  const themeFn = theme.themeFunctionName;
  // For child components, derive variable name from parent to avoid
  // generating a separate variable that signals "different theme"
  const themeComponentName =
    COMPONENT_METADATA[input.component]?.childOf ?? input.component;
  const themeName = input.name
    ? `$${toVariableName(input.name)}`
    : `$custom-${themeComponentName}-theme`;

  // Determine selector - use platform-specific theming selector as default
  // For child components, this resolves to the parent's selector
  const defaultSelectors = getThemingSelector(input.component, input.platform);
  const selector =
    input.selector ||
    (defaultSelectors.length > 0 ? defaultSelectors[0] : input.component);

  // igniteui-angular/theming forwards the theme functions and the full schemas
  const angular = input.platform === "angular";
  const uses = angular
    ? [generateUseStatement(input.platform, input.licensed)]
    : [SASS_USE_INLINE_COMMENT, ...componentThemeUses(theme, variant)];
  const schema = angular
    ? SCHEMA_PRESETS[variant][designSystem]
    : componentSchemaVariable(theme, designSystem, variant);

  const sections = [
    generateHeader(`Custom ${themeComponentName} theme`),
    ...uses,
    "",
    ...componentThemeStatements({
      themeName,
      themeFunction: themeFn,
      schema,
      tokens: input.tokens,
      selector,
      label: themeComponentName,
    }),
  ];

  const code = `${sections.join("\n")}\n`;

  return {
    code,
    description: `Generated custom ${themeComponentName} theme with ${Object.keys(input.tokens).length} token(s) using ${designSystem} design system (${variant} variant)`,
    variables: [themeName],
  };
}
