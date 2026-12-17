# The design note

How to write the design note (phase 1), run the review (phase 2), and update the note after implementation. The
template is [../assets/design-note-template.md](../assets/design-note-template.md). The copy-to-clipboard note,
`openspec/changes/2026-11-25-copy-to-clipboard-theme/design.md`, shows a note after implementation.

## Phase 1: write the draft

### Inputs

Ask for what is missing before you start:

- **The Figma handoff link.** Required.
- **The component name** and where its source is: `src/components/<c>/` in igniteui-webcomponents (ask for the WC path
  if it isn't next to this repo).
- **An existing note.** Check `openspec/changes/*-<c>-theme/design.md` first. If one exists, follow the state table in
  `SKILL.md` instead of starting a new one.

### Steps

1. **Create the file.** Copy the template to `openspec/changes/<yyyy-mm-dd>-<c>-theme/design.md` (today's date) and
   set Status to "Draft". Fill the Figma handoff link. Leave the other header fields that only the user knows
   (author and reviewer, tracking issue, target releases) as placeholders.

2. **Read the component.** In `src/components/<c>/`: the render method, the parts, the states (attributes,
   `:state()`, slots), its `spec.md`, and whether it renders another igc component (a button, an icon button, an
   input). In theming, check that `packages/theming/sass/themes/components/<c>/` doesn't exist yet. A new theme has no
   renamed or removed tokens: write "None, this is a new theme" under that table. If the theme already exists, stop
   and ask the user: this workflow is for new themes.

3. **Find the closest existing theme.** Pick the component with the most similar look and structure (if it renders an
   igc component, that component's theme). Read its theme function, its light and dark schemas, and its WC `themes/`
   folder. Its token names and derivations are your starting point.

4. **Read the Figma handoff.** The template's notes mention a token export from the Figma variables; if the user
   gives you one, take the color values from it. Otherwise read them with the Figma MCP: `get_metadata` for the boards and layers, `get_design_context` and
   `get_variable_defs` for the values, `get_screenshot` to see a state. Read every state on every board: each design
   system, light and dark, every size. For each value write down:
   - **Colors** as palette references: `color: ('primary', 500)`, with the alpha as the third value
     (`('primary', 600, .5)`). Take the palette color from the Figma variable the layer uses. A raw hex, or a
     variable you can't map to the palette, is a **missing value**: don't pick a close palette color.
   - **Sizes, paddings, gaps, radii, delays** for section 3.2, per size (small, medium, large) and per design system.

   If the MCP stops answering (for example at a seat's tool-call limit), or a board doesn't have a state, the values
   you couldn't read are missing values too. Keep going with the rest.

5. **Fill section 1, the tokens.** Name the tokens like the closest theme does. Choose the primary token(s): the
   colors a user would change to restyle the whole component (follow the rules in `SKILL.md`). Each row says which
   state and design system uses it and what it derives from. Name the primary tokens in the "Primary tokens" line
   above the table, write them in bold in the table, and put "primary" in their "derives from" cell (with the design
   systems, if a token is primary only in some). Leave `default-size` out of this table; it is only a schema value.
   Keep the template's `default-size` sentence only when the component has sizes; delete it otherwise.

6. **Fill section 2, the derivations.** For each derived token, `grep` the other theme functions for the same kind of
   derivation and use their form (`var(--background)`, `adaptive-contrast(...)`, `dynamic-shade(...)`). The "Why"
   column says why the derived value follows the primary one.

7. **Fill section 3.1, the schemas**, in layers, as the template's note box describes: the values most design systems
   share go in `$light-<c>`, each design system table lists only its own values, and the Dark column only what differs
   in dark. Write `?` in a cell for a missing value. No `var()` links in schema values.

8. **Fill section 3.2, the layout values,** with the sizes from Figma, and the design systems that differ.

9. **Fill section 4.** Keep the checklists unchecked (they are checked in the browser during implementation). Add an
   item for anything specific to this component (for example "the success state is still visible in forced colors").

10. **Fill section 5, Tailwind,** with the primary tokens in `$props`. If the primary token isn't the same in every
    design system, add a question to section 7: the `tailwind-theme` mixin passes the same `$props` to every design
    system.

11. **Fill section 6.** The Web Components row lists the WC work. For the other platforms, say whether the component
    exists there. Leave owners as placeholders unless you know them.

12. **Fill section 7.** "Ready to start now": what has no open question. "Needs a decision": every question you would
    otherwise guess, with its options and your recommendation in the Options column. Add one row per group of missing
    values ("Fluent dark: hover and pressed backgrounds aren't palette variables in Figma"). "Depends on other teams":
    for example a DOM or part the component doesn't have yet.

13. **Write the summary** and "Not part of this plan". List only real scope cuts: something the handoff shows, a
    reviewer asked for, or the closest theme has, that this plan leaves out. Don't list what nobody would expect (no
    Angular component, no animation tokens). When there is nothing, delete the line.

14. **Clean up.** Delete the template's note boxes and its *e.g.* rows. Under the summary, add a short note
    "Where the values come from": which values came from the Figma MCP and which are missing.

15. **Check the note** before handing it over:
    - every token in section 1 has a value in `$light-<c>` or in each design system's table;
    - every token with "derives from" in section 1 has a row in section 2, and the other way round;
    - no hex values, and no `var()` in section 3.1;
    - every `?` has a row in section 7;
    - the only placeholders left are the user's header fields and owners.

16. **Stop.** Set Status to "In review". Don't start the implementation in the same turn, even if nothing is open.

### What to tell the user

The open items go in the note **and** in the chat, so the user doesn't have to search the note for them:

- the link to the note, and a sentence on the tokens (how many, which are primary, the closest theme you followed);
- **Missing values:** each value you couldn't read from Figma, by design system, light or dark, state and token;
- **Needs a decision:** each question from section 7, with your recommendation;
- **Fields for you:** the header placeholders;
- how to continue: answer here in the chat or edit the note, and say when it is agreed (or set Status to "Agreed").

## Phase 2: the review

The user reviews in the chat, in the file, or both.

- **Answers in the chat.** Write each answer into the note: the value or token in its section, and a row in a
  "Decided" table at the top of section 7 (`| Question | Decision |`, with the reason when the user gave
  one). Remove the row from "Needs a decision", and replace the `?` cells it covered.
- **Edits in the file.** Re-read the whole note before answering; don't rely on what you wrote earlier.
- **After each round,** reply with what you changed and what is still open (missing values and questions), the same way
  as at the end of phase 1. Keep Status at "In review".
- **Agreement.** When the user says it's agreed, or sets Status to "Agreed":
  - If "Needs a decision" still has rows or a `?` is left, list them and ask whether to go ahead without them.
  - Set Status to "Agreed", and add a revision table under the header:

    ```markdown
    | Revision | Date | Change |
    |---|---|---|
    | 1 | <today> | Design agreed |
    ```

  - Tell the user to commit the note now if they want the agreed version in git history (you don't commit).
  - Start the implementation if the user said to go ahead; otherwise ask.

## After implementation: update the note

The note stays one file. Each section describes the theme **as it is now**, and ends with a table of what changed
from the agreed plan. Someone opening the note later sees what the component does, and why it differs from the plan.

For every section:

1. **Rewrite the body to match the code:** the token table, the derivations, the schema values, the layout values,
   the checklists (check what was done and verified, and fill in "Found during implementation").
2. **Add a "Changed during implementation" table** at the end of the section when anything differs from the plan.
   One row per change; leave the table out when nothing changed.

   ```markdown
   **Changed during implementation:**

   | Plan | Now | Why |
   |---|---|---|
   | `hover-border-color` from `border-color` | removed; `border-color` in every state | match the outlined icon button |
   ```

   On a later update, add rows; don't remove the earlier ones.

Around the sections:

- **Header:** keep Status at "In progress" (the user sets "Shipped"). Add a row to the revision table
  (`| 2 | <today> | Implemented. ... |`). If the note has no revision table, add one with "Design agreed" as
  revision 1 (ask for its date). Under it, a short note explaining the layout: each section is current, and the
  "Plan" column of the tables keeps the agreed values.
- **Summary:** rewrite it to describe what was built, and rename "Not part of this plan" to "Not part of this work".
- **Section 7:** rename it "Decisions and open questions". Keep the "Decided" table (add it if review decided nothing) and add the
  decisions made during the work (with the reason). Replace "Ready to start now" and "Needs a decision" with a "Left for later" table
  (`| Question | Notes | Who decides |`) for what is still open and the follow-ups you found. Keep "Depends on other
  teams" if a row is still open.
- **Section 8, "Verification"** (add it at the end): `- [x]` for what passed, `- [ ]` for what wasn't verified, with
  what it waits for (usually the packed theming build).
- Leave header fields that only the user knows (reviewer, tracking issue, release versions) as they are. The user may
  add a "Theme PRs" row, as in the copy-to-clipboard note.

When the user changes a decision after implementation (a delay, a value), update the note's section and its table, the
WC spec and the tests together.
