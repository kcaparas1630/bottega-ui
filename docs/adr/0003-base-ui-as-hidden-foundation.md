# Base UI is the behaviour foundation, and it stays hidden

Accessible behaviour (keyboard models, focus management, screen-reader semantics) is built on Base UI rather than written from scratch, and Base UI is a regular dependency that host apps and ejected components never import directly. We chose Base UI because it is MIT-licensed, released about monthly, has form field, validation and combobox primitives, and exposes enter and exit states made for CSS transitions, which fits a core package that animates with CSS only. It is hidden so that it can be replaced without breaking host apps.

## Considered Options

- **Ark UI.** Ships a stepper and a carousel, which Base UI lacks. Rejected: a breaking major version was in pre-release at the time, and it documents exit animation through keyframes only.
- **React Aria Components.** The deepest accessibility work and a real listbox. Rejected: its toast was still exported as unstable, and its styling model fits the CSS-transition approach less directly.
- **Radix Primitives.** Rejected: no combobox, and a slower release cadence.
- **Writing all behaviour ourselves.** Rejected: years of accessibility work that would displace the design and motion work this project exists for.

## Consequences

- Base UI has no stepper, carousel or standalone selectable list. Those three are built in this project and need a manual screen-reader check, since they do not inherit a tested foundation.
- The package re-exposes behaviour through its own API. That is extra surface to maintain, and the price of being able to swap the foundation.
