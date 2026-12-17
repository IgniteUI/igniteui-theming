---
name: component-theme-implementation
description: Create a component theme for igniteui-theming and igniteui-webcomponents in three phases - write a design note from the Figma handoff and the component source, review it with the user, and after the user agrees implement it (theme function, light/dark schemas, indexes, Tailwind, MCP metadata, the WC themes/ folder, theming controller, styles, spec, stories) and update the note with what was built. Use this whenever the user wants a theme or styles for a component, gives a Figma handoff for a component theme, wants to write or review a design note for a theme, says "apply the design note", "implement the theme for <component>", "add the theme and schemas for <component>", or wants the WC component wired to a new theme, even if they don't mention the design note by name.
---

# Component theme implementation

This skill creates a component theme in two repos, igniteui-theming (this repo) and igniteui-webcomponents (WC). It
works in three phases, and the user approves the plan before any code:

1. **Write the design note**: read the Figma handoff and the component, and fill the design note template. Then stop.
2. **Review**: the user reviews the note, in the chat or in the file, until it is agreed.
3. **Implement**: build the theme from the agreed note, then update the note with what was built.

The design note (`openspec/changes/<date>-<c>-theme/design.md` in igniteui-theming) is the component's living spec. It
records the agreed plan, and after implementation, what was built and why it differs.

**Scope: the note and the implementation only.** Work on the branch each repo is on. Don't create branches, commit,
push or open PRs; the user does that. Leave local changes and untracked files you didn't make alone (users keep scratch
files and local test setups in both repos).

## Where to start

Find the note first (`openspec/changes/*-<c>-theme/design.md`), read it from disk, and go by its **Status**:

| Note | What to do |
|---|---|
| None | Phase 1. Ask for the Figma handoff link if you don't have it. |
| Draft | Phase 1 isn't finished: complete the note, then stop for review. |
| In review | Phase 2: re-read the note, apply what the user says, report what is still open. |
| Agreed | Phase 3. If the note has no revision table yet (the user set "Agreed" in the file), first do the agreement steps at the end of "Phase 2" in the design-note reference. |
| In progress, or a value the user wrote after implementation ("Implemented (PRs in review)") | Phase 3 has started or is done. Check the ticked items in section 7 "Ready to start now", or section 8 if the note has one, against the files in both repos, and ask the user what to continue with. |
| Shipped, or no note but `components/<c>/` already exists in theming | The theme exists. A change now is a change to an existing theme (it needs a `CHANGELOG.md` entry); ask the user how to go on. |

Always re-read the note from disk before acting. The user may have edited it since your last turn.

## Rules for every phase

The note must follow these rules from the start, so that the implementation doesn't have to differ from it.

**Copy what the existing components do. Don't invent a new approach.** The reviewers compare every new theme with
the themes already in the repo. A clever pattern that no other component uses (an alpha list, a new mixin, a new
folder layout) gets sent back, even when it works. Before planning or writing any piece, open the closest existing
component and mirror it:

- Before writing a derivation, `grep` the other theme functions for the same kind of derivation and use their form.
- Before choosing a WC file layout, look at breadcrumbs and at a component with a similar structure (tabs, icon
  button, chip).
- If the design asks for something no component does, put it in the note as a question; in phase 3, stop and ask.
  Don't improvise.

Standing rules:

- **Never guess.** A value you can't read from Figma, or a decision the note doesn't settle, goes into the note's
  section 7 **and** into your message to the user.
- **These rules win over the design note.** When an agreed note asks for something these rules or the references
  forbid (a pattern no theme uses, a `var()` link in a schema, an `@if` on the dark variant), follow the rules, and
  record the difference in the note's "Changed during implementation" table for that section.
- **Each component has its own theme and schemas.** Never reuse another component's theme, even when the component
  renders another component inside (the theme then targets the inner component, see the WC reference).
- **Always palette colors in schemas** (`color: ('primary', 600, .5)`, `contrast-color: ('gray', 50, .8)`), never
  hex values from Figma, even when Figma uses a hex that is close to a palette color.
- **Derive only what makes sense from the primary token.** A theme call with only the primary token should restyle
  the states that visibly belong to that color (hover and pressed backgrounds, filled states, a focus ring, a border
  that follows the fill). Colors with their own meaning stay independent: success, error, warning and info colors,
  disabled colors, and anything the design gives a separate palette color. Don't add a derivation only because two
  tokens have the same value in a schema.
- **Only tokens the styles use.** Don't add size, radius or `default-size` tokens unless the WC styles need values
  of their own. A component that renders another igc component keeps that component's size and radius when they
  match the handoff.
- **Sass `if()` is deprecated in the repo.** Use `@if` blocks.
- **No changelog entry** for a new component theme. `CHANGELOG.md` entries are for changes to existing components.

Reference implementations, to read when a pattern is unclear:

- **breadcrumbs** (`breadcrumb` in file names), a component that styles its own elements: IgniteUI/igniteui-theming#601 and
  IgniteUI/igniteui-webcomponents#2365.
- **copy-to-clipboard**, a component that renders another igc component (an `igc-icon-button`) and themes it:
  IgniteUI/igniteui-theming#692 and IgniteUI/igniteui-webcomponents#2678. Its design note,
  `openspec/changes/2026-11-25-copy-to-clipboard-theme/design.md`, shows a note after implementation.

Read a PR with `gh pr diff <n> --repo IgniteUI/<repo>`.

## Phase 1: write the design note

Follow "Phase 1" in [references/design-note.md](references/design-note.md), with the template in
[assets/design-note-template.md](assets/design-note-template.md). In short: read the component and the closest
existing theme, read every state from the Figma handoff, fill every section, put each missing value and open question
in section 7, set Status to "In review", and **stop**. Don't start the implementation in the same turn.

End the turn with the open items in the chat: the missing values, the questions with your recommendation, and the
header fields only the user can fill.

## Phase 2: review

Follow "Phase 2" in [references/design-note.md](references/design-note.md). The user can answer in the chat or edit
the file; either way, the note is updated and you report what is still open. When the user agrees, set Status to
"Agreed", add revision 1 to the note, and go on to phase 3 only when the user says so.

## Phase 3: implement

### The note as input

The note's sections map onto the work:

| Design note section | Work |
|---|---|
| 1. Tokens and parameters | the theme function parameters, Sassdoc. The primary token(s) come from here: don't assume `foreground` (breadcrumbs uses `text-color`) |
| 2. Derived values | the derivations in the theme function |
| 3.1 Schemas | light and dark schemas for the four design systems |
| 3.2 Layout and spacing | WC styles (sizes, rings, offsets, icons, delays) |
| 4. Forced colors, RTL and other reminders | WC styles, `component-metadata.ts` |
| 5. Tailwind | `tailwind/utilities/_common.scss` |
| 6. Platform impact | WC wiring, spec, tests, stories |
| 7. The "Decided" table | decisions that override sections 1-6 |
| 7. Ready to start now | your checklist: tick each item when it is built |

Decisions the user gives during the work override the note; add them to the "Decided" table in section 7. Set Status to "In progress"
when you start.

### Workflow

Keep a task list. Work in this order, because WC compiles against the theming source:

1. **Theming: schemas.** `schemas/components/light/_<c>.scss` and `dark/_<c>.scss`, then the entries in both
   `_index.scss` files. See [references/theming.md](references/theming.md).
2. **Theming: theme function.** `components/<c>/_<c>-theme.scss` and the `@forward` in `components/_index.scss`.
3. **Theming: Tailwind and MCP.** The Tailwind entry and the `component-metadata.ts` entry (paths in the theming
   reference).
4. **Theming: verify.** See "Verify" in the theming reference. Also compile a scratch file that calls the theme
   function with only the primary token for each design system, light and dark, and read the output.
5. **WC: themes folder, controller, styles.** See [references/webcomponents.md](references/webcomponents.md).
6. **WC: component, spec, tests, stories.** Only the changes the note lists (icons, delays, spec styling section).
7. **WC: verify.** Compile against the local theming source with `scripts/compile-wc-styles.mjs` (the package
   isn't installed yet, see the WC reference), then `check-types`, `check-stories`, `check-aliases`, oxlint,
   oxfmt, stylelint and the component's tests. WC uses **oxlint and oxfmt, not biome**; don't run `npx biome` there
   (it downloads an unrelated package).
8. **Update the design note:** follow "After implementation" in
   [references/design-note.md](references/design-note.md).
9. **Hand off.** Tell the user what to check after they pack theming and install it in WC:
   `npm run build:styles`, the full test run, every story in the four design systems, light and dark, and
   forced colors.

Generating many near-identical files (8 schema maps, 10+ WC theme files) is easiest with a small Python script in
the scratchpad. Run the repo formatter on the result afterwards.

### Reporting back

Summarize in plain words: the files in each repo, the differences from the design note and why, what passed, what
wasn't verified, and that nothing is committed. Link the design note.
