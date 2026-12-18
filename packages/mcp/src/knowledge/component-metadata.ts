/**
 * Describes how a child component's token value is derived from a source token.
 */
export interface TokenDerivation {
  /** Source token: 'componentName.tokenName' */
  from: string;
  /** Transform to apply to the source value */
  transform: "identity" | "adaptive-contrast" | "dynamic-shade";
  /** Optional transform arguments (e.g., shade amount for dynamic-shade) */
  args?: Record<string, string | number>;
}

/**
 * Information about a compound component (one that contains multiple themeable sub-components).
 */
export interface CompoundInfo {
  /** Description of what the compound component contains */
  description: string;
  /** Related theme functions needed for full customization */
  relatedThemes: string[];
  /** Token derivation rules. Key: 'childTheme.childToken' */
  tokenDerivations?: Record<string, TokenDerivation>;
  /** Free-form guidance for edge cases */
  guidance?: string;
  /**
   * When true, the framework internally generates themes for relatedThemes from the parent's primary tokens
   * LLMs should NOT generate separate child themes for relatedThemes.
   */
  composed?: boolean;
}

const GRID_COMPOUND_INFO: CompoundInfo = {
  description:
    "The grid is a complex compound component with many themeable parts including filtering, editing, pagination, toolbar and more.",
  relatedThemes: [
    "action-strip",
    "grid-summary",
    "grid-toolbar",
    "column-actions",
    "paginator",
    "checkbox",
    "chip",
    "list",
    "input-group",
    "flat-button",
    "outlined-button",
    "flat-icon-button",
    "outlined-icon-button",
  ],
  composed: true,
  guidance: `The grid's theme will automatically derive the related themes for all related child components.`,
};

export interface ComponentMetadata {
  /** The React and Blazor component names, such as `IgrNavDrawer` and `IgbNavDrawer`. */
  names?: { react?: string; blazor?: string };
  /** Optional synonym aliases for search (synonyms only, not word-order permutations). */
  aliases?: string[];
  /** Parent component name for child sub-components. When set, theming scope uses the parent's selector instead of the child's own. Mutually exclusive with `compound`. */
  childOf?: string;
  /** Present only for components with variant-specific themes (e.g., button) */
  variants?: string[];
  /** Theme param name -> key emitted as `--ig-<theme>-<key>`, for params the theme function renames. */
  tokenAliases?: Record<string, string>;
  /** Present only for compound components */
  compound?: CompoundInfo;
}

/**
 * The MCP's data about each component. The elements and themes of the components come from
 * igniteui-theming; see `component-elements.ts`.
 */
export const COMPONENT_METADATA: Record<string, ComponentMetadata> = {
  accordion: {
    names: { react: "IgrAccordion", blazor: "IgbAccordion" },
  },
  "accordion-body": {
    childOf: "accordion",
  },
  "accordion-header": {
    childOf: "accordion",
  },
  "action-strip": {},
  avatar: {
    names: { react: "IgrAvatar", blazor: "IgbAvatar" },
  },
  badge: {
    names: { react: "IgrBadge", blazor: "IgbBadge" },
    tokenAliases: { shadow: "elevation" },
  },
  banner: {
    names: { react: "IgrBanner", blazor: "IgbBanner" },
    compound: {
      description: "The banner component uses flat-buttons for the actions",
      relatedThemes: ["flat-button"],
      guidance: `The banner action buttons should visually coordinate with the banner background. \
If customizing the banner background, ensure flat-button foreground contrasts against it.`,
    },
  },
  "bottom-nav": {
    tokenAliases: { shadow: "elevation" },
  },
  breadcrumbs: {
    names: { react: "IgrBreadcrumbs", blazor: "IgbBreadcrumbs" },
  },
  breadcrumb: {
    childOf: "breadcrumbs",
  },
  button: {
    names: { react: "IgrButton", blazor: "IgbButton" },
    variants: [
      "flat-button",
      "contained-button",
      "outlined-button",
      "fab-button",
    ],
  },
  "flat-button": {},
  "contained-button": {
    tokenAliases: {
      "resting-shadow": "resting-elevation",
      "hover-shadow": "hover-elevation",
      "focus-shadow": "focus-elevation",
      "active-shadow": "active-elevation",
    },
  },
  "outlined-button": {},
  "fab-button": {
    tokenAliases: {
      "resting-shadow": "resting-elevation",
      "hover-shadow": "hover-elevation",
      "focus-shadow": "focus-elevation",
      "active-shadow": "active-elevation",
    },
  },
  "icon-button": {
    names: { react: "IgrIconButton", blazor: "IgbIconButton" },
    variants: [
      "flat-icon-button",
      "contained-icon-button",
      "outlined-icon-button",
    ],
  },
  "flat-icon-button": {},
  "contained-icon-button": {},
  "outlined-icon-button": {},
  "button-group": {
    names: { react: "IgrButtonGroup", blazor: "IgbButtonGroup" },
    tokenAliases: { shadow: "elevation" },
  },
  calendar: {
    names: { react: "IgrCalendar", blazor: "IgbCalendar" },
  },
  card: {
    names: { react: "IgrCard", blazor: "IgbCard" },
    tokenAliases: {
      "resting-shadow": "resting-elevation",
      "hover-shadow": "hover-elevation",
    },
    compound: {
      description:
        "The card component can contain various child components like avatars, buttons, chips, and icons.",
      relatedThemes: ["flat-button", "flat-icon-button", "chip", "icon"],
      guidance: `The card component can contain flat-button(s), flat-icon-button(s), and icon(s) that should harmonize visually well with the background of the card component. \
        For the flat-button and flat-icon-button themes, ensure the foreground color contrasts well with the card background. \
        For the icon theme, the color should also coordinate with the card background while maintaining sufficient contrast.`,
    },
  },
  "card-actions": {
    childOf: "card",
  },
  "card-content": {
    childOf: "card",
  },
  "card-header": {
    childOf: "card",
  },
  carousel: {
    names: { react: "IgrCarousel", blazor: "IgbCarousel" },
    tokenAliases: { "button-shadow": "button-elevation" },
  },
  chat: {
    names: { react: "IgrChat", blazor: "IgbChat" },
    compound: {
      description:
        "The chat component uses a flat-icon-button, contained-icon-button, and a textarea internally.",
      relatedThemes: [
        "flat-icon-button",
        "contained-icon-button",
        "input-group",
      ],
      guidance:
        "Make sure the textarea, the flat-icon-button, and the contained-icon-button themes visually coordinate with each other and the overall chat background.",
    },
  },
  checkbox: {
    names: { react: "IgrCheckbox", blazor: "IgbCheckbox" },
  },
  chip: {
    names: { react: "IgrChip", blazor: "IgbChip" },
    tokenAliases: { "ghost-shadow": "ghost-elevation" },
  },
  "column-actions": {
    compound: {
      description:
        "The column actions component uses checkboxes for selection and flat-buttons for the action items.",
      relatedThemes: ["checkbox", "flat-button"],
      tokenDerivations: {
        "flat-button.foreground": {
          from: "column-actions.background",
          transform: "adaptive-contrast",
        },
      },
      guidance:
        "Make sure to theme these child components to visually coordinate with each other and the overall column actions background.",
    },
  },
  "color-picker": {
    names: { react: "IgrColorPicker", blazor: "IgbColorPicker" },
    tokenAliases: {
      "picker-shadow": "picker-elevation",
      "marker-shadow": "marker-elevation",
    },
    aliases: ["colour picker"],
  },
  combo: {
    names: { react: "IgrCombo", blazor: "IgbCombo" },
    aliases: ["combobox", "autocomplete"],
    compound: {
      description:
        "The combo component combines input, drop-down, and checkbox components.",
      relatedThemes: ["input-group", "drop-down", "checkbox"],
      tokenDerivations: {
        "input-group.focused-border-color": {
          from: "combo.toggle-button-background",
          transform: "identity",
        },
        "combo.empty-list-background": {
          from: "combo.toggle-button-background",
          transform: "identity",
        },
        "drop-down.background-color": {
          from: "combo.toggle-button-background",
          transform: "identity",
        },
        "checkbox.fill-color": {
          from: "combo.toggle-button-background",
          transform: "identity",
        },
      },
      guidance:
        "The combo's input-group, drop-down, and checkbox should share a consistent color scheme.",
    },
  },
  "copy-to-clipboard": {
    names: { react: "IgrCopyToClipboard", blazor: "IgbCopyToClipboard" },
    aliases: ["copy button", "clipboard"],
  },
  "simple-combo": {
    compound: {
      description:
        "The simple combo component combines input and drop-down components.",
      relatedThemes: ["input-group", "drop-down"],
      tokenDerivations: {
        "combo.empty-list-background": {
          from: "combo.toggle-button-background",
          transform: "identity",
        },
        "input-group.focused-border-color": {
          from: "combo.toggle-button-background",
          transform: "identity",
        },
      },
      guidance:
        "The simple-combo's input-group and drop-down should share a consistent color scheme.",
    },
  },
  "date-picker": {
    names: { react: "IgrDatePicker", blazor: "IgbDatePicker" },
    compound: {
      description:
        "The date-picker combines input, calendar, and flat-button components.",
      relatedThemes: ["flat-button", "input-group", "calendar"],
      tokenDerivations: {
        "flat-button.foreground": {
          from: "calendar.content-background",
          transform: "adaptive-contrast",
        },
      },
      guidance:
        "The flat-button foreground inside the calendar should contrast with the calendar content background.",
    },
  },
  "date-range-picker": {
    names: { react: "IgrDateRangePicker", blazor: "IgbDateRangePicker" },
    compound: {
      description:
        "The date-range-picker combines input, calendar, and flat-button components.",
      relatedThemes: ["flat-button", "input-group", "calendar"],
      tokenDerivations: {
        "flat-button.foreground": {
          from: "calendar.content-background",
          transform: "adaptive-contrast",
        },
      },
      guidance:
        "The flat-button foreground inside the calendar should contrast with the calendar content background.",
    },
  },
  "date-range-start": {},
  "date-range-end": {},
  "date-time-input": {
    names: { react: "IgrDateTimeInput", blazor: "IgbDateTimeInput" },
    aliases: ["datetime input", "date time input"],
  },
  dialog: {
    names: { react: "IgrDialog", blazor: "IgbDialog" },
    tokenAliases: { shadow: "elevation" },
    aliases: ["modal", "popup"],
    compound: {
      description: "The dialog component uses flat-buttons for the actions",
      relatedThemes: ["flat-button"],
      tokenDerivations: {
        "flat-button.foreground": {
          from: "dialog.background",
          transform: "adaptive-contrast",
        },
      },
      guidance: `The dialog action buttons should visually coordinate with the dialog background. \
If customizing the dialog background, ensure flat-button foreground contrasts against it.`,
    },
  },
  divider: {
    names: { react: "IgrDivider", blazor: "IgbDivider" },
  },
  "dock-manager": {
    names: { react: "IgrDockManager", blazor: "IgbDockManager" },
  },
  "drop-down": {
    names: { react: "IgrDropdown", blazor: "IgbDropdown" },
    tokenAliases: { shadow: "elevation" },
    aliases: ["dropdown menu"],
  },
  "drop-down-item": {
    childOf: "drop-down",
  },
  "excel-filtering": {
    aliases: ["grid-excel-style-filtering", "excel style filtering"],
    compound: GRID_COMPOUND_INFO,
  },
  "expansion-panel": {
    names: { react: "IgrExpansionPanel", blazor: "IgbExpansionPanel" },
  },
  "expansion-panel-body": {
    childOf: "expansion-panel",
  },
  "expansion-panel-header": {
    childOf: "expansion-panel",
  },
  "file-input": {
    names: { react: "IgrFileInput" },
    compound: {
      description: "The file-input uses an input-group for the input field.",
      relatedThemes: ["input-group", "file-input"],
      guidance: `The file input is composed of an input-group and a browse button. \
Both themes should share the same visual treatment as the file-input wrapper.`,
    },
  },
  grid: {
    names: { react: "IgrGrid", blazor: "IgbGrid" },
    tokenAliases: {
      "grid-shadow": "grid-elevation",
      "drag-shadow": "drag-elevation",
    },
    compound: GRID_COMPOUND_INFO,
  },
  "tree-grid": {
    names: { react: "IgrTreeGrid", blazor: "IgbTreeGrid" },
    compound: GRID_COMPOUND_INFO,
  },
  "hierarchical-grid": {
    names: { react: "IgrHierarchicalGrid", blazor: "IgbHierarchicalGrid" },
    compound: GRID_COMPOUND_INFO,
  },
  "pivot-grid": {
    names: { react: "IgrPivotGrid", blazor: "IgbPivotGrid" },
    compound: GRID_COMPOUND_INFO,
  },
  "grid-lite": {
    names: { react: "IgrGridLite", blazor: "IgbGridLite" },
    compound: {
      description:
        "The grid lite component is a compound component some themeable parts including chips and checkboxes.",
      relatedThemes: ["checkbox", "chip"],
    },
  },
  "grid-summary": {},
  "grid-toolbar": {
    names: { react: "IgrGridToolbar", blazor: "IgbGridToolbar" },
  },
  highlight: {
    names: { react: "IgrHighlight", blazor: "IgbHighlight" },
  },
  icon: {
    names: { react: "IgrIcon", blazor: "IgbIcon" },
  },
  "input-group": {
    names: { react: "IgrInput", blazor: "IgbInput" },
    tokenAliases: {
      "search-resting-shadow": "search-resting-elevation",
      "search-hover-shadow": "search-hover-elevation",
      "search-disabled-shadow": "search-disabled-elevation",
    },
  },
  label: {},
  list: {
    names: { react: "IgrList", blazor: "IgbList" },
  },
  "list-header": {
    childOf: "list",
  },
  "list-item": {
    childOf: "list",
  },
  navbar: {
    names: { react: "IgrNavbar", blazor: "IgbNavbar" },
    tokenAliases: { shadow: "elevation" },
    compound: {
      description:
        "The navbar contains buttons and icons-buttons for navigation.",
      relatedThemes: [
        "flat-button",
        "outlined-button",
        "contained-button",
        "flat-icon-button",
        "outlined-icon-button",
        "contained-icon-button",
      ],
      guidance:
        "Make sure to theme all button and icon-button variants in the navbar to visually coordinate with the navbar background.",
    },
  },
  navdrawer: {
    names: { react: "IgrNavDrawer", blazor: "IgbNavDrawer" },
    tokenAliases: { shadow: "elevation" },
    aliases: [
      "drawer",
      "side drawer",
      "side nav",
      "side panel",
      "sidenav",
      "sidebar",
      "navigation drawer",
      "navigation panel",
    ],
  },
  "nav-drawer-item": {
    childOf: "navdrawer",
  },
  overlay: {},
  paginator: {
    names: { react: "IgrPaginator", blazor: "IgbPaginator" },
    aliases: ["pagination", "pager"],
    compound: {
      description:
        "The paginator uses combo and flat-icon-buttons for the page controls.",
      relatedThemes: ["combo", "flat-icon-button"],
      guidance:
        "The combo and flat-icon-button themes should visually coordinate with each other and the overall paginator background.",
    },
  },
  "pivot-data-selector": {
    names: { react: "IgrPivotDataSelector", blazor: "IgbPivotDataSelector" },
    compound: {
      description:
        "The pivot data selector uses checkboxes, expansion panels, lists, and chips.",
      relatedThemes: ["checkbox", "expansion-panel", "chip", "list"],
      guidance: `The pivot data selector uses checkboxes for field selection, expansion panels for grouping, \
chips for displaying selected fields, and lists for field ordering. \
Detailed token derivation rules are not yet available — use the token names \
and descriptions from get_component_design_tokens for each child to guide value selection.`,
    },
  },
  "progress-circular": {
    names: { react: "IgrCircularProgress", blazor: "IgbCircularProgress" },
    aliases: ["spinner", "circular loader", "loading spinner"],
  },
  "progress-linear": {
    names: { react: "IgrLinearProgress", blazor: "IgbLinearProgress" },
    aliases: ["progress-bar", "loading bar", "linear loader"],
  },
  "query-builder": {
    aliases: ["filter builder"],
    compound: {
      description:
        "The query builder uses inputs, dropdowns, chips, buttons and button-groups for building query expressions.",
      relatedThemes: [
        "input-group",
        "select",
        "chip",
        "flat-button",
        "outlined-button",
        "button-group",
        "flat-icon-button",
        "outlined-icon-button",
      ],
      guidance: `The query builder uses input-groups and selects for expression values and operator/field selection, \
chips for displaying conditions, and buttons/button-groups for adding and grouping expressions.`,
    },
  },
  "qr-code": {
    names: { react: "IgrQrCode", blazor: "IgbQrCode" },
    aliases: ["qr", "qrcode"],
  },
  radio: {
    names: { react: "IgrRadio", blazor: "IgbRadio" },
  },
  rating: {
    names: { react: "IgrRating", blazor: "IgbRating" },
    aliases: ["star rating"],
  },
  ripple: {
    names: { react: "IgrRipple", blazor: "IgbRipple" },
  },
  scrollbar: {},
  select: {
    names: { react: "IgrSelect", blazor: "IgbSelect" },
    aliases: ["select box"],
    compound: {
      description:
        "The select component combines input-group and drop-down components.",
      relatedThemes: ["input-group", "drop-down"],
      tokenDerivations: {
        "input-group.focused-border-color": {
          from: "select.toggle-button-background",
          transform: "identity",
        },
        "drop-down.background-color": {
          from: "select.toggle-button-background",
          transform: "identity",
        },
      },
      guidance: `The select input-group and drop-down should share a consistent color scheme. \
The drop-down background should match the select surface intent.`,
    },
  },
  skeleton: {
    names: { react: "IgrSkeleton", blazor: "IgbSkeleton" },
    aliases: ["loading placeholder", "placeholder", "shimmer"],
  },
  slider: {
    names: { react: "IgrSlider", blazor: "IgbSlider" },
  },
  snackbar: {
    names: { react: "IgrSnackbar", blazor: "IgbSnackbar" },
    tokenAliases: { shadow: "elevation" },
  },
  splitter: {
    names: { react: "IgrSplitter", blazor: "IgbSplitter" },
  },
  step: {
    childOf: "stepper",
  },
  stepper: {
    names: { react: "IgrStepper", blazor: "IgbStepper" },
  },
  switch: {
    names: { react: "IgrSwitch", blazor: "IgbSwitch" },
    tokenAliases: {
      "resting-shadow": "resting-elevation",
      "hover-shadow": "hover-elevation",
      "disabled-shadow": "disabled-elevation",
    },
    aliases: ["toggle"],
  },
  tabs: {
    names: { react: "IgrTabs", blazor: "IgbTabs" },
  },
  "tab-item": {
    childOf: "tabs",
  },
  "tile-manager": {
    names: { react: "IgrTileManager", blazor: "IgbTileManager" },
    tokenAliases: {
      "resting-shadow": "resting-elevation",
      "drag-shadow": "drag-elevation",
    },
    aliases: ["tiles", "dashboard tiles"],
  },
  tile: {
    childOf: "tile-manager",
  },
  "time-picker": {
    tokenAliases: {
      "modal-shadow": "modal-elevation",
      "dropdown-shadow": "dropdown-elevation",
    },
    compound: {
      description: "The time picker uses an input-group for the input field.",
      relatedThemes: ["input-group", "time-picker", "flat-button"],
      guidance: `The time-picker input-group and the time-picker dial should share a consistent color scheme. \
The input-group text color should coordinate with the time-picker header.`,
    },
  },
  textarea: {
    names: { react: "IgrTextarea", blazor: "IgbTextarea" },
  },
  toast: {
    names: { react: "IgrToast", blazor: "IgbToast" },
    tokenAliases: { shadow: "elevation" },
  },
  tooltip: {
    names: { react: "IgrTooltip", blazor: "IgbTooltip" },
    tokenAliases: { shadow: "elevation" },
  },
  tree: {
    names: { react: "IgrTree", blazor: "IgbTree" },
  },
  watermark: {},
};

/**
 * List of variant theme names (derived from COMPONENT_METADATA at init).
 */
export const VARIANT_THEME_NAMES = new Set(
  Object.values(COMPONENT_METADATA)
    .filter((m) => m.variants)
    .flatMap((m) => m.variants!),
);

// ===== Accessor Functions =====

/**
 * Check if a component has variants.
 * @param componentName - The component name (e.g., 'button')
 * @returns True if the component has variant-specific themes
 */
export function hasVariants(componentName: string): boolean {
  return !!COMPONENT_METADATA[componentName]?.variants;
}

/**
 * Get variants for a component.
 * @param componentName - The component name (e.g., 'button')
 * @returns Array of variant names or empty array
 */
export function getVariants(componentName: string): string[] {
  return COMPONENT_METADATA[componentName]?.variants ?? [];
}

/**
 * Check if a component name is a variant theme.
 * @param themeName - The theme name to check
 * @returns True if this is a variant theme (e.g., 'flat-button')
 */
export function isVariantTheme(themeName: string): boolean {
  return VARIANT_THEME_NAMES.has(themeName);
}

/**
 * Get compound component info if applicable.
 * @param componentName - The component name
 * @returns CompoundInfo or undefined
 */
export function getCompoundComponentInfo(
  componentName: string,
): CompoundInfo | undefined {
  return COMPONENT_METADATA[componentName]?.compound;
}

/**
 * Check if a component is a compound component.
 * @param componentName - The component name
 * @returns True if this is a compound component
 */
export function isCompoundComponent(componentName: string): boolean {
  return !!COMPONENT_METADATA[componentName]?.compound;
}

/**
 * Get token derivations for a specific child theme within a compound component.
 * @param compoundName - The compound component name
 * @param childThemeName - The child theme name (e.g., 'flat-button')
 * @returns Record of 'childToken' -> TokenDerivation, or empty record if none exist
 */
export function getTokenDerivationsForChild(
  compoundName: string,
  childThemeName: string,
): Record<string, TokenDerivation> {
  const compound = COMPONENT_METADATA[compoundName]?.compound;
  if (!compound?.tokenDerivations) {
    return {};
  }

  const prefix = `${childThemeName}.`;
  const result: Record<string, TokenDerivation> = {};

  for (const [key, derivation] of Object.entries(compound.tokenDerivations)) {
    if (key.startsWith(prefix)) {
      const childToken = key.slice(prefix.length);
      result[childToken] = derivation;
    }
  }

  return result;
}
