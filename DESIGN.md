---
name: "bottega-ui"
description: The house design language of bottega-ui. One continuous line carries every sequence, set in signage-weight type on a stone ground.
---

<!-- SEED: established with the user before implementation; re-run /impeccable document once there's code to capture the actual tokens and components. -->

# Design System: bottega-ui

Status of every value in this file: a hex code, size or weight written here was shown in the sketch the author chose (`.impeccable/mocks/decision/metro-yellow.html`) and is provisional until proven on button, field and stepper. Anything marked `[to be resolved during implementation]` has not been designed.

## Overview

**Creative North Star: "The Line"**

The source is Bob Noorda's signage for the Milan Metro, 1964: one coloured band runs unbroken through every station and carries everything a traveller needs to read. This system takes that idea and nothing else from it. Wherever an interface has a sequence (steps, progress, tabs, a carousel's position), one thick continuous line carries it, and each item is a stop on that line. Yellow on the line means travelled. Grey means ahead.

The world lends four things only: type, palette, density and the line. It never supplies layout, navigation or controls. A button is a button and an input is an input, sized and weighted like signage so they read at a glance: 48px tall, 2px ink borders, labels at weight 700. The surface is flat. There are no shadows, no gradients and no decoration that does not carry state.

Motion follows the same grammar in three parts. **Depart:** a control answers a pointer or key immediately. **Travel:** progress moves along the line at a steady speed. **Arrive:** it slows into the stop, and the stop marker settles. Exits are quicker than entrances. Under reduced motion every change is an instant swap and the line fills without travelling. The one exception is a loading button: its mark cannot travel, so it is held in the middle of its groove, a third as wide, and fades in and out over 1600ms instead. It never spans the button, where it would read as an underlined label. A host's Theme with reduced motion leaves the travelling mark as it is. The motion tokens are provisional until proven on button, field and stepper: depart 80ms, quick 150ms, travel 520ms on a steady-then-slowing curve (`cubic-bezier(0.3, 0.3, 0.12, 1)`), arrive 260ms with a small overshoot (`cubic-bezier(0.34, 1.36, 0.64, 1)`), return 260ms, and a settling curve (`cubic-bezier(0.22, 1, 0.36, 1)`) for everything else. A field that fails a submit shakes its input once, 280ms, reaching 6px and settling at 4px; it shakes again on every further failed submit and never under reduced motion. Other distances are `[to be resolved during implementation]`.

The author confirmed four outcomes this system must avoid: reading as a costume, reading as a restyled default kit, being too loud for a serious app, and being too quiet to recognise.

**Key Characteristics:**

- One continuous line per sequence, 12px thick, with ring stops.
- Signage-weight type: one grotesque family, weights 500 to 800, nothing under 14px.
- Stone ground, white panels, ink borders, one yellow that always carries an ink edge.
- Large controls: 48px tall with 2px borders.
- Flat: depth comes from two tonal layers and borders, never shadows.
- Every state has a second signal besides colour.
- A focus ring on every focusable control: a 3px white gap, then a 3px ink ring.

## Colors

A stone ground and near-black ink carry almost everything; one yellow does the moving, and red is kept for what has gone wrong.

### Primary

- **Line Yellow** (#F2B90C): the action that moves a person forward (primary button), the travelled part of a line, the fill of a done stop, the ring of the current stop, and the catalogue site's header band. Ink text on it measures 10.02:1. Yellow itself measures 1.51:1 on stone and 1.79:1 on white, so it is never the only thing marking an edge.
- **Yellow Deep** (#D49F00): hover on a yellow control. Ink text on it measures 7.49:1. A loading button keeps its resting fill and shows the loading mark instead.

### Secondary

- **Signal Red** (#B01E14): the border and message of an invalid field, and the fill of the destructive button, whose white label measures 6.90:1. 5.82:1 on stone, 6.90:1 on white. It is never used for anything that moves a person forward.
- **Signal Red Deep** (#8E170F): hover on the destructive button.

### Tertiary

- **Line Green** (#0A8F4E): the fill of the confirmation's check tile, and nothing else. It measures 3.51:1 on stone, 4.16:1 on white and 4.32:1 under the ink check, enough for a graphic and too little for small text, so it is never used for text. It never appears on a line. Provisional until a confirmation is built in the package.

### Neutral

- **Stone Ground** (#ECECE6): the page background, and the hover fill of the quiet button, which keeps its ink edge and label. A hovered quiet button sinks toward the page instead of filling with ink, so it never outweighs the one yellow action; solid ink is kept for pressed.
- **Panel White** (#FFFFFF): input fills, panels, the quiet button, the gap inside the focus ring.
- **Sign Ink** (#171715): text and the marks drawn with it, and the colour the Ink Edge takes (a white label on it measures 17.95:1). 15.14:1 on stone.
- **Timetable Grey** (#55554E): help text, step status, secondary labels. 6.33:1 on stone, 7.51:1 on white.
- **Ahead Grey** (#85857D): the part of a line not yet travelled and the ring of an upcoming stop. It measures 3.13:1 on stone, the 3:1 a meaningful graphic needs. Darkened from the sketch's #A9A9A1 (1.99:1); provisional until proven on the stepper.
- **Disabled Fill** (#D9D9D2) with **Disabled Border** (#8A8A82): disabled inputs and buttons, with Timetable Grey text (5.30:1). Disabled Fill alone is also an Accordion's pressed title row, under ink text.

Five tokens point at these colours, so a host app can change one job without the others. None has a value of its own in the house design language.

- **Ink Edge** (`--color-ink-edge`, Sign Ink): every control border and rule, the edge on every yellow shape, the focus ring, the solid fill of a pressed or checked control, the highlighted Menu row, the question mark of an open Tooltip and the Sheet's grip. Sign Ink itself is then the words and the marks drawn with them.
- **On Ink Edge** (`--color-on-ink-edge`, Panel White): the words and marks on an Ink Edge fill: a pressed Button, Carousel arrow or Pager link, a checked Checkbox's mark, the highlighted Menu row and the question mark of an open Tooltip.
- **On Yellow** (`--color-on-yellow`, Sign Ink): the words and marks on a Line Yellow fill, and selected text in a field.
- **On Red** (`--color-on-red`, Panel White): the words and marks on a Signal Red fill.
- **Dim** (`--color-dim`, Sign Ink): the layer behind a Dialog and a Sheet, at `--opacity-dim`.

A dark theme has not been designed. `[to be resolved during implementation]`

### Named Rules

**The Ink Edge Rule.** Yellow never stands alone on a light surface. Every yellow shape (button, line, stop) carries a 2px edge in the Ink Edge colour (`--color-ink-edge`, Sign Ink in the house design), because yellow against stone is 1.51:1 and the edge is what makes the shape visible.

**The Travelled Rule.** On a line, yellow means behind you and grey means ahead. No third colour appears on a line. A done stop ahead of the current one, left there when a person returns to an earlier step, keeps its ink check on a white mark: never yellow.

**The Forward Rule.** Yellow is spent on the one action that moves a person forward. A screen has one yellow button. An action that destroys something is Signal Red with a white label, and its label names what it destroys. Everything else is ink on white, which is why a button with no variant chosen is the quiet one.

**The Second Signal Rule.** No state is carried by colour alone. Invalid adds a warning triangle, a 3px border and a bold message. Done adds a check. A confirmation adds the check and a sentence that says what happened. Current adds a second ring. Disabled changes fill and border together.

Open conflict: yellow is the forward colour here and the warning colour by convention. A warning status must be told apart from a primary action by something other than hue. `[to be resolved during implementation]`

## Typography

**Display Font:** Schibsted Grotesk (with system-ui, sans-serif)
**Body Font:** Schibsted Grotesk (with system-ui, sans-serif)
**Label/Mono Font:** `[to be resolved during implementation]`. Figures use tabular numerals from the main family until a data face is chosen.

**Character:** One family doing every job, the way a signage alphabet does. Heavy, tightly fitted titles; medium-weight text that stays open at 16px.

The face is provisional. It was chosen in the sketch because the system needs weights from 500 to 800 that stay legible at 14 to 18px, in one variable family under an open licence. It has to be tested on the three components against at least one alternative before it is recorded as the house face.

### Hierarchy

- **Display** (800, 56px, line-height 1, letter-spacing -0.03em): page titles.
- **Headline** (800, 26px, line-height 1, letter-spacing -0.02em): panel titles.
- **Title** (800, 18px, line-height 1.15): step labels on a line.
- **Body** (500, 16px to 17px, line-height 1.4): input text and running text.
- **Label** (700, 15px to 16px): field labels and button labels.
- **Small** (500, 14px): help text, messages and step status. This is the smallest size in the system.

The sizes between Tailwind's own steps are tokens, so a host changes them in its theme: `--text-label` (15px), `--text-body-large` (17px), `--text-panel-title` (22px, the title of a Sheet or a dialog) and `--text-code` (14px, code in a Code block). The 14px, 16px and 18px steps are Tailwind's `text-sm`, `text-base` and `text-lg`. A mark drawn beside text, such as an arrow, is `--spacing-mark` (18px). Against the hierarchy above, `--text-label` is the 15px end of Label, `--text-body-large` is the 17px end of Body, and `--text-panel-title` sits between Title and Headline.

### Named Rules

**The Glance Rule.** Nothing is set below 14px, and anything a person acts on is set at weight 700 or heavier.

**The Sentence Case Rule.** Labels are sentence case at normal letter-spacing. No tracked capitals.

## Layout

Density is comfortable. Controls are 48px tall, which keeps every target above 44px. The exceptions are Button's link variant, which sits at the height of its text (at least 24px, inside WCAG 2.2's 24px target size) so it can stand in a sentence, a breadcrumb link on a wide screen, which does the same so the trail can wrap, and an accordion's title row, which is at least 56px tall. A 42px size appeared in the sketch's states panel; whether the system has a compact density is `[to be resolved during implementation]`.

A sequence runs along its line, and the content it governs sits below it. Help text and messages sit under their control. A form stays compact until its first submit; from then on each field keeps its message row whether or not it has content, so correcting one never moves the fields below it.

A line runs horizontally by default, with every stop labelled beneath it. When the stepper's own container is too narrow for its labels, it compacts: the stops stay, the labels beneath them go, and the stepper shows only the current step's name and its position ("Step 2 of 4"). The other labels stay available to assistive technology. The switch follows the stepper's container width, not the viewport, so it holds wherever a host app places it; the switch happens below 34rem, provisional until tested with more and longer steps. A vertical line in which each step holds its own content was prototyped and deferred until a composition or host app needs it.

The spacing scale, container widths and breakpoints are `[to be resolved during implementation]`. One invariant is already fixed: a line never breaks into separate pieces.

## Elevation & Depth

Flat. There are no shadows anywhere in the system. Depth comes from two tonal layers, Stone Ground and Panel White, and from 2px ink borders.

The focus ring is drawn with two stacked rings (a 3px Panel White gap, then 3px Sign Ink). It marks state and is not elevation. On the stone ground the white gap is nearly invisible (1.2:1); the ink ring is what carries it.

Overlays such as dialog, popover and tooltip belong to the second tranche. The Sheet and the dialog separate from the page without a shadow, by a 2px ink edge on every side that meets the page and an ink dim at 55% behind them, the `--opacity-dim` token. A tooltip and a popover dim nothing, since the page stays usable behind them; they separate by the same 2px ink edge on Panel White. A tooltip always carries an arrow whose tip sits on its question mark; a popover opens 8px from the edge of its button and carries the arrow only when asked.

### Named Rules

**The Flat Rule.** A surface is separated by tone or by a border, never by a shadow or a blur.

## Shapes

Corners are small and constant: 4px on controls, 6px on panels, 3px on tags. Circles are reserved for stops on a line. Buttons and badges are not circular.

Borders are 2px Sign Ink on every control, the yellow button included, and 3px Signal Red when a field is invalid.

The line is 12px thick with square ends, and its travelled part carries a 2px ink edge. A stop is a 44px circle with a 6px ring: filled yellow with an ink check and an ink edge when done, white with a yellow ring and an outer ink ring when current, white with a grey ring when ahead.

## Families

How each family carries the house language when it has no sequence for the line to carry. Provisional until each family is built and reviewed; written before Textarea, Checkbox, Radio group, Switch, Select, List and Carousel so they start from the house language, not from a default kit.

### Shared rules

**One mark, one meaning.** The ink check means done or chosen wherever it appears: a done stop, a checked box, the chosen option in a select, a selected list row. The double ring (an inner ring inside an outer ink ring) means current or selected: the current stop, the selected radio.

**Yellow is spent on moving forward.** Line Yellow fills the one forward action and the travelled part of a line, and nothing else. Choices are marked in ink, so a settings form with ten checkboxes and five switches stays quiet and the yellow button still leads.

**Depart, Travel, Arrive everywhere.** A control answers a press at once (Depart). Anything that moves along a path, such as a switch's thumb or a carousel's position, travels at a steady speed and slows into place (Travel, Arrive). A mark that appears settles with the arrive overshoot. Under reduced motion each is an instant swap.

**Signage weight.** A family's own label is weight 700 and sentence case, set beside or above its control, never inside a tracked capital tag.

### Each family

- **Button.** The forward action carries an arrow in its label's colour that departs `--motion-arrow-depart` (3px) on hover and press and returns quicker than it left; a destructive button never carries it. Quiet hover sinks to Stone Ground; pressed is ink for every variant. A loading button keeps its resting fill and shows a loading mark: a short segment travelling along a faint groove at its bottom, held in the middle of the groove and fading in place under reduced motion. The link variant is a button drawn as underlined text, for actions inside or beside a sentence such as Resend code: ink at weight 700 at the height of its text, a 2px ink underline that thickens to 4px on hover and press, the house focus ring with room around the text, the loading mark's groove in place of the underline along the text's width, and grey with no underline when disabled. It never carries the forward arrow, and it wraps left-aligned. Approved by Kent from a rendered mock (2026-12-05).
- **Sheet.** A panel that opens over the page, on Base UI's Drawer. On a phone it rises from the bottom, full width, Panel White with a 2px ink top edge, panel corners on top and a short ink grip to drag it down. From 40rem it opens against the start edge (or the end, with `side`), full height and 24rem wide, with a 2px ink inner edge. The title sits beside a square close button that takes focus on opening; the page behind dims under ink at 55%, with no shadow. It travels in over 520ms and settles, leaves in 260ms, follows the finger while swiped, and appears at once under reduced motion. Approved by Kent from a rendered mock (2026-12-05).
- **Code block.** Panel White with the 2px ink edge and panel corners, under a Stone Ground header holding the language at weight 700, the added and removed counts, and a quiet Copy button that reads Copied with the done mark for 2 seconds, or Not copied in Signal Red with the invalid edge when the clipboard refuses, while the reader is told to select the code and copy it by hand. Code is in the system monospace, coloured by the code palette: keyword #9A3412 at weight 700, string #0A6B3D, function #1D4ED8, type and attribute #7E22CE, number #8A5300, comment #6B6B63, punctuation #55554E, tag #B01E14 at weight 700, each at least 4.5:1 on white and on both tints. Line numbers sit on the start side in comment grey behind a Disabled Fill rule. A highlighted line sinks to Stone Ground with a 4px ink mark on its start edge. An added line has a #E3F2E9 tint and a green plus, a removed line a #FBE7E5 tint and a red minus, so colour is never the only signal; a diff has one column of numbers. Long lines scroll sideways and fade at the edge they continue past. Approved by Kent from rendered mocks (2026-12-05).
- **Dialog and confirm.** A dialog sits in the middle of the screen, at most 28rem wide with 16px kept clear around it: Panel White with a 2px ink edge on every side and panel corners, since it meets the page on every side, over the same 55% ink dim as the Sheet. The title and square close button match the Sheet, a grey description sits under the title, and focus lands on the first field. Its actions sit bottom right in reading order, the main action last; on a phone they stack full width with the main action on top. A confirm is the dialog a destructive action opens: no close button, focus on Cancel, and the red button naming what it destroys. Both fade in over 520ms while rising 8px, leave in 260ms, and appear at once under reduced motion. Approved by Kent from a rendered mock (2026-12-05).
- **Table.** Panel White with the 2px ink edge, its caption at weight 800 with an optional grey description. Column headers sit at weight 700 on Stone Ground between two ink lines; rows are divided by the Disabled Fill line, as in List; the title column is the row header at weight 700; numeric columns sit at the end edge in tabular figures; a footer row of totals sits at weight 800 above an ink line. Below 40rem of its own width the header row goes and each row becomes an item: title and value at 17px on the first line, then each other cell beside its column's name in Timetable Grey. It never scrolls sideways, because a screen reader's sideways swipe already means next item. Approved by Kent from rendered mocks (2026-12-05).
- **Tabs.** Tabs sit on a 2px ink line. Each tab is weight 700 in Timetable Grey; the selected tab is ink and carries a 5px ink rule on the line, which travels to a newly chosen tab with the travel timing and jumps under reduced motion. Hover turns a tab ink on Stone Ground, like the quiet button; keyboard focus is the house ring. A disabled tab is Disabled Border grey and struck through; the arrow keys reach it without selecting it. When the row is wider than its space it scrolls sideways and fades at the edge it continues past, while the line stays whole. Approved by Kent from a rendered mock (2026-12-05).
- **Accordion.** Items sit on the List's rules: a 2px ink line above and below the whole accordion, and a 2px Disabled Fill rule between items. Each title is a full-width row at least 56px tall, weight 700 at 17px, set 12px in from each edge like a List row, with the Select's down arrow at its end edge, which turns to point up while its panel is open. Hover sinks the row to Stone Ground, like the quiet button; pressed sinks it one step further, to Disabled Fill, and stays quieter than a button's ink because the row spans the whole width; keyboard focus is the house ring. A disabled title and its arrow are Disabled Border grey and the title is struck through, like a disabled tab. A long title wraps beside its arrow, and a word too long for the row is hyphenated where the page declares its language. The panel is Timetable Grey at weight 500, at most 46 characters wide. It opens to its height over 260ms on the settling curve and closes in 150ms, the arrow turns in 150ms, and both swap at once under reduced motion. A closed panel stays in the page, so find-in-page reaches its words; a match opens its item at once, without the opening motion. Approved by Kent from a rendered mock (2026-12-06); the quieter pressed row on 2026-12-07.
- **Pager.** The previous and next links at the foot of a page, under a 2px ink line with 32px above them: two equal columns with a 16px gap from 40rem of its own width, stacked below that. Each link is a Panel White panel with the 2px ink edge and panel corners, at least 96px tall, holding a 15px row at weight 700 in Timetable Grey with the direction word and an arrow, then the page's title at 24px and weight 800, which wraps. The next link is set against the end edge and stays in the end column on a first page. Hover sinks the panel to Stone Ground, like the quiet button, and the arrow departs `--motion-arrow-depart` in its own direction, returning quicker than it left and staying still under reduced motion. Pressed is ink with white words, as for every button, and the arrow stays departed while the link is held. Keyboard focus is the house ring. On a right-to-left page the previous link sits at the right and each arrow points and departs outward. A page with no neighbour on one side draws no link there. The look follows the site's documentation pager. Approved by Kent from the rendered screenshots (2026-12-06).
- **Breadcrumbs.** A wrapping row at 16px with 12px between its parts and 8px between its rows, so a link's focus ring clears the separators beside it and the row above it: each link is ink at weight 700 with a 2px underline set 4px below, which thickens to 4px on hover and press as Button's link variant does, and takes the house focus ring from the keyboard. An Ahead Grey separator, "/", stands between breadcrumbs and is never read out. The current page is last, at weight 800 with no underline, and is not a link. Below 40rem of their own width only the way back shows: an arrow pointing back, which turns round where the page reads right to left and sits on the first line of a name that wraps, and the parent page, 44px tall; the other breadcrumbs and the separators are neither shown nor read out, so nothing takes focus unseen. Breadcrumbs that hold only the current page show it there, and breadcrumbs with no current page show their last link as the way back. Approved by Kent from a rendered mock (2026-12-06).
- **Field, text input and textarea.** The label sits above at weight 700. Help text stays visible while the field is invalid; the error takes its own row below the help, and both rows are reserved so nothing shifts. When a submit finds an earlier error corrected, the done mark settles in before the help text. A field keeps `--field-stack-space` below itself, except the last in its container. The 2px ink edge is the control. A textarea is a taller text input with the same edge, focus ring and invalid state, and grows with its content up to a maximum before it scrolls.
- **Checkbox.** A 24px square with a 2px ink edge and a 4px radius. Checked fills with ink and carries the white check, which draws in with the arrive timing. Mixed shows a white dash. The label sits to its right at weight 700; the whole row is the target.
- **Radio group.** A circle, by convention, and the one circle allowed off a line, because a person expects it. Selected takes the double ring: an ink dot inside an ink ring with a white gap. Options stack vertically with the group's label above, like a field.
- **Switch.** A short line with two stops: a 44px by 24px track with a 2px ink edge. Off is an Ahead Grey track; on is an ink track. The thumb travels between the stops with the travel timing and arrives with the overshoot. The label sits to its left at weight 700 and says what is switched on, not "on" or "off".
- **Select.** The trigger is a text input with a down arrow drawn in ink. The list of options opens below it on Panel White with a 2px ink edge and no shadow (the Flat Rule). The highlighted option takes the Stone Ground fill; the chosen option carries the ink check.
- **Combobox.** The Select's field, list and highlighted row, with a text input in place of the trigger: the placeholder in Timetable Grey, then a square ✕ to clear a choice and the down arrow, both quiet buttons that sink to Stone Ground on hover. The letters typed are drawn at weight 800 inside each matching row, and the first match is highlighted. When nothing matches, the list holds one grey line saying so. A disabled combobox drops its ✕. Approved by Kent from a rendered mock (2026-12-06).
- **List.** Rows are separated by 2px Disabled Fill rules, never boxed into cards. A selected row takes the Stone Ground fill and the ink check before its primary text, never a coloured stripe down its side. Row actions are quiet buttons.
- **Stepper.** The line itself. When the host lets a person go back, each done stop becomes a button with the house focus ring, and its label underlines on hover; current and ahead stops stay plain. Step changes are announced politely; a finished stepper says its steps are done.
- **Confirmation.** What a host app shows once something has happened, such as an order placed or a change saved. A Panel White panel on the Stone Ground with the panel radius and no border, so it cannot be read as an input, which is the one place a 2px ink edge around white means "type here". Inside it, a 32px square tile in Line Green with a 2px ink edge and the control radius carries the ink check, the same check as a done stop and a corrected field. Beside the tile, one sentence at weight 700 in Sign Ink says what happened; a second line in Timetable Grey may say what follows. The panel is a `role="status"` region, so it is announced politely without moving focus. The check settles in with the arrive timing; under reduced motion it is simply there. It stays until the person moves on and never closes on a timer.
- **Carousel.** Its position is a sequence, so it carries the line: one stop per slide, travelled in yellow up to the current slide, which takes the double ring. Moving to the next slide sends the line travelling. Slides change only when a person asks; nothing advances on a timer. Its line keeps the 12px thickness with stops of 24px, smaller than a stepper's because they carry no labels; previous and next are quiet square buttons either side, and a single slide shows no line or buttons.
- **Toast.** Panel White with the 2px ink edge and panel corners, 360px wide, at the bottom centre of a phone and the bottom right from 40rem, the newest at the bottom of a stack of at most three. The title sits at weight 800 with a grey description and an underlined action at weight 800; a square ✕ like the Sheet's closes it. A status toast carries a 40px triangle in its start corner: Line Green with a white check for success, Line Yellow with an ink ! for warning, Signal Red with a white cross for error, so no two statuses share a mark, and its status name is read before the title. It rises 8px while fading in over 150ms and fades out, fading only under reduced motion. Approved by Kent from a rendered mock (2026-12-06); the error cross from a second mock (2026-12-07).

## Do's and Don'ts

### Do:

- **Do** carry every sequence on one continuous 12px line with ring stops.
- **Do** give every focusable control the focus ring: a 3px white gap, then a 3px Sign Ink ring.
- **Do** pair every state colour with a second signal: an icon, a border width, a weight or a shape.
- **Do** keep one yellow button per screen; make every other button ink on white.
- **Do** put a 2px ink edge on every yellow shape.
- **Do** reserve the message row under a field so nothing shifts when a message appears.
- **Do** keep text at 14px or larger and action labels at weight 700 or heavier.

### Don't:

- **Don't** dress it as a transit system: no station names, roundels, line badges, route maps or curved track. The line is the only thing taken from the source.
- **Don't** use a line as decoration on a container that has no sequence, and don't use a coloured stripe down the side of a card.
- **Don't** add shadows, blurs or gradients.
- **Don't** use Line Yellow for text, icons or borders, and don't place it on a light surface without its ink edge.
- **Don't** use red for anything that moves a person forward. Red means something is wrong or will be destroyed.
- **Don't** use tracked capitals for labels.
- **Don't** let the yellow header band into the package. It belongs to the catalogue site's shell; a host app decides its own shell.
- **Don't** draw a confirmation as a white box with a full ink border, as green text, as a stripe down its side or as a yellow fill. It is a borderless panel, an ink check on a green tile and an ink sentence.
- **Don't** show a state by fading alone. Hover, pressed and disabled each change fill or border; Button's link variant, which has neither, changes its underline instead.
