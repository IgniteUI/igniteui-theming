/**
 * Handler for create_component_theme tool.
 * Generates Sass code to customize a component's appearance.
 */

import { generateComponentTheme } from "../../generators/sass.js";
import {
  COMPONENT_METADATA,
  COMPONENT_NAMES,
  getComponentPlatformAvailability,
  getComponentTheme,
  getCompoundComponentInfo,
  getThemingSelector,
  getVariants,
  hasVariants,
  isComponentAvailable,
  resolveComponentName,
  searchComponents,
  validateTokens,
} from "../../knowledge/index.js";
import { PLATFORM_METADATA } from "../../knowledge/platforms/index.js";
import {
  DARK_SCOPE_PLACEHOLDER,
  SASS_USE_ASSEMBLY_NOTE,
  scopeSelector,
} from "../../utils/sass.js";
import { defaultDesignSystem } from "../../utils/types.js";
import type { CreateComponentThemeParams } from "../schemas.js";

/**
 * Build a warning note when a composed component is themed with non-primary tokens.
 * Returns the warning string or empty string if not applicable.
 */
function getComposedTokenWarning(
  componentName: string,
  tokenNames: string[],
): string {
  const compoundInfo = getCompoundComponentInfo(componentName);

  if (!compoundInfo?.composed) {
    return "";
  }

  const componentTheme = getComponentTheme(componentName);
  const primaryNames = new Set(
    (componentTheme?.primaryTokens ?? []).map((pt) => pt.name),
  );
  const nonPrimaryTokens = tokenNames.filter((t) => !primaryNames.has(t));

  if (nonPrimaryTokens.length === 0) {
    return "";
  }

  const primaryList = [...primaryNames].map((t) => `\`${t}\``).join(", ");

  return (
    "\n\n" +
    `⚠️ **Composed component notice:** \`${componentName}\` only needs the primary tokens (${primaryList}). ` +
    `The other ${nonPrimaryTokens.length} token(s) override auto-derived values, which may cause visual inconsistencies. ` +
    "If the user did not explicitly request these tokens, consider re-generating with only the primary tokens."
  );
}

/**
 * Build a note on covering both light and dark variants.
 * A single call produces one variant, and the app's dark-mode selector isn't known,
 * so the dark block has to be scoped by the agent.
 */
function getVariantNote(variant: string, selector: string | undefined): string {
  const example = selector
    ? ` (e.g. "${scopeSelector(DARK_SCOPE_PLACEHOLDER, selector)}")`
    : "";

  if (variant === "dark") {
    return `\n\n🌗 **Light & dark:** This block covers the dark variant only. Scope it under your app's dark-mode selector${example} so it doesn't override the light theme. Put that selector on a root element (\`html\` or \`body\`) so drag ghosts, which render in \`body\`, are included. For the light variant, call again with \`variant: "light"\` and token values for a light surface.`;
  }

  return `\n\n🌗 **Light & dark:** This block covers the light variant only. For a dark variant, call again with \`variant: "dark"\` and token values for a dark surface (usually different from these), and scope it under your app's dark-mode selector${example}.`;
}

export async function handleCreateComponentTheme(
  params: CreateComponentThemeParams,
) {
  const {
    platform,
    component,
    tokens,
    selector,
    name,
    output = params.platform === "angular" ? "sass" : "css",
    designSystem = defaultDesignSystem(platform),
    variant = "light",
  } = params;
  const normalizedComponent = resolveComponentName(component);

  if (!platform) {
    return {
      content: [
        {
          type: "text" as const,
          text: `**Error:** The \`platform\` parameter is required.

**Valid platforms:**
- \`angular\` - Ignite UI for Angular
- \`webcomponents\` - Ignite UI for Web Components
- \`react\` - Ignite UI for React
- \`blazor\` - Ignite UI for Blazor

Please specify which platform you're using to generate the correct variable prefixes and selectors.`,
        },
      ],
      isError: true,
    };
  }

  if (platform === "generic") {
    return {
      content: [
        {
          type: "text" as const,
          text: `**Error:** \`create_component_theme\` requires a specific Ignite UI product platform.

The \`"generic"\` platform is not supported for component theming because component selectors and variable prefixes are platform-specific and do not exist in generic mode.

**Valid platforms:**
- \`angular\` - Ignite UI for Angular
- \`webcomponents\` - Ignite UI for Web Components
- \`react\` - Ignite UI for React
- \`blazor\` - Ignite UI for Blazor`,
        },
      ],
      isError: true,
    };
  }

  // Validate component exists
  const theme = getComponentTheme(normalizedComponent);

  if (!theme) {
    const suggestions = searchComponents(normalizedComponent);
    const componentList =
      suggestions.length > 0
        ? suggestions.slice(0, 10)
        : COMPONENT_NAMES.slice(0, 15);

    return {
      content: [
        {
          type: "text" as const,
          text: `**Error:** Component "${component}" not found.

${suggestions.length > 0 ? "**Similar components:**" : "**Available components:**"}
${componentList.map((c) => `- ${c}`).join("\n")}

**Tip:** Use \`get_component_design_tokens\` first to discover valid component names and their tokens.`,
        },
      ],
      isError: true,
    };
  }

  // Check if component is a base variant component (button, icon-button)
  // These components require specific variants for theming
  if (hasVariants(normalizedComponent)) {
    const variants = getVariants(normalizedComponent);
    return {
      content: [
        {
          type: "text" as const,
          text: `**Error:** The \`${component}\` component has multiple variants and requires a specific variant for theming.

**Available variants:**
${variants.map((v) => `- \`${v}\``).join("\n")}

Please use \`create_component_theme\` with one of the specific variant names above.

**Tip:** Use \`get_component_design_tokens\` with a specific variant (e.g., \`${variants[0]}\`) to see available tokens.`,
        },
      ],
      isError: true,
    };
  }

  if (platform) {
    // For child components, check parent's availability
    const metadata = COMPONENT_METADATA[normalizedComponent];
    const availabilityTarget = metadata?.childOf ?? normalizedComponent;
    const isAvailable = isComponentAvailable(availabilityTarget, platform);

    if (!isAvailable) {
      const availability = getComponentPlatformAvailability(availabilityTarget);
      const availablePlatforms: string[] = [];

      if (availability?.angular) availablePlatforms.push("Angular");
      if (availability?.webcomponents)
        availablePlatforms.push("Web Components");

      const error = `**Error:** The \`${component}\` component is not available on ${PLATFORM_METADATA[platform]?.name ?? platform}. ${availablePlatforms.length > 0 ? `It is available on: ${availablePlatforms.join(", ")}.` : ""}`;

      return {
        content: [{ type: "text" as const, text: error }],
        isError: true,
      };
    }
  }

  // Validate tokens
  const tokenNames = Object.keys(tokens);

  if (tokenNames.length === 0) {
    return {
      content: [
        {
          type: "text" as const,
          text: `**Error:** No tokens provided. At least one token must be specified.

Use \`get_component_design_tokens\` with component "${component}" to see available tokens.`,
        },
      ],
      isError: true,
    };
  }

  const validation = validateTokens(normalizedComponent, tokenNames);

  if (!validation.isValid) {
    return {
      content: [
        {
          type: "text" as const,
          text: `**Error:** Invalid token(s) for component "${component}":
${validation.invalidTokens.map((t) => `- \`${t}\``).join("\n")}

**Valid tokens for ${component}:**
${validation.validTokens
  .slice(0, 20)
  .map((t) => `- \`${t}\``)
  .join(
    "\n",
  )}${validation.validTokens.length > 20 ? `\n... and ${validation.validTokens.length - 20} more` : ""}

Use \`get_component_design_tokens\` to see all tokens with descriptions.`,
        },
      ],
      isError: true,
    };
  }

  // Determine the selector
  let finalSelector = selector;

  if (!finalSelector && platform) {
    // Get platform-specific default selector
    const selectors = getThemingSelector(normalizedComponent, platform);

    if (selectors.length > 0) {
      // Use the first selector as default
      finalSelector = selectors[0];
    }
  }

  if (output === "css") {
    try {
      const { generateComponentThemeCss, formatCssOutput } = await import(
        "../../generators/css.js"
      );

      const result = await generateComponentThemeCss({
        platform,
        component: normalizedComponent,
        tokens,
        selector: finalSelector,
        name,
        designSystem,
        variant,
      });

      // Build response
      const responseParts: string[] = [];

      responseParts.push(result.description);
      responseParts.push("");

      // Platform info
      const platformNote = platform
        ? `Platform: ${PLATFORM_METADATA[platform]?.name ?? platform}`
        : "Platform: Not specified (generic output). Specify `platform` for optimized imports.";
      responseParts.push(platformNote);

      // Design system info
      responseParts.push(
        `Design System: ${designSystem.charAt(0).toUpperCase() + designSystem.slice(1)} (${variant})`,
      );

      // Selector info
      if (finalSelector) {
        responseParts.push(`Selector: \`${finalSelector}\``);
      }

      responseParts.push("");
      responseParts.push("```css");
      responseParts.push(
        formatCssOutput(result.css, result.description).trimEnd(),
      );
      responseParts.push("```");

      // Add usage hint
      responseParts.push("");
      responseParts.push("---");
      responseParts.push(
        "**Usage:** Include this CSS in your stylesheet or add it to your application's global styles.",
      );

      // Composed component warning (if applicable)
      const cssWarning = getComposedTokenWarning(
        normalizedComponent,
        Object.keys(tokens),
      );

      return {
        content: [
          {
            type: "text" as const,
            text:
              responseParts.join("\n") +
              cssWarning +
              getVariantNote(variant, finalSelector),
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: "text" as const,
            text: `**Error generating CSS:** ${error instanceof Error ? error.message : String(error)}`,
          },
        ],
        isError: true,
      };
    }
  }

  // Generate the Sass code (original behavior)
  try {
    const result = generateComponentTheme({
      platform,
      licensed: params.licensed,
      component: normalizedComponent,
      tokens,
      selector: finalSelector,
      name,
      designSystem,
      variant,
    });

    // Build response
    const responseParts: string[] = [];

    responseParts.push(result.description);
    responseParts.push("");

    // Platform info
    const platformNote = platform
      ? `Platform: ${PLATFORM_METADATA[platform]?.name ?? platform}`
      : "Platform: Not specified (generic output). Specify `platform` for optimized imports.";
    responseParts.push(platformNote);

    // Design system info
    responseParts.push(
      `Design System: ${designSystem.charAt(0).toUpperCase() + designSystem.slice(1)} (${variant})`,
    );

    // Selector info
    if (finalSelector) {
      responseParts.push(`Selector: \`${finalSelector}\``);
    }

    responseParts.push("");
    responseParts.push(`Variables created: ${result.variables.join(", ")}`);
    responseParts.push("");
    responseParts.push("```scss");
    responseParts.push(result.code.trimEnd());
    responseParts.push("```");
    responseParts.push(SASS_USE_ASSEMBLY_NOTE);

    // Add usage hint
    responseParts.push("");
    responseParts.push("---");
    responseParts.push(
      "**Usage:** Import this Sass file in your main styles file, or include the code in your theme file.",
    );

    // Composed component warning (if applicable)
    const sassWarning = getComposedTokenWarning(
      normalizedComponent,
      Object.keys(tokens),
    );

    return {
      content: [
        {
          type: "text" as const,
          text:
            responseParts.join("\n") +
            sassWarning +
            getVariantNote(variant, finalSelector),
        },
      ],
    };
  } catch (error) {
    return {
      content: [
        {
          type: "text" as const,
          text: `**Error generating theme:** ${error instanceof Error ? error.message : String(error)}`,
        },
      ],
      isError: true,
    };
  }
}
