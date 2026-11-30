---
version: 1
slug: "compositions-checkout"
primary_target: "compositions/checkout"
related_targets: []
---

# Surface brief: checkout composition, delivery step

## Scope and mode

The checkout composition on the catalogue site, step 2 of 4 (Delivery). Operate: the visitor is completing a form. This is the first surface the house design language is proven on, using the three proving components: button, field with text input, stepper.

## Audience, job, content, constraints

- **Audience:** the author judging whether the three components belong together; later, any developer browsing the catalogue.
- **Job:** fill in delivery details and move to payment, with every state of the three components visible beside the form.
- **Content:** stepper (Cart, Delivery, Payment, Review); six fields (Full name, Email, Street address, City, Postcode, Country); Back to cart and Continue to payment; a states sheet for button and field. All data is sample data and is labelled as such.
- **Constraints:** WCAG 2.2 AA; reduced motion honoured; CSS-only motion; code-led build, no comp.
- **Would feel wrong (confirmed by the author):** a costume, a restyled shadcn, too loud for a serious app, too quiet to recognise.

## Chosen direction and memorable moment

Metro Line, chosen by the author from four sketched directions. The author then replaced red with yellow as the forward colour, because red read as an error. The moment to remember: the thick ink-edged yellow line with ring stops that shows how far you have travelled.

Chosen sketch: `.impeccable/mocks/decision/metro-yellow.html` (screenshot `metro-yellow.png`).

## Direction contract

**THESIS:** One unbroken band carries a sequence through the screen and every step is a stop on it. It refuses the default kit's row of small grey numbered circles joined by hairlines above a neutral form.

**OWN-WORLD:** Stone ground (#ECECE6), white panels, 2px ink (#171715) borders, Line Yellow (#F2B90C) with a 2px ink edge for the forward action and the travelled line, Signal Red (#B01E14) for errors only, a white-gap-and-ink focus ring. Schibsted Grotesk at 500 to 800. 48px controls, 4px radius, flat, no shadows.

**STORY:** The visitor sees where they are on the line, sees which field is wrong and how to fix it, and takes the one yellow action that moves them on.

**FIRST VIEWPORT:** Yellow 64px catalogue header band with ink text with wordmark, four nav items and a Sample data tag. Left work area: breadcrumb, "Delivery" at 56px, the line stepper with four stops (Cart done, Delivery current, Payment and Review ahead), six fields on a six-column grid (Email invalid, Street address focused, Country disabled), Back to cart at the left and Continue to payment in yellow at the right. Right, a 432px white panel: the states sheet for primary button, quiet button and field.

**FORM:** Metro Line, position 1 on the ordered list. seed:1ff4317f45d42b3e

**FINISH:** unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Unresolved decisions

- Yellow is the forward colour and, by convention, the warning colour. A warning status needs a signal other than hue. The destructive button variant is not designed; Signal Red is reserved for it.
- Ahead Grey (#A9A9A1) on the stone ground measures 1.99:1; it must reach 3:1 before release.
- Dark theme, the spacing scale and motion token values. The line's responsive behaviour is settled in DESIGN.md (horizontal by default, compact when its container is narrow; prototyped on the `prototype` branch).
- Whether Schibsted Grotesk survives testing on the three components.
