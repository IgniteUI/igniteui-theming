import type { Platform } from "./platforms/index.js";

/**
 * Platform-specific selectors for a component.
 * Use `null` to indicate a component is not available on a platform.
 */
export interface ComponentSelectors {
  /** Angular selector(s) - can be single string, array, or null if not available on Angular */
  angular: string | string[] | null;
  /** Web Components selector(s) - can be single string, array, or null if not available on Web Components */
  webcomponents: string | string[] | null;
  /** React component name (e.g. `IgrNavDrawer`). Used only to resolve component names; React CSS uses `webcomponents`. */
  react?: string;
  /** Blazor component name (e.g. `IgbNavDrawer`). Used only to resolve component names; Blazor CSS uses `webcomponents`. */
  blazor?: string;
}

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
  /** Platform-specific CSS selectors. Optional for `childOf` entries (theming scope comes from the parent). */
  selectors?: ComponentSelectors;
  /** Optional theme alias for components that reuse another component theme */
  theme?: string;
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

export const COMPONENT_METADATA: Record<string, ComponentMetadata> = {
  accordion: {
    selectors: {
      angular: "igx-accordion",
      webcomponents: "igc-accordion",
      react: "IgrAccordion",
      blazor: "IgbAccordion",
    },
  },
  "accordion-body": {
    childOf: "accordion",
  },
  "accordion-header": {
    childOf: "accordion",
  },
  "action-strip": {
    selectors: { angular: "igx-action-strip", webcomponents: null },
  },
  avatar: {
    selectors: {
      angular: "igx-avatar",
      webcomponents: "igc-avatar",
      react: "IgrAvatar",
      blazor: "IgbAvatar",
    },
  },
  badge: {
    selectors: {
      angular: "igx-badge",
      webcomponents: "igc-badge",
      react: "IgrBadge",
      blazor: "IgbBadge",
    },
    tokenAliases: { shadow: "elevation" },
  },
  banner: {
    selectors: {
      angular: "igx-banner",
      webcomponents: "igc-banner",
      react: "IgrBanner",
      blazor: "IgbBanner",
    },
    compound: {
      description: "The banner component uses flat-buttons for the actions",
      relatedThemes: ["flat-button"],
      guidance: `The banner action buttons should visually coordinate with the banner background. \
If customizing the banner background, ensure flat-button foreground contrasts against it.`,
    },
  },
  "bottom-nav": {
    selectors: { angular: "igx-bottom-nav", webcomponents: null },
    tokenAliases: { shadow: "elevation" },
  },
  breadcrumbs: {
    selectors: {
      angular: "igc-breadcrumbs",
      webcomponents: "igc-breadcrumbs",
      react: "IgrBreadcrumbs",
      blazor: "IgbBreadcrumbs",
    },
    theme: "breadcrumb",
  },
  breadcrumb: {
    childOf: "breadcrumbs",
  },
  button: {
    selectors: {
      angular: ".igx-button",
      webcomponents: "igc-button",
      react: "IgrButton",
      blazor: "IgbButton",
    },
    variants: [
      "flat-button",
      "contained-button",
      "outlined-button",
      "fab-button",
    ],
  },
  "flat-button": {
    selectors: {
      angular: ".igx-button--flat",
      webcomponents: 'igc-button[variant="flat"]',
    },
  },
  "contained-button": {
    selectors: {
      angular: [".igx-button--contained"],
      webcomponents: 'igc-button[variant="contained"]',
    },
    tokenAliases: {
      "resting-shadow": "resting-elevation",
      "hover-shadow": "hover-elevation",
      "focus-shadow": "focus-elevation",
      "active-shadow": "active-elevation",
    },
  },
  "outlined-button": {
    selectors: {
      angular: [".igx-button--outlined"],
      webcomponents: 'igc-button[variant="outlined"]',
    },
  },
  "fab-button": {
    selectors: {
      angular: [".igx-button--fab"],
      webcomponents: 'igc-button[variant="fab"]',
    },
    tokenAliases: {
      "resting-shadow": "resting-elevation",
      "hover-shadow": "hover-elevation",
      "focus-shadow": "focus-elevation",
      "active-shadow": "active-elevation",
    },
  },
  "icon-button": {
    selectors: {
      angular: [".igx-icon-button"],
      webcomponents: "igc-icon-button",
      react: "IgrIconButton",
      blazor: "IgbIconButton",
    },
    variants: [
      "flat-icon-button",
      "contained-icon-button",
      "outlined-icon-button",
    ],
  },
  "flat-icon-button": {
    selectors: {
      angular: [".igx-icon-button--flat"],
      webcomponents: 'igc-icon-button[variant="flat"]',
    },
  },
  "contained-icon-button": {
    selectors: {
      angular: [".igx-icon-button--contained"],
      webcomponents: 'igc-icon-button[variant="contained"]',
    },
  },
  "outlined-icon-button": {
    selectors: {
      angular: [".igx-icon-button--outlined"],
      webcomponents: 'igc-icon-button[variant="outlined"]',
    },
  },
  "button-group": {
    selectors: {
      angular: "igx-buttongroup",
      webcomponents: "igc-button-group",
      react: "IgrButtonGroup",
      blazor: "IgbButtonGroup",
    },
    tokenAliases: { shadow: "elevation" },
  },
  calendar: {
    selectors: {
      angular: "igx-calendar",
      webcomponents: "igc-calendar",
      react: "IgrCalendar",
      blazor: "IgbCalendar",
    },
  },
  card: {
    selectors: {
      angular: "igx-card",
      webcomponents: "igc-card",
      react: "IgrCard",
      blazor: "IgbCard",
    },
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
    selectors: {
      angular: "igx-carousel",
      webcomponents: "igc-carousel",
      react: "IgrCarousel",
      blazor: "IgbCarousel",
    },
    tokenAliases: { "button-shadow": "button-elevation" },
  },
  chat: {
    selectors: {
      angular: "igc-chat",
      webcomponents: "igc-chat",
      react: "IgrChat",
      blazor: "IgbChat",
    },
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
    selectors: {
      angular: "igx-checkbox",
      webcomponents: "igc-checkbox",
      react: "IgrCheckbox",
      blazor: "IgbCheckbox",
    },
  },
  chip: {
    selectors: {
      angular: "igx-chip",
      webcomponents: "igc-chip",
      react: "IgrChip",
      blazor: "IgbChip",
    },
    tokenAliases: { "ghost-shadow": "ghost-elevation" },
  },
  "column-actions": {
    selectors: { angular: "igx-column-actions", webcomponents: null },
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
    selectors: {
      angular: "igc-color-picker",
      webcomponents: "igc-color-picker",
      react: "IgrColorPicker",
      blazor: "IgbColorPicker",
    },
    tokenAliases: {
      "picker-shadow": "picker-elevation",
      "marker-shadow": "marker-elevation",
    },
    aliases: ["colour picker"],
  },
  combo: {
    selectors: {
      angular: "igx-combo",
      webcomponents: "igc-combo",
      react: "IgrCombo",
      blazor: "IgbCombo",
    },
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
    selectors: {
      angular: null,
      webcomponents: "igc-copy-to-clipboard",
      react: "IgrCopyToClipboard",
      blazor: "IgbCopyToClipboard",
    },
    aliases: ["copy button", "clipboard"],
  },
  "simple-combo": {
    selectors: {
      angular: "igx-simple-combo",
      webcomponents: "igc-combo[single-select]",
    },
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
    selectors: {
      angular: "igx-date-picker",
      webcomponents: "igc-date-picker",
      react: "IgrDatePicker",
      blazor: "IgbDatePicker",
    },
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
    selectors: {
      angular: "igx-date-range-picker",
      webcomponents: "igc-date-range-picker",
      react: "IgrDateRangePicker",
      blazor: "IgbDateRangePicker",
    },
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
  "date-range-start": {
    selectors: { angular: "igx-date-range-start", webcomponents: null },
    theme: "input-group",
  },
  "date-range-end": {
    selectors: { angular: "igx-date-range-end", webcomponents: null },
    theme: "input-group",
  },
  "date-time-input": {
    selectors: {
      angular: null,
      webcomponents: "igc-date-time-input",
      react: "IgrDateTimeInput",
      blazor: "IgbDateTimeInput",
    },
    aliases: ["datetime input", "date time input"],
  },
  dialog: {
    selectors: {
      angular: ".igx-dialog",
      webcomponents: "igc-dialog",
      react: "IgrDialog",
      blazor: "IgbDialog",
    },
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
    selectors: {
      angular: "igx-divider",
      webcomponents: "igc-divider",
      react: "IgrDivider",
      blazor: "IgbDivider",
    },
  },
  "dock-manager": {
    selectors: {
      angular: "igc-dockmanager",
      webcomponents: "igc-dockmanager",
      react: "IgrDockManager",
      blazor: "IgbDockManager",
    },
  },
  "drop-down": {
    selectors: {
      angular: ".igx-drop-down__list",
      webcomponents: "igc-dropdown",
      react: "IgrDropdown",
      blazor: "IgbDropdown",
    },
    tokenAliases: { shadow: "elevation" },
    aliases: ["dropdown menu"],
  },
  "drop-down-item": {
    childOf: "drop-down",
  },
  "expansion-panel": {
    selectors: {
      angular: "igx-expansion-panel",
      webcomponents: "igc-expansion-panel",
      react: "IgrExpansionPanel",
      blazor: "IgbExpansionPanel",
    },
  },
  "expansion-panel-body": {
    childOf: "expansion-panel",
  },
  "expansion-panel-header": {
    childOf: "expansion-panel",
  },
  "file-input": {
    selectors: {
      angular: 'igx-input-group[class~="igx-input-group--file"]',
      webcomponents: "igc-file-input",
      react: "IgrFileInput",
    },
    compound: {
      description: "The file-input uses an input-group for the input field.",
      relatedThemes: ["input-group", "file-input"],
      guidance: `The file input is composed of an input-group and a browse button. \
Both themes should share the same visual treatment as the file-input wrapper.`,
    },
  },
  grid: {
    selectors: {
      angular: "igx-grid",
      webcomponents: "igc-grid",
      react: "IgrGrid",
      blazor: "IgbGrid",
    },
    tokenAliases: {
      "grid-shadow": "grid-elevation",
      "drag-shadow": "drag-elevation",
    },
    compound: GRID_COMPOUND_INFO,
  },
  "tree-grid": {
    selectors: {
      angular: "igx-tree-grid",
      webcomponents: "igc-tree-grid",
      react: "IgrTreeGrid",
      blazor: "IgbTreeGrid",
    },
    theme: "grid",
    compound: GRID_COMPOUND_INFO,
  },
  "hierarchical-grid": {
    selectors: {
      angular: "igx-hierarchical-grid",
      webcomponents: "igc-hierarchical-grid",
      react: "IgrHierarchicalGrid",
      blazor: "IgbHierarchicalGrid",
    },
    theme: "grid",
    compound: GRID_COMPOUND_INFO,
  },
  "pivot-grid": {
    selectors: {
      angular: "igx-pivot-grid",
      webcomponents: "igc-pivot-grid",
      react: "IgrPivotGrid",
      blazor: "IgbPivotGrid",
    },
    theme: "grid",
    compound: GRID_COMPOUND_INFO,
  },
  "grid-lite": {
    selectors: {
      angular: "igx-grid-lite",
      webcomponents: "igc-grid-lite",
      react: "IgrGridLite",
      blazor: "IgbGridLite",
    },
    theme: "grid",
    compound: {
      description:
        "The grid lite component is a compound component some themeable parts including chips and checkboxes.",
      relatedThemes: ["checkbox", "chip"],
    },
  },
  "grid-excel-style-filtering": {
    selectors: {
      angular: "igx-grid-excel-style-filtering",
      webcomponents: "igc-grid-excel-style-filtering",
    },
    theme: "grid",
    compound: GRID_COMPOUND_INFO,
  },
  "grid-summary": {
    selectors: {
      angular: ".igx-grid-summary",
      webcomponents: "igc-grid-summary",
    },
  },
  "grid-toolbar": {
    selectors: {
      angular: "igx-grid-toolbar",
      webcomponents: "igc-grid-toolbar",
      react: "IgrGridToolbar",
      blazor: "IgbGridToolbar",
    },
  },
  highlight: {
    selectors: {
      angular: "igx-highlight",
      webcomponents: "igc-highlight",
      react: "IgrHighlight",
      blazor: "IgbHighlight",
    },
  },
  icon: {
    selectors: {
      angular: "igx-icon",
      webcomponents: "igc-icon",
      react: "IgrIcon",
      blazor: "IgbIcon",
    },
  },
  "input-group": {
    selectors: {
      angular: "igx-input-group",
      webcomponents: "igc-input",
      react: "IgrInput",
      blazor: "IgbInput",
    },
    tokenAliases: {
      "search-resting-shadow": "search-resting-elevation",
      "search-hover-shadow": "search-hover-elevation",
      "search-disabled-shadow": "search-disabled-elevation",
    },
  },
  label: {
    selectors: { angular: "[igxLabel]", webcomponents: "igc-label" },
  },
  list: {
    selectors: {
      angular: "igx-list",
      webcomponents: "igc-list",
      react: "IgrList",
      blazor: "IgbList",
    },
  },
  "list-header": {
    childOf: "list",
  },
  "list-item": {
    childOf: "list",
  },
  navbar: {
    selectors: {
      angular: "igx-navbar",
      webcomponents: "igc-navbar",
      react: "IgrNavbar",
      blazor: "IgbNavbar",
    },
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
    selectors: {
      angular: "igx-nav-drawer",
      webcomponents: "igc-nav-drawer",
      react: "IgrNavDrawer",
      blazor: "IgbNavDrawer",
    },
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
  overlay: {
    selectors: { angular: ".igx-overlay__content", webcomponents: null },
  },
  paginator: {
    selectors: {
      angular: "igx-paginator",
      webcomponents: "igc-paginator",
      react: "IgrPaginator",
      blazor: "IgbPaginator",
    },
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
    selectors: {
      angular: "igx-pivot-data-selector",
      webcomponents: "igc-pivot-data-selector",
      react: "IgrPivotDataSelector",
      blazor: "IgbPivotDataSelector",
    },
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
    selectors: {
      angular: "igx-circular-bar",
      webcomponents: "igc-circular-progress",
      react: "IgrCircularProgress",
      blazor: "IgbCircularProgress",
    },
    aliases: ["spinner", "circular loader", "loading spinner"],
  },
  "progress-linear": {
    selectors: {
      angular: "igx-linear-bar",
      webcomponents: "igc-linear-progress",
      react: "IgrLinearProgress",
      blazor: "IgbLinearProgress",
    },
    aliases: ["progress-bar", "loading bar", "linear loader"],
  },
  "query-builder": {
    selectors: { angular: "igx-query-builder", webcomponents: null },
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
    selectors: {
      angular: "igc-qr-code",
      webcomponents: "igc-qr-code",
      react: "IgrQrCode",
      blazor: "IgbQrCode",
    },
    aliases: ["qr", "qrcode"],
  },
  radio: {
    selectors: {
      angular: "igx-radio",
      webcomponents: "igc-radio",
      react: "IgrRadio",
      blazor: "IgbRadio",
    },
  },
  rating: {
    selectors: {
      angular: "igc-rating",
      webcomponents: "igc-rating",
      react: "IgrRating",
      blazor: "IgbRating",
    },
    aliases: ["star rating"],
  },
  ripple: {
    selectors: {
      angular: "igx-ripple",
      webcomponents: "igc-ripple",
      react: "IgrRipple",
      blazor: "IgbRipple",
    },
  },
  scrollbar: {
    selectors: { angular: ".ig-scrollbar", webcomponents: ".ig-scrollbar" },
  },
  select: {
    selectors: {
      angular: "igx-select",
      webcomponents: "igc-select",
      react: "IgrSelect",
      blazor: "IgbSelect",
    },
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
    selectors: {
      angular: null,
      webcomponents: "igc-skeleton",
      react: "IgrSkeleton",
      blazor: "IgbSkeleton",
    },
    aliases: ["loading placeholder", "placeholder", "shimmer"],
  },
  slider: {
    selectors: {
      angular: "igx-slider",
      webcomponents: "igc-slider",
      react: "IgrSlider",
      blazor: "IgbSlider",
    },
  },
  snackbar: {
    selectors: {
      angular: "igx-snackbar",
      webcomponents: "igc-snackbar",
      react: "IgrSnackbar",
      blazor: "IgbSnackbar",
    },
    tokenAliases: { shadow: "elevation" },
  },
  splitter: {
    selectors: {
      angular: "igx-splitter",
      webcomponents: "igc-splitter",
      react: "IgrSplitter",
      blazor: "IgbSplitter",
    },
  },
  step: {
    childOf: "stepper",
  },
  stepper: {
    selectors: {
      angular: "igx-stepper",
      webcomponents: "igc-stepper",
      react: "IgrStepper",
      blazor: "IgbStepper",
    },
  },
  switch: {
    selectors: {
      angular: "igx-switch",
      webcomponents: "igc-switch",
      react: "IgrSwitch",
      blazor: "IgbSwitch",
    },
    tokenAliases: {
      "resting-shadow": "resting-elevation",
      "hover-shadow": "hover-elevation",
      "disabled-shadow": "disabled-elevation",
    },
    aliases: ["toggle"],
  },
  tabs: {
    selectors: {
      angular: "igx-tabs",
      webcomponents: "igc-tabs",
      react: "IgrTabs",
      blazor: "IgbTabs",
    },
  },
  "tab-item": {
    childOf: "tabs",
  },
  "tile-manager": {
    selectors: {
      angular: "igc-tile-manager",
      webcomponents: "igc-tile-manager",
      react: "IgrTileManager",
      blazor: "IgbTileManager",
    },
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
    selectors: { angular: "igx-time-picker", webcomponents: null },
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
    selectors: {
      angular: ".igx-input-group--textarea-group",
      webcomponents: "igc-textarea",
      react: "IgrTextarea",
      blazor: "IgbTextarea",
    },
    theme: "input-group",
  },
  toast: {
    selectors: {
      angular: "igx-toast",
      webcomponents: "igc-toast",
      react: "IgrToast",
      blazor: "IgbToast",
    },
    tokenAliases: { shadow: "elevation" },
  },
  tooltip: {
    selectors: {
      angular: ".igx-tooltip",
      webcomponents: "igc-tooltip",
      react: "IgrTooltip",
      blazor: "IgbTooltip",
    },
    tokenAliases: { shadow: "elevation" },
  },
  tree: {
    selectors: {
      angular: "igx-tree-node",
      webcomponents: "igc-tree",
      react: "IgrTree",
      blazor: "IgbTree",
    },
  },
  watermark: {
    selectors: {
      angular: "igc-trial-watermark",
      webcomponents: "igc-trial-watermark",
    },
  },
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
 * Get the selector(s) for a component on a specific platform.
 * @param componentName - The component name
 * @param platform - The target platform
 * @returns Array of selectors (normalized to always return array), empty array if component not found or not available on platform
 */
export function getComponentSelector(
  componentName: string,
  platform: Platform,
): string[] {
  const metadata = COMPONENT_METADATA[componentName];
  if (!metadata) {
    return [];
  }

  if (!metadata.selectors) {
    return [];
  }

  const platformSelectors =
    platform === "angular"
      ? metadata.selectors.angular
      : metadata.selectors.webcomponents;

  if (platformSelectors === null) {
    return [];
  }

  return Array.isArray(platformSelectors)
    ? platformSelectors
    : [platformSelectors];
}

/**
 * Get the selector(s) to use for theming scope.
 * For child components (with `childOf`), returns the parent's selectors.
 * For all other components, returns the component's own selectors.
 * @param componentName - The component name
 * @param platform - The target platform
 * @returns Array of selectors for theming scope, empty array if not found
 */
export function getThemingSelector(
  componentName: string,
  platform: Platform,
): string[] {
  const metadata = COMPONENT_METADATA[componentName];
  if (!metadata) {
    return [];
  }

  if (metadata.childOf) {
    return getComponentSelector(metadata.childOf, platform);
  }

  return getComponentSelector(componentName, platform);
}

/**
 * Check if a component is available on a specific platform.
 * @param componentName - The component name
 * @param platform - The target platform ('angular' or 'webcomponents')
 * @returns True if the component is available on the platform, false otherwise
 */
export function isComponentAvailable(
  componentName: string,
  platform: Platform,
): boolean {
  const metadata = COMPONENT_METADATA[componentName];
  if (!metadata?.selectors) {
    return false;
  }

  const platformSelector =
    platform === "angular"
      ? metadata.selectors.angular
      : metadata.selectors.webcomponents;
  return platformSelector !== null;
}

/**
 * Get all component names available on a specific platform.
 * @param platform - The target platform ('angular' or 'webcomponents')
 * @returns Array of component names available on the platform
 */
export function getComponentsForPlatform(platform: Platform): string[] {
  return Object.entries(COMPONENT_METADATA)
    .filter(([, metadata]) => {
      if (!metadata.selectors) return false;
      const platformSelector =
        platform === "angular"
          ? metadata.selectors.angular
          : metadata.selectors.webcomponents;
      return platformSelector !== null;
    })
    .map(([name]) => name);
}

/**
 * Get platform availability for a component.
 * @param componentName - The component name
 * @returns Object indicating availability on each platform, or undefined if component not found
 */
export function getComponentPlatformAvailability(
  componentName: string,
): { angular: boolean; webcomponents: boolean } | undefined {
  const metadata = COMPONENT_METADATA[componentName];
  if (!metadata?.selectors) {
    return undefined;
  }

  return {
    angular: metadata.selectors.angular !== null,
    webcomponents: metadata.selectors.webcomponents !== null,
  };
}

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
