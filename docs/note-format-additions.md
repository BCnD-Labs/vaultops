# Note format additions

Additions to the note file format (see ADR-0002). Every one is additive: the
header and the existing block types are unchanged, and a note that does not use
the new block never contains it.

An older build that meets a block type it does not know opens the note
read-only and does not rewrite it (`checkBlocks`), so nothing is lost.

## `divider` (block type)

- **Where it lives:** a block line, top level or inside a container.
- **Attributes:** none at first. No content, no children.
- **Example line:** `{"id":"d1","type":"divider","parent":null}`
- **Older build:** opens the note read-only.

### `divider` `style` (attribute, added later)

- **Attribute:** `style`, one of `solid`, `dashed`, `dotted`, `thick`. Left out
  when it is `solid`, so a plain divider is still one attribute-free line. A
  value outside that list is shown as `solid` and rewritten on the next edit.
- **Example line:** `{"id":"d2","type":"divider","parent":null,"attrs":{"style":"dashed"}}`
- **Older build:** an older build that does not know the `style` attribute
  opens the note read-only (`checkBlocks`), so nothing is lost.

Fixture: `test-fixtures/divider-styles.vnote` (round-trips byte for byte in
`src/editor/doc-blocks.test.ts`).

## `blockquote` `color` (attribute, added later)

- **Where it lives:** on a `blockquote` container line, top level or inside
  another container. Its children are the quoted blocks (`paragraph`, etc.)
  whose `parent` is the quote's `id`.
- **Attribute:** `color`, one of `red`, `orange`, `yellow`, `green`, `teal`,
  `blue`, `purple`, `pink`, `gray`. Left out when at its default (none), so a
  plain quote still has no `attrs` at all. A value outside that list is shown
  with the default bar colour and rewritten on the next edit.
- **Example lines:**
  ```
  {"id":"q2","type":"blockquote","parent":null,"attrs":{"color":"blue"}}
  {"id":"q2p","type":"paragraph","parent":"q2","content":[{"text":"Blue bar","type":"text"}]}
  ```
- **Older build:** an older build that does not know the `color` attribute on
  `blockquote` opens the note read-only (`checkBlocks`), so nothing is lost.

Fixture: `test-fixtures/blockquote-colors.vnote` (round-trips byte for byte in
`src/editor/doc-blocks.test.ts`).

## `callout` (block type)

- **Where it lives:** a container block. Its children are `paragraph` blocks
  (one or more) whose `parent` is the callout's `id`.
- **Attributes:** `tone`, one of `note`, `info`, `tip`, `warning`, `danger`.
  Left out when it is `note`, so a plain callout has no `attrs` at all. A value
  outside that list is shown as `note` and rewritten on the next edit.
- **Example lines:**
  ```
  {"id":"c2","type":"callout","parent":null,"attrs":{"tone":"warning"}}
  {"id":"c2p1","type":"paragraph","parent":"c2","content":[{"text":"Careful","type":"text"}]}
  ```
- **Older build:** opens the note read-only.

Fixture: `test-fixtures/callout-divider.vnote` (round-trips byte for byte in
`src/editor/doc-blocks.test.ts`).

### `callout` `icon` and `color` (attributes, added later)

- **Title and body:** a callout's first child `paragraph` is shown as its title
  row (beside the icon, in bold coloured text) and any following `paragraph`
  children are the body.
- **Attributes:**
  - `icon`, a lucide icon name in lower-case kebab form (for example `flame`,
    `rocket`, `book-open`). Left out when at its default (none, which uses the
    `tone`'s icon).
  - `color`, one of `red`, `orange`, `yellow`, `green`, `teal`, `blue`,
    `purple`, `pink`, `gray`, or a `#rrggbb` hex colour. Left out when at its
    default (none, which uses the `tone`'s colour).
- **Example lines:**
  ```
  {"id":"c2","type":"callout","parent":null,"attrs":{"color":"purple","icon":"flame"}}
  {"id":"c2t","type":"paragraph","parent":"c2","content":[{"text":"Custom callout","type":"text"}]}
  {"id":"c2b","type":"paragraph","parent":"c2","content":[{"text":"With flame icon and purple tint","type":"text"}]}
  ```
- **Older build:** an older build that does not know `icon` or `color` on
  `callout` opens the note read-only (`checkBlocks`), so nothing is lost.

Fixture: `test-fixtures/callout-styles.vnote` (round-trips byte for byte in
`src/editor/doc-blocks.test.ts`).

## `toggle` (block type)

- **Where it lives:** a container block, top level or inside another toggle,
  list item or quote. Its first child is a `paragraph` block, or a `heading`
  (level 1 or 2) for a toggle heading, the summary line that stays visible. Every child after it is the body and can be any block,
  including another toggle. Children's `parent` is the toggle's `id`.
- **Attributes:** `open`, a boolean. Left out when `false` (closed), so a
  closed toggle has no `attrs` at all; written as `{"open":true}` while open.
  Opening or closing a toggle in the app is saved like any other edit.
- **Example lines:**
  ```
  {"id":"t2","type":"toggle","parent":null,"attrs":{"open":true}}
  {"id":"t2s","type":"paragraph","parent":"t2","content":[{"text":"Summary","type":"text"}]}
  {"id":"t2b","type":"paragraph","parent":"t2","content":[{"text":"Body","type":"text"}]}
  ```
- **Moving:** drag and "move to note" carry the whole toggle with every
  descendant line (the same rule as every other container).
- **Toggle heading:** the same line shapes with a `heading` as the first child
  (`attrs.level` is left out for level 1, as for any heading). Backspace at
  the start of it turns it back into a plain heading with the body after it.
- **Older build:** opens the note read-only.

Fixtures: `test-fixtures/toggle.vnote` and `test-fixtures/toggle-heading.vnote`
(both round-trip byte for byte in `src/editor/doc-blocks.test.ts`).

## `customBlock` (block type) and section hints

- A custom block is a container at the note's top level or inside a `column`.
  It holds either sections or an ordinary body. Children point to their
  immediate parent's ID. A direct `toggle` with a heading as its first child
  is a section. A direct toggle with a paragraph summary is an ordinary
  body block.
- Optional attributes are `name` (title text), `icon` (Lucide kebab-case
  name), `style` and `css`. Omit each attribute to use the built-in default.
  `style` accepts `border`, `background` and `titleColor` as theme palette
  names or `#rrggbb` colors, `borderStyle` as a CSS border style, and
  `borderWidth`, `radius`, `padding` and `fontSize` as nonnegative numbers
  in pixels. `css` holds declaration strings for `block`, `title`,
  `heading` and `body`. An optional `dark` object accepts the same parts.
- A section stores its collapse state using the existing `toggle.open`
  attribute and can also store a string `hint`. Omit `hint` when the section
  has no hint. The hint shows while the body is empty. Section titles stay
  out of the note's outline and table of contents.
- An older build opens a note containing a custom block read-only.
  `checkBlocks` also reports unsupported placement and malformed attributes
  in the current build so the original file stays intact.

`test-fixtures/custom-block.vnote` shows both container layouts and round-trips
byte for byte in `src/editor/custom-block.test.tsx`.

## `switch` (block type)

- **Where it lives:** a container block, top level or inside another container.
  Its children are one or more blocks of any kind whose `parent` is the
  switch's `id`.
- **Attributes:** `off`, a boolean. Left out when `false` (on), so an on switch
  has no `attrs` at all; written as `{"off":true}` while off. The switch only
  changes how the block looks (dimmed, thin border, faint scan lines); it
  changes no other property. It is shown on canvas cards too.
- **Example lines:**
  ```
  {"id":"s2","type":"switch","parent":null,"attrs":{"off":true}}
  {"id":"s2p","type":"paragraph","parent":"s2","content":[{"text":"Done for now","type":"text"}]}
  ```
- **Older build:** opens the note read-only.

Fixture: `test-fixtures/switch.vnote` (round-trips byte for byte in
`src/editor/doc-blocks.test.ts`).

## `kbd` (inline mark)

- **Where it lives:** in a block's `content`, on a text item, like `bold`:
  `{"marks":[{"type":"kbd"}],"text":"Ctrl+K","type":"text"}`.
- **Attributes:** none.
- **Older build:** opens the note read-only.

## `date` (inline item)

- **Where it lives:** in a block's `content`, between text items. It is inline,
  so it has no id of its own.
- **Attributes:** `date`, `YYYY-MM-DD`. A value that is not a date is shown as
  an empty chip and kept.
- **Example item:** `{"attrs":{"date":"2026-11-05"},"type":"date"}`
- **Older build:** opens the note read-only.

## `codeBlock` `language` (attribute, already stored)

- The attribute existed before; the language picker sets it. It is the language
  name in lower case (`rust`, `python`, `javascript`, ...) and is left out for
  plain text. There is no syntax colouring yet.

Fixture for all three: `test-fixtures/inline-and-code.vnote` (round-trips byte
for byte in `src/editor/doc-blocks.test.ts`).

## `codeBlock` `wrap` (attribute, added later)

- **Where it lives:** on a `codeBlock` line, as `attrs.wrap`: `true` when the
  block wraps long lines instead of scrolling sideways.
- **Left out when false.** A block that was never wrapped is written exactly as
  before, so notes nobody touched are unchanged on disk. Anything other than
  `true` is read as not wrapped and dropped on the next save.
- **Display only.** It never changes the code text. Line numbers are a setting
  of the app and are not stored in the note.
- **Example line:** `{"id":"c1","type":"codeBlock","parent":null,"attrs":{"language":"python","wrap":true},"content":[{"text":"print(1)","type":"text"}]}`
- **Older build:** opens the note read-only (it does not know `wrap`), so
  nothing is lost.

## `codeBlock` `highlight` (attribute, added later)

- **Where it lives:** on a `codeBlock` line, as `attrs.highlight`: the
  highlighted lines of the code, as a string of 1-based line numbers and ranges,
  ascending and merged: `"2,5-7"` is lines 2, 5, 6 and 7. Lines are the real
  lines of the text, not wrapped rows.
- **Left out when there are none.** A block with no highlighted lines is written
  exactly as before.
- **Bad values.** A value that does not parse (not a string, a bad number, a
  backwards range such as `"3-1"`) is read as no highlight, shown as none, and
  rewritten the next time the block is edited. Lines past the end of the code
  are not shown and are dropped when the code is edited.
- **Display only.** It never changes the code text.
- **Example line:** `{"id":"c3","type":"codeBlock","parent":null,"attrs":{"highlight":"2,4-5"},"content":[{"text":"one\ntwo\nthree\nfour\nfive","type":"text"}]}`
- **Older build:** opens the note read-only (it does not know `highlight`), so
  nothing is lost.

Fixture for both: `test-fixtures/code-block-display.vnote` (round-trips byte for
byte in `src/editor/doc-blocks.test.ts`, including a value that is not lines).

## `mathBlock` (block type, added later)

A block for an equation, edited visually in the app and written as plain LaTeX.

- **Where it lives:** its own line, `type` `mathBlock`, with no inline `content`.
- **Attribute:** `latex`, a string: the LaTeX source, for example
  `\frac{a}{b}`. In the file the backslashes and quotes are written the usual
  JSON way. It is left out when the block is empty. A missing value, or one that
  is not a string, is shown as empty and rewritten on the next edit. A very long
  value is accepted: the app shows only the start of it, in plain text, and
  never changes what is saved.
- **Example line:** `{"id":"m1","type":"mathBlock","parent":null,"attrs":{"latex":"\\frac{a}{b}=\\sqrt{x^2+1}"}}`
- **In previews and search:** the LaTeX source counts as the block's text.
- **Older build:** opens the note read-only (it does not know the block type),
  so nothing is lost.

Fixture: `test-fixtures/math-block.vnote` (round-trips byte for byte in
`src/editor/doc-blocks.test.ts`).

## `plotBlock` (block type, added later)

A block that draws a graph of one or more formulas. Only the formulas and the
x range are saved, never the drawn graph: it is worked out again each time the
note opens.

- **Where it lives:** its own line, `type` `plotBlock`, with no inline `content`.
- **Attributes:**
  - `expr`, a string: up to 4 formulas separated by `;` or new lines, for
    example `y = sin(x); y = cos(x)`. A leading `y =` or `f(x) =` is allowed.
    Left out when it is the starter `y = x^2`. An empty string is kept (the
    block then shows a hint instead of a graph); a value that is not text is
    shown as the starter formula and kept until the block is edited.
  - `xmin` and `xmax`, numbers: the left and right edge of the graph. Each is
    left out when it is the default (`-10`, `10`). If the two make no sense
    (not numbers, or `xmin` is not below `xmax`) the app draws `-10` to `10`
    and does not change what is saved.
- **Formulas:** `x`, numbers, `+ - * / ^`, brackets, `2x` for 2 times x, `pi`,
  `e`, and `sin cos tan asin acos atan sqrt abs ln log exp floor ceil round
  min max`. The app reads them with its own small reader; nothing is run as
  code.
- **Example line:** `{"id":"g2","type":"plotBlock","parent":null,"attrs":{"expr":"y = sin(x); y = cos(x)","xmax":6.28,"xmin":-6.28}}`
- **In previews and search:** not counted as text yet.
- **Older build:** opens the note read-only (it does not know the block type),
  so nothing is lost.

Fixture: `test-fixtures/plot-block.vnote` (round-trips byte for byte in
`src/editor/doc-blocks.test.ts`, including a range that is not a number).

## `databaseRow` `noteId` (attribute, added later)

A database row (`databaseRow`, a child line of a `database`; its own page is
the lines that follow with the row as `parent`) can be turned into a note. The
row stays in the database with all its cells and remembers the note.

- **Where it lives:** on a `databaseRow` line, as `attrs.noteId`: the `noteId`
  (from the header) of the note the row was turned into.
- **Left out when there is none**, so a row that was never turned into a note
  is unchanged on disk. Anything that is not a non-empty string is read as no
  link and rewritten on the next edit.
- **The row has no page of its own** while it has a `noteId`: the page lines
  moved into the note (with new block ids, so no block id is in two files). The
  app never writes page lines under a linked row.
- **Same name both ways:** the row's Name cell (`cells.title`) and the note's
  header `title` are kept the same by the app, whichever is edited. A blank
  Name and the title "Untitled" count as the same. Only the name is shared; no
  other cell or property is.
- **If the note is not in the vault** (deleted or in the trash) the row shows
  "Note not found" and can be unlinked; restoring the note from the trash makes
  the link work again, because the link is the `noteId`, not a file name.
- **Example lines:**
  ```
  {"id":"r1","type":"databaseRow","parent":"db1","attrs":{"cells":{"title":"Dune"},"noteId":"note-dune"}}
  {"id":"r2","type":"databaseRow","parent":"db1","attrs":{"cells":{"title":"Emma"}}}
  ```
- **Older build:** an older build that does not know the `noteId` attribute on
  `databaseRow` opens the note read-only (`checkBlocks`), so nothing is lost.

Fixture: `test-fixtures/database-row-note.vnote` (round-trips byte for byte in
`src/editor/doc-blocks.test.ts`).

## Canvas-only blocks: `sticky`, `shape`, `label`, `group`, `connector`, `embed`

Block types that exist only in a file whose header says `"kind":"canvas"`. They
are root lines (`parent` null) like any card. A note file that contains one is
refused at save time (`canvas-only-in-note`), and a move into a note is refused
before anything is written, so they can never end up in a note.

- **Position and size:** `x`, `y` on every one except `connector`; `w`, `h` on
  `sticky`, `shape` and `group`. Left out when not set.
- **`sticky`:** `tone` (`note`, `info`, `tip`, `warning`, `danger`; left out when
  `note`). Text is the block's `content`, plain text in one text item.
- **`shape`:** `shape` (`rectangle`, `rounded`, `ellipse`, `diamond`; left out
  when `rectangle`), `tone` as for a sticky, optional text in `content`.
- **A card's color (`fill`):** an ordinary block on a canvas (a paragraph,
  list, callout and so on) may carry `attrs.fill`, one of `note`, `info`, `tip`,
  `warning` or `danger` (left out when `note`). It is not `tone`, which on a
  callout means the callout's kind. It belongs to the canvas only: moving the
  card to a note drops it, so a note never has this attribute.
- **`label`:** `size` (`s`, `m`, `l`; left out when `m`), text in `content`, no
  frame. `size` is the text size, and a `sticky` and a `shape` may carry it too
  (same values, left out when `m`).
- **`group`:** a frame (`x`, `y`, `w`, `h`), an optional `title`, and `members`,
  a list of the ids of the cards it holds. Membership lives on the group, so
  deleting a group removes only the group line and its members stay put. A card
  is in one group at a time. Groups and connectors are never members.
- **`connector`:** `from` and `to`, the ids of two other root blocks on the same
  canvas, and `arrow` (`none`, `end` or `both`; the app writes `end`). No
  coordinates. When a card that a connector touches is deleted, or moved to a
  note, the connector is removed with it; a card put back on a canvas keeps
  its connectors because it never left.
- **Older build:** builds before this one draw a block type they do not know as
  a plain card and can still move it, which would rewrite its position; they
  cannot read what a shape or group means. From this build on, a canvas that has
  a block type this build does not know opens read-only, so a newer file is
  never changed by an older app. Avoid opening canvases with these blocks in
  an older build.

- **`embed`:** shows another note read-only on the canvas. `note` is the
  `noteId` of the note it shows (not its path, so a rename or a move does not
  break it), plus `x`, `y`, `w`, `h`. It has no content and never writes to the
  note it shows. If no file has that id the embed stays in the file and says the
  note is missing, so it shows again if the note comes back; if several files
  share the id, or the id belongs to a canvas, nothing is shown. Deleting the
  embed removes only the embed line. Added in this build: older builds treat it
  as an unknown type and open the canvas read-only.
- **Stacking order:** the order of the root lines in a canvas file is the
  order items are drawn in: a later line sits on top of an earlier one. "Bring
  to front", "Bring forward", "Send backward" and "Send to back" only reorder
  lines (a card keeps its child lines right after it); they add no attribute, so
  the format is unchanged. Groups are always drawn behind everything and
  connectors are lines, so neither is stacked.

Fixtures: `test-fixtures/canvas-blocks.vnote` (round-trips byte for byte in
`src/core/notes/canvas-ops.test.ts`) and `test-fixtures/canvas-embed.vnote`
(`src/core/notes/canvas-embed.test.ts`).

## `columns` and `column` (block types)

- **Where they live:** `columns` is a container block on the note's own level
  only (`parent` is `null`). It is not allowed inside a column, a toggle, a
  callout, a list, a quote or a table cell, so layouts never nest. Its children
  are two or three `column` blocks, in order, whose `parent` is the `columns`
  id. Each `column` holds one or more blocks of any kind except `columns`,
  whose `parent` is the `column` id.
- **Attributes:** none. The columns are always equal width; there is no
  resizing. A layout with fewer than two or more than three columns, a `column`
  outside a `columns`, or a `columns` anywhere but the note's own level is not
  a layout this version can edit.
- **Example lines:**
  ```
  {"id":"k1","type":"columns","parent":null}
  {"id":"k1a","type":"column","parent":"k1"}
  {"id":"k1ap","type":"paragraph","parent":"k1a","content":[{"text":"Left","type":"text"}]}
  {"id":"k1b","type":"column","parent":"k1"}
  {"id":"k1bp","type":"paragraph","parent":"k1b","content":[{"text":"Right","type":"text"}]}
  ```
- **Moving:** the layout and its columns are not dragged (no grip). A block in a
  column drags out like any block, taking its own lines with it; a block nested
  inside another block in a column leaves through "Move out", which places it
  just below the layout. Neither can be placed on a canvas: `placeOnCanvas`
  refuses with "Columns stay in notes."
- **Older build:** opens the note read-only.

Fixture: `test-fixtures/columns.vnote` (round-trips byte for byte in
`src/editor/columns.test.tsx`).

## Templates (storage layout, no new block type)

- **Where they live:** `.vaultops/templates/`, created the first time a template
  is saved (an older vault simply has no such folder). Inside it, folders nest
  freely, and a template is an ordinary note file: `<name>.vnote`, in the same
  format as any note (header with its own `noteId` and `title`, then block lines).
  Nothing about the note format changes.
- **Hidden:** the folder is inside `.vaultops/`, so the note tree, search, tags,
  the health report and the version-control history never list it.
- **Placeholders:** `{{title}}`, `{{date}}` (`YYYY-MM-DD`) and `{{time}}`
  (`HH:mm`) in a block's text are replaced when the template is inserted into a
  note. Nothing else in braces is touched. The template file itself is never
  changed by using it.
- **Using one:** the slash menu's "Template" item inserts the chosen template at
  the caret (in place of an empty line, otherwise after the block holding the
  caret). Every inserted block gets a new id.
- **Never lost:** removing a template or folder, and replacing one with the same
  name, moves it to `.vaultops/recovery/<time>/templates/<its path>` instead of
  erasing it.
- **Older build:** ignores the folder.

Fixture: `test-fixtures/template.vnote` (a normal note with placeholders; read
back through the template list in `src/core/notes/templates.test.ts`).

### Custom block designs

- The Template Manager's Blocks tab stores designs as ordinary note files in
  `.vaultops/blocks/<name>.vnote`. Folders can nest and the app creates the
  storage directory on the first write. The vault treats it as hidden app data,
  just like `.vaultops/templates/`.
- Each design holds one top-level `customBlock` with its name, icon and style.
  Its optional sections are heading toggles with hints and empty bodies. A
  design without sections starts with an empty callout body.
- The slash menu's Custom blocks group and the Manager's Use in new note
  action both copy the block and its children with fresh IDs. Section titles
  and hints are copied verbatim. Copies are independent of the design file.
- Deleting a design or folder, or replacing a saved design, keeps the old file
  under `.vaultops/recovery/<time>/blocks/<its path>`.

## Resources (storage layout, no new block type)

- **Where they live:** `.vaultops/resources/`, created the first time a type is
  changed or a card is saved (an older vault simply has no such folder).
  `types.json` holds the resource types; `cards/<name>.vnote` holds one card
  each. Both are inside `.vaultops/`, so the note tree, search, tags and the
  health report never list them.
- **A card is an ordinary note file** in the existing format. Its values are the
  header's free-form `props` (ADR-0002), keyed by the field's label; its type is
  `resource.type` in the header, and `resource.updated` is an ISO time. The body
  blocks are free for extra notes. Nothing about the note format changes.
- **`types.json`** is `{"format":"vaultops-resource-types","v":1,"types":[...]}`
  where a type is `{id, name, titleLabel, fields:[{label, kind, required}]}` and
  `kind` is `text`, `long`, `date`, `link` or `number`. Until the first change is
  saved, Contact, Book and Article are used from the app without a file. A file
  that cannot be read, or is newer than this version, is never overwritten; the
  manager is view-only until it is fixed.
- **Removing is guided and safe:** taking a field off a type leaves every value on
  its cards as an extra property (still searchable). Removing the values too
  copies each affected card to `.vaultops/recovery/<time>/resources/cards/` first.
  Deleting a type copies the old `types.json` to
  `.vaultops/recovery/<time>/resources/types.json`; its cards keep every value,
  and either lose their type or move to another type (values with a matching field
  label move into that field, the rest stay as extras). Removing a card moves the
  file to the recovery folder.
- **Older build:** ignores the folder.

Fixtures: `test-fixtures/resource-card.vnote` and
`test-fixtures/resource-types.json` (read back in
`src/core/resources/resources.test.ts`).

## Types, version 2 (`types.json` gains optional keys; no new file, no header key)

- **A note's type** is `resource.type` in its header, the id of a type in
  `.vaultops/resources/types.json`: the same key resource cards already use, so
  the note format does not change. Any note can carry it; a card is just a note
  in the hidden cards folder.
- **`types.json` v2** is the same file with `"v":2`. It only adds optional keys,
  so a v1 file reads unchanged:
  - a field `kind` may also be `select`, `checkbox` or `list` (stored on a note
    as the property type of the same name); a `select` field may carry
    `"options":["A","B"]`, the choices a new property starts with;
  - a type may carry `"icon"` (a name or emoji), `"folder"` (a folder inside the
    vault, relative, no `..`) and `"template"` (a path under `.vaultops/templates`).
- **The file stays v1 until it needs v2.** The app writes `"v":1` unless some type
  uses a v2 kind, `options`, `icon`, `folder` or `template`, so a v1 file loads
  and saves byte for byte unchanged and older builds keep reading it. Once a v2
  feature is used the file is `"v":2`; an older build then treats it as newer than
  it knows and the manager is view-only there, as for any newer file.
- **Applying a type to a note** (pure, `src/core/types/apply.ts`) sets
  `resource.type` and adds only the fields the note does not have, as empty typed
  properties. It never overwrites a value, never retypes a property that has the
  same name and another type (that one is reported as not matching), and never
  touches the body. **Removing a type** clears `resource.type` only; every value
  stays as an ordinary property.
- **Older build:** reads a v1-shaped file as before; a v2 file is read-only there.

Tests: `src/core/resources/resources.test.ts` (a v1 file loads and saves
unchanged, a v2 file round-trips) and `src/core/types/apply.test.ts`.

## Recovery folder (storage layout, already in use)

- `.vaultops/recovery/<time>/<original path>` holds anything removed for good,
  so the app never erases a note or template: "Remove from trash" moves the
  note there (keeping its folder layout), and removing or replacing a template
  puts it under `<time>/templates/`. A fresh `<time>` folder is made for every
  removal, so names never clash.
- The app does not list or open this folder; the files are ordinary notes and
  can be copied back by hand (or restored by a future "Recovered" screen).
- Nothing is truly erased. The old per-note change lists (`.vaultops/pending/`)
  are retired: the vault's git history tracks changes now, and a leftover
  folder is moved here once (as `old change lists <time>/`) when the vault
  opens.

## Note links (new inline item)

- **What it is:** a link to a note, a canvas or a resource card, inside a line of
  text. Saved as an inline item in a block's `content`, next to `text` and `date`:
  `{"type":"noteLink","attrs":{"kind":"note|canvas|resource","target":"<noteId>","label":"<name when made>"}}`.
- **It points at a `noteId`**, not a path, so renaming or moving the target keeps
  the link working. `label` is only the name the target had when the link was
  made; the editor shows the target's current name and falls back to `label`
  (struck through, with a hint) when the target is gone. Nothing is rewritten when
  a target is renamed or deleted.
- **Typing:** `[[` opens a picker over notes, canvases and resources (grouped);
  `@` opens the same picker with resources only. `{{ }}` is not used, because
  templates already use it for placeholders. The slash menu has matching
  "Link" and "Mention a resource" items.
- **Mentioned in:** a resource card lists the notes and canvases that link to it
  by scanning the vault; no index file is stored, so there is nothing to go stale.
- **Search:** resource cards appear in the Ctrl/Cmd+K bar once something is typed,
  found by title or by anything on the card.
- **Gone targets:** a link whose target is deleted or trashed shows struck
  through; clicking it offers "Keep the name as text" or "Remove link". Nothing
  is rewritten until you choose.
- **Older build:** an unknown inline item makes the note open read-only
  (`checkBlocks`), as with the date chip; nothing is lost.

Fixture: `test-fixtures/note-links.vnote` (round-trips byte for byte in
`src/editor/doc-blocks.test.ts`).

## `select` (property type)

- **Where it lives:** an entry in the header's free-form `props`, like the other
  property types, with one extra field it owns: `options`, a list of strings.
  `{"Status":{"type":"select","value":"Open","options":["Open","Done"]}}`
- **Value:** a string, or `null` when nothing is picked. A value that is not in
  `options` is kept as it is and shown as "not an option"; it is never rewritten
  or dropped. Changing a text property to select keeps its value and adds it to
  `options`; changing back to text drops `options`.
- **Older build:** shows it as "select property: kept as it is" and leaves the
  entry untouched (the value is still a plain string for anything that reads
  `props`). A `select` entry whose `options` is missing or not a list of strings
  is treated the same way by this build.
- **Reflection:** Difficulty, Time spent, Help and Outcome on a task are written
  as `select` with their option lists. The older `text` form is still read and
  is upgraded the next time the reflection is saved.

Fixture: `test-fixtures/select-property.vnote` (round-trips byte for byte in
`src/core/notes/properties.test.ts`).

## `.vaultops/appearance.json`: per-part sidebar styles

- **Where it lives:** the vault settings file `.vaultops/appearance.json`, not a
  note format. Each `items[path]` entry may now carry `parts`: any of `icon`,
  `text`, `border`, `background`, each `{ "color": "red" | "#rrggbb", "alpha"?: 0..1 }`
  (`alpha` only for `background`). `icon` is now any lucide name.
- **Older files:** `tone` plus `mode` still load and paint the same; `school` and
  `file` icon ids still resolve.
- **Older build:** ignores `parts`. We still write `tone` and `mode` when one tone
  covers the parts, so those rows look the same there.

## `canvasFrame`: a canvas frame shown live in a note

- **Shape:** `{"id":"…","type":"canvasFrame","parent":null,"attrs":{"canvasId":"<canvas noteId>","groupId":"<frame block id>"}}`.
  Only a pointer is stored, never a copy of the frame's items. Text edited in
  the note is saved to the canvas file through the shared canvas copy; the note
  itself is not rewritten.
- **Missing target:** a canvas that was deleted, or a frame removed from it,
  shows "Frame unavailable" and the block is kept as it is.
- **Older build:** opens the note read-only (`checkBlocks`), so nothing is lost.

Round-trip: `src/editor/doc-blocks.test.ts` (fixture block `frame`).

### Highlight colours

The existing inline `highlight` mark accepts an optional `attrs.color` of
yellow, green, blue, pink, orange or purple. An absent colour displays yellow
and stays absent on save. Unknown colours also display yellow and retain their stored value.
- **Older build:** keeps `color` through its pass-through slot for future inline
  attributes and shows the highlight yellow, so nothing is lost.
## Button block

`buttonBlock` is an atom with no inline content. Its attributes are `label`
(the displayed text), `action` (`command`, `insert-template`, or
`new-note-template`), and `target` (a command id or a template name with its
path relative to the templates folder, without the `.vnote` extension).
Loading or pasting the block never runs its action.
## Quick kanban

A `kanban` block stores its board in `attrs.columns`. Each column has a string
`id`, a plain-text `title` and an ordered `cards` array. Each card has a string
`id`, plain `text` and an optional `tone` (note, info, tip, warning or danger).
Array order determines display order. The board occupies one block record.
## Folder template rules

The optional vault-relative file `.vaultops/templates/rules.json` uses version 1.

```json
{
  "version": 1,
  "rules": [
    {
      "folder": "Meetings",
      "template": ".vaultops/templates/Meeting.vnote",
      "subfolders": true
    }
  ]
}
```

An empty folder path means the vault root. Rules inherit into subfolders
by default. Set `subfolders` to `false` for an exact folder match. The deepest
matching folder wins. Duplicate folder names are compared like Mac paths and
the last entry wins. Folder and template renames update matching paths. A
missing or unreadable template produces a blank note and a notice.

The app creates the templates folder on first write and saves rules atomically.
It copies malformed file contents to `.vaultops/recovery/` before replacing
them. Files from newer versions are preserved.
## `formBlock` (block type, added later)

- **Where it lives:** a block line, top level or inside a container. No content,
  no children.
- **Attributes (all optional, left out at their default):**
  - `mode`: `"fill"` (default) or `"create"`.
  - `fields`: a list of `{"name": "<property>", "type": "<property type>", "label"?: "<text>"}`
    (default `[]`). `type` is one of the property types; a field called `tags`
    is always a list.
  - `template`: create mode only, the template's label inside the templates
    folder (for example `School/Lecture`); `""` (default) makes a blank note.
  - `folder`: create mode only, a vault-relative folder; `""` (default) means
    where new notes normally go.
- **No answers are stored in the block.** In `fill` mode a field reads and
  writes the note's own header property of the same name (found ignoring
  capital letters, added with the field's type when missing), so nothing is
  duplicated and the edit goes through the open note's normal save. In `create`
  mode a Create button makes a new note from the template (a template prompt
  with the same label as a field takes its answer) with the answers added as
  properties, then clears the form; this note is not changed.
- **Bad attrs:** an unknown `mode` reads as `fill`; a `fields` that is not a
  list, or entries without a name, with a repeated name or an unknown type
  (read as text), are ignored when showing the form (at most 30 fields); a
  `folder` containing `.` or `..` reads as the default. The stored value is only
  replaced when the form is edited.
- **Example line:** `{"id":"f1","type":"formBlock","parent":null,"attrs":{"mode":"create","fields":[{"name":"Title","type":"text"},{"name":"Due","type":"date","label":"Due date"}],"template":"School/Lecture","folder":"Projects"}}`
- **Older build:** opens the note read-only (`checkBlocks`), so nothing is lost.

Round-trip: `src/editor/doc-blocks.test.ts` (fixture block `form`).
## `liveView`: a table of the notes that match a rule

- **Shape (decision D1 A):** the whole view lives in the block's attrs, e.g.
  `{"id":"…","type":"liveView","parent":null,"attrs":{"v":1,"title":"Reading","layout":"table","rule":{"match":"all","conditions":[{"field":"folder","op":"in","value":"Books","sub":false}]},"sort":[{"field":"title","dir":"asc"}],"columns":["title","prop:tags"]}}`.
  Also allowed: `group`, `date` and `limit` (rows shown before "Show more",
  default 200). Every attr is optional and left out when unset, so a view saves
  back byte for byte. The matching notes are never stored; they are read from
  the vault each time the view shows.
- **Reading:** `src/core/views/rule.ts` and `view-attrs.ts` normalize every attr,
  so a bad condition, sort key or column is dropped instead of breaking the
  note. A `v` above 1 (a newer view format) shows a notice instead of rows.
- **What a view never lists:** the note that holds it, anything in
  `.vaultops/` (trash, templates), and canvases unless the rule names a Type.
- **New views:** `/view` inserts a table of the notes in the same folder as the
  note, sorted by title, with a Tags column.
- **Older build:** opens the note read-only (`checkBlocks`), so nothing is lost.

Round-trip: `src/editor/doc-blocks.test.ts` (fixture block `view`).
