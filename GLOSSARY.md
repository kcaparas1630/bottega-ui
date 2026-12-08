# Reusable Components

A versioned package of deliberately designed React components, and the language used to plan and discuss it.

## Language

**Host app**:
An application that installs the package and renders its components.
_Avoid_: Consumer, client app, downstream project

**Catalogue**:
The full planned set of components the package offers.
_Avoid_: Library (ambiguous with the package itself), kit, collection

**Tranche**:
A batch of catalogue components planned, built and released together.
_Avoid_: Phase, milestone, wave

**Primitive**:
A self-contained component that handles one interaction or one piece of display and is useful on its own, such as a button, an input, a stepper or a carousel.
_Avoid_: Base component, atom, element, widget

**Pattern**:
A composition of primitives that solves a recurring task inside an app, such as an auth form or a data table.
_Avoid_: Block, template, module

**Section**:
A composition of primitives that forms one full-width band of a marketing page, such as a hero or a pricing block.
_Avoid_: Block, slice

**Motion token**:
A named duration, easing or distance that all component motion is drawn from.
_Avoid_: Animation constant, timing variable

**Behaviour layer**:
The unstyled logic and accessibility that every component is built on, shared by all host apps and delivered through the package.
_Avoid_: Headless (ambiguous with the customisation option), core, logic layer

**Styled component**:
A component as the package offers it: the behaviour layer plus the house design and motion.
_Avoid_: Themed component, skin

**Eject**:
To copy one styled component's source into a host app, which from then on owns and edits that copy while still taking behaviour from the package.
_Avoid_: Headless mode, fork, copy-paste, customise

**Customisation ladder**:
The ordered ways a host app changes a styled component: tokens, then variants and props, then class and slot overrides, then eject.
_Avoid_: Override levels, escape hatches

**Family**:
A group of related components that share a purpose, such as the button family.
_Avoid_: Category, group, set

**Variant**:
A member of a family that differs in role or emphasis, such as primary, quiet, destructive or link. A link-variant button is still a button; a button given `render` with a link is a button rendered as a link.
_Avoid_: Style, type, flavour

**Treatment**:
An expressive rendering of a component, such as a magnetic or shimmer button, that draws from the same tokens as the rest of its family.
_Avoid_: Effect, showpiece, fancy variant

**House design language**:
The single visual and motion character every styled component shares.
_Avoid_: Theme (that is what a host app sets through tokens), world, look

**Theme**:
The small set of values a host app sets to restyle every styled component at once: its colours, typeface, corners and motion. A field left out keeps the house value.
_Avoid_: Skin, colour scheme

**Pair**:
Words and the colour they sit on, in what a Theme produces: the text, muted and error colours on the page and on the panel, and the words on the primary, error and border colours and on the hover shades of the first two. Every pair must read at 4.5:1 or better. A Theme is **passed** when every pair does as given, **fixed** when some do only after a fix, and **refused** when one cannot be fixed or when the value is not a Theme at all.
_Avoid_: Colour combination, contrast check

**Fix**:
The small change `themeVariables` makes to one colour of a Theme so that every pair it belongs to reads: the colour is moved toward black or white in steps of 2%, at most a fifth of the way. The text, muted, border, primary and error colours can be fixed; the page and panel never are. Each fix is reported with its field and the colour before and after.
_Avoid_: Correction, adjustment, auto-correct

**AI slop**:
A look, words or page structure made of defaults nobody chose. The test: could it appear unchanged on another product's page?
_Avoid_: Generic, templated, boring

**Release gate**:
The five checks every component must pass before release: no reflex look, every state designed, motion has a reason, passes the tools, holds up next to its neighbours.
_Avoid_: Quality bar, checklist, review

**Scan record**:
The WCAG 2.2 level A and AA criteria one accessibility scan covers, written by the scan's test from the rules axe reports as passed, leaving out any criterion one of its rules could not decide. It is named after the scan's test file, such as `select.json`, and shipped in the package under `dist/accessibility/`. It records what was checked automatically, never what was checked by hand.
_Avoid_: Audit, compliance report, accessibility certificate

**Keyboard record**:
The WCAG 2.2 level A and AA criteria the keyboard tests in one browser test file check, each listed with the tests that declare it in their `meta`, counting only tests that ran and passed. The browser run writes it beside that file's scan record as `<name>.keyboard.json`, named after the test file, and it ships under `dist/accessibility/` too.
_Avoid_: Keyboard audit, keyboard compliance

**Composition**:
A hand-built example screen on the catalogue site that places several components together, such as a checkout stepper, to judge whether they belong together.
_Avoid_: Demo, example page, canvas

**Catalogue site**:
The site where the catalogue is browsed, with one page per family and a set of compositions.
_Avoid_: Docs, library, storybook, playground

**Slice**:
One sub-folder of a family holding a single component with its own code: the base component, a treatment, or a distinct member such as an icon button. A slice is the unit that gets ejected.
_Avoid_: Sub-component, module, variant folder

**Line**:
The one continuous band that carries a sequence, such as the steps of a stepper, or the two stops of a switch. The part behind the current stop is travelled; the part after it is ahead.
_Avoid_: Track, bar, rail, progress bar

**Stop**:
One step's place on a line, drawn as a ring. A stop is done, current or ahead; an ahead stop is next or later.
_Avoid_: Node, dot, marker, bullet

**Confirmation**:
What a host app shows once something has happened, such as an order placed: an ink check on a green tile and a sentence saying what happened, announced as a status.
_Avoid_: Snackbar, success banner, alert
**Reached**:
The furthest stop a person has arrived at on a line. After returning to an earlier stop, the stops before the reached one stay done, even those ahead of the current stop, while the line stays travelled only up to the current stop. A done stop ahead of the current one is drawn with its ink check on white, so yellow stays behind the person.
_Avoid_: Visited, max step, high-water mark
**Done mark**:
The ink check that means done or chosen, wherever it appears: a done stop, a corrected field, a checked box, a chosen option.
_Avoid_: Tick, success icon, valid icon
**Mark**:
A small drawing set beside words to say what they do or what state they are in: an arrow, a check, a cross. The done mark is one.
_Avoid_: Glyph, pictogram
**Forward action**:
The one action on a screen that moves a person on to what comes next, drawn as the primary button and allowed to carry the forward arrow. It is never destructive.
_Avoid_: Call to action, CTA, next button

**Code block**:
A panel that shows code from a host app, with its language named in a header above it and a Copy button. It can number its lines, mark lines as **highlighted**, and mark lines as **added** or **removed**, with the counts of each in the header. Colouring the code is **highlighting**, done by the highlighter, which is separate from marking a highlighted line.
_Avoid_: Snippet, code sample, syntax box

**Character limit**:
The most characters a host wants in a textarea, shown as a count such as "120 of 500" under it. It is advice, not a wall: a person can type past it, the count turns red, and the host's validation decides whether the form accepts it.
_Avoid_: Max length, counter, character cap

**Sheet**:
A panel that opens over the page from an edge: from the bottom on a phone, from the start or end side on wider screens. It is a dialog, named by its title, dismissed by its close button, Escape, a press outside or a swipe toward its edge. On a phone it carries a **grip**, the short ink bar at its top that is dragged to close it.
_Avoid_: Drawer (Base UI's name for the part it is built on), side panel, bottom sheet

**Dialog**:
A panel in the middle of the screen that asks for a person's attention before they return to the page, such as renaming an address. It is named by its title, takes focus on its first field (or its close button when there is none), and is dismissed by its close button, Escape, a press outside or its own Cancel.
_Avoid_: Modal, lightbox

**Confirm**:
The dialog a destructive action opens to ask before it runs, such as "Delete this address?". It has no close button: Cancel or Escape says no, a press outside does nothing, focus starts on Cancel, and the red button names what it destroys. Not to be confused with a **confirmation**, which reports that something has already happened.
_Avoid_: Alert dialog (Base UI's name for the part it is built on), are-you-sure prompt

**Table**:
Rows of data named by a caption, under column headers. Below 40rem of its own width a table looks like a list: each row is one item, with its **title** (the first column, which names the row) and its **value** (the last numeric column, the one figure that sums it up) on the first line, and every other cell on its own line beside its column's name. It stays a table to a screen reader; it never scrolls sideways.
_Avoid_: Grid, data grid, spreadsheet

**Tooltip**:
A short note behind a **question mark**, the 24px ink circle placed beside the thing it explains: a field label, a table header, a word in a sentence. A click or tap opens it, so it works on a phone; it is not shown on hover. It opens below the question mark (above when there is no room), lined up from its start or end corner with its arrow on the question mark, and closes on a press outside, the question mark again, its close button or Escape.
_Avoid_: Toggletip, info icon, hint

**Combobox**:
A field you type into to find one choice in a long list, such as a country. Typing keeps only the rows whose name holds the typed letters anywhere, ignoring capitals and accents, and marks those letters in each row. Only a row can be chosen: letters typed and not chosen are dropped when focus leaves. A ✕ clears the choice. A select is the same choice without typing, for a short list.
_Avoid_: Autocomplete, typeahead, searchable select

**Menu**:
A list of actions that opens from a button, such as Duplicate order or Cancel order on an order. Choosing a row does it and closes the menu; nothing is kept, unlike a select, which holds a value for a form. A row can be disabled, destructive (Signal Red) or grouped under a heading, and rows are split by separators.
_Avoid_: Dropdown, action sheet, context menu

**Popover**:
A panel that opens from any button the host passes, holding anything: a share form, an account menu, a filter. It looks and lines up like a **tooltip**, from the edge of its button, with an arrow only when asked, and closes on a press outside, its button again or Escape. It has no close button; a host that wants a Cancel button makes one with `PopoverClose`.
_Avoid_: Dropdown panel, flyout

**Toast**:
A short message that rises at the bottom of the screen after something happened, such as Address saved: bottom centre on a phone, bottom right on a wide screen. It can be plain or carry a status (success, warning, error), shown by a corner triangle and read out as its name. It leaves by itself after 5 seconds, 10 with an action, while an error stays until closed; resting the pointer on it holds it. At most three show at once, the newest at the bottom, and F6 moves focus to them. The host sets up `ToastProvider` once and raises one with `useToast`.
_Avoid_: Snackbar, flash message

**Tabs**:
A row of labels that each show one panel in the same place, such as Details, Sizing and Delivery on a product. The selected tab carries the **rule**, the short ink stroke on the line under it, which travels to the next tab chosen. The arrow keys move between tabs and select as they go.
_Avoid_: Segmented control, tab bar, pills

**Accordion**:
A stack of titles that each open a panel under themselves, such as the questions on a help page. One panel is open at a time unless the host allows several. Each title is a heading and a button; its down arrow turns to point up while its panel is open. An item can be disabled. A closed panel stays in the page, so find-in-page reaches its words and opens its item.
_Avoid_: Collapsible, disclosure, expander
**Pager**:
The two links at the foot of a page in a sequence, such as a guide: one to the previous page and one to the next, each showing its direction and that page's title. The first page has no previous link and the last has no next link. It is not a row of page numbers; numbered pagination is a different component and is not this.
_Avoid_: Pagination, page navigation
**Breadcrumbs**:
The trail of links from a host app's first page down to the page a person is on, such as Home, Orders, Order #2041, Delivery address. Each one is a **breadcrumb**; the last is the current page and is not a link. A **separator**, "/", stands between two breadcrumbs and is never read out. Below 40rem of their own width only the way back shows: an arrow and the **parent page**, the breadcrumb just before the current one.
_Avoid_: Crumb trail, location bar

**Slide**:
One item in a carousel, such as a photo, shown one slide wide by default and named by its place, such as "2 of 4: Pocket".
_Avoid_: Card, carousel item
**Thumb**:
The stop that travels along a switch's short line, from off to on and back.
_Avoid_: Knob, handle, toggle
**Mixed**:
The state of a checkbox that stands for a group when some, but not all, of the group is checked. It is drawn as a short white dash on an ink box, and assistive technology hears it as partly checked.
_Avoid_: Indeterminate, partial, tristate
