/**
 * Tests for component-elements.ts: the component elements from igniteui-theming as the MCP uses them.
 */

import { ComponentElements } from "igniteui-theming";
import { describe, expect, it } from "vitest";
import {
  getComponentPlatformAvailability,
  getComponentSelector,
  getComponentsForPlatform,
  getComponentThemeAlias,
  getThemingSelector,
  isComponentAvailable,
} from "../../knowledge/component-elements.js";
import { COMPONENT_METADATA } from "../../knowledge/component-metadata.js";
import {
  COMPONENT_THEMES,
  resolveComponentName,
} from "../../knowledge/component-themes.js";

const PLATFORMS = ["angular", "webcomponents"] as const;

describe("Component elements", () => {
  describe("data", () => {
    it("has elements for every component that isn't a child", () => {
      for (const [name, metadata] of Object.entries(COMPONENT_METADATA)) {
        if (metadata.childOf) continue;
        expect(
          getComponentPlatformAvailability(name),
          `${name} should have elements`,
        ).toBeDefined();
      }
    });

    it("has no elements for child components", () => {
      for (const [name, metadata] of Object.entries(COMPONENT_METADATA)) {
        if (!metadata.childOf) continue;
        expect(ComponentElements[name], `${name} is a child`).toBeUndefined();
      }
    });

    it("identifies each element as one component only", () => {
      for (const platform of PLATFORMS) {
        const owners = new Map<string, string>();

        for (const name of Object.keys(ComponentElements)) {
          for (const element of getComponentSelector(name, platform)) {
            expect(
              owners.get(element),
              `${element} identifies both ${owners.get(element)} and ${name}`,
            ).toBeUndefined();
            owners.set(element, name);
          }
        }
      }
    });

    it("resolves each element to its component", () => {
      const offered = Object.keys(ComponentElements).filter(
        (name) => COMPONENT_METADATA[name] || COMPONENT_THEMES[name],
      );

      for (const platform of PLATFORMS) {
        for (const name of offered) {
          for (const element of getComponentSelector(name, platform)) {
            expect(resolveComponentName(element), element).toBe(name);
          }
        }
      }
    });

    it("aliases themes to components the MCP knows", () => {
      for (const name of Object.keys(COMPONENT_METADATA)) {
        const alias = getComponentThemeAlias(name);
        if (!alias) continue;
        expect(COMPONENT_METADATA, `${name} → ${alias}`).toHaveProperty(alias);
      }
    });
  });

  describe("getComponentSelector()", () => {
    it("returns the elements that are the component", () => {
      expect(getComponentSelector("avatar", "angular")).toEqual(["igx-avatar"]);
      expect(getComponentSelector("stepper", "webcomponents")).toEqual([
        "igc-stepper",
      ]);
    });

    it("returns an empty array for an unknown component", () => {
      expect(getComponentSelector("__nonexistent__", "angular")).toEqual([]);
    });

    it("uses the Web Components elements for React and Blazor", () => {
      expect(getComponentSelector("avatar", "react")).toEqual(["igc-avatar"]);
      expect(getComponentSelector("avatar", "blazor")).toEqual(["igc-avatar"]);
    });
  });

  describe("getThemingSelector()", () => {
    it("adds the parts where the theme declares its tokens", () => {
      expect(getThemingSelector("stepper", "webcomponents")).toEqual([
        "igc-stepper",
        "igc-step",
      ]);
      expect(getThemingSelector("calendar", "angular")).toContain(
        ".igx-date-picker",
      );
    });

    it("keeps the overlay content of components that render in an overlay", () => {
      expect(getThemingSelector("dialog", "angular")).toEqual([
        "igx-dialog",
        ".igx-dialog",
      ]);
      expect(getThemingSelector("drop-down", "angular")).toContain(
        ".igx-drop-down",
      );
    });

    it("returns the parts on a platform where the component has no elements", () => {
      expect(isComponentAvailable("label", "webcomponents")).toBe(false);
      expect(getThemingSelector("label", "webcomponents")).toEqual([
        "igc-radio-group",
      ]);
    });

    it("returns the component's own selectors when it has no parts", () => {
      expect(getThemingSelector("avatar", "angular")).toEqual(["igx-avatar"]);
      expect(getThemingSelector("textarea", "angular")).toEqual([
        ".igx-input-group--textarea-group",
      ]);
      expect(getThemingSelector("__nonexistent__", "angular")).toEqual([]);
    });

    it("uses the parent's Web Components selectors for a child component", () => {
      expect(getThemingSelector("nav-drawer-item", "webcomponents")).toEqual([
        "igc-nav-drawer",
      ]);
    });

    it("uses the parent's selectors for a child component", () => {
      expect(getThemingSelector("list-item", "angular")).toEqual(
        getThemingSelector("list", "angular"),
      );
    });
  });

  describe("availability", () => {
    it("is false where the component has no elements", () => {
      expect(isComponentAvailable("bottom-nav", "webcomponents")).toBe(false);
      expect(isComponentAvailable("list-item", "angular")).toBe(false);
      expect(isComponentAvailable("__nonexistent__", "angular")).toBe(false);
    });

    it("lists the components of a platform", () => {
      const angular = getComponentsForPlatform("angular");

      expect(angular).toContain("avatar");
      expect(angular).not.toContain("copy-to-clipboard");
      expect(angular).not.toContain("list-item");
    });

    it("reports both platforms", () => {
      expect(getComponentPlatformAvailability("time-picker")).toEqual({
        angular: true,
        webcomponents: false,
      });
      expect(
        getComponentPlatformAvailability("__nonexistent__"),
      ).toBeUndefined();
    });
  });
});
