/**
 * The elements of each component on Angular and Web Components, from igniteui-theming.
 *
 * A component's elements identify it: they resolve component names and decide on which platforms
 * it is available. Its theming selector adds the parts, the other selectors where the component's
 * theme declares its custom properties, such as overlay content. React and Blazor render the
 * Web Components elements.
 */

import { ComponentElements } from "igniteui-theming";
import { COMPONENT_METADATA } from "./component-metadata.js";
import type { Platform } from "./platforms/index.js";

type ElementsPlatform = "angular" | "webcomponents";

function elementsPlatform(platform: Platform): ElementsPlatform {
  return platform === "angular" ? "angular" : "webcomponents";
}

/**
 * The elements that are a component on a platform.
 * @param componentName - The component name, such as `avatar`.
 * @param platform - The target platform.
 * @returns The selectors, or an empty array if the component isn't on the platform.
 */
export function getComponentSelector(
  componentName: string,
  platform: Platform,
): string[] {
  return ComponentElements[componentName]?.[elementsPlatform(platform)] ?? [];
}

/**
 * The selectors a component's theme applies to on a platform: the component's elements and parts.
 * A child component, such as `list-item`, uses its parent's.
 * @param componentName - The component name.
 * @param platform - The target platform.
 * @returns The selectors, or an empty array if the component isn't on the platform.
 */
export function getThemingSelector(
  componentName: string,
  platform: Platform,
): string[] {
  const name = COMPONENT_METADATA[componentName]?.childOf ?? componentName;
  const elements = ComponentElements[name];
  const key = elementsPlatform(platform);

  return [...(elements?.[key] ?? []), ...(elements?.parts?.[key] ?? [])];
}

/**
 * The theme a component reuses, when it differs from the component's name, such as `grid` for `tree-grid`.
 * @param componentName - The component name.
 */
export function getComponentThemeAlias(
  componentName: string,
): string | undefined {
  const theme = ComponentElements[componentName]?.theme;

  return theme && theme !== componentName ? theme : undefined;
}

/**
 * Whether a component is available on a platform.
 * @param componentName - The component name.
 * @param platform - The target platform.
 */
export function isComponentAvailable(
  componentName: string,
  platform: Platform,
): boolean {
  return getComponentSelector(componentName, platform).length > 0;
}

/**
 * The components available on a platform.
 * @param platform - The target platform.
 */
export function getComponentsForPlatform(platform: Platform): string[] {
  return Object.keys(COMPONENT_METADATA).filter((name) =>
    isComponentAvailable(name, platform),
  );
}

/**
 * On which platforms a component is available.
 * @param componentName - The component name.
 * @returns The availability, or undefined if the component has no elements.
 */
export function getComponentPlatformAvailability(
  componentName: string,
): { angular: boolean; webcomponents: boolean } | undefined {
  if (!ComponentElements[componentName]) {
    return undefined;
  }

  return {
    angular: isComponentAvailable(componentName, "angular"),
    webcomponents: isComponentAvailable(componentName, "webcomponents"),
  };
}
