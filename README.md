# bottega-ui

We draw the line between default and designed: accessible React components for Tailwind CSS v4, with motion built in.

The components are drawn in one house design, so an app that uses them does not look like every other generated site. Each one is tested for keyboard use, screen readers and reduced motion, and each renders in a Server Component page.

See every component at [bottega-ui-site.vercel.app](https://bottega-ui-site.vercel.app).

## Install

```sh
npm install bottega-ui
```

It needs React 19 and Tailwind CSS v4.

## Set up

In your app's main stylesheet, import the package's styles after Tailwind and point Tailwind at the package so it finds the classes the components use:

```css
@import "tailwindcss";
@import "bottega-ui/styles.css";
@source "../node_modules/bottega-ui/dist";
```

The `@source` path is relative to the stylesheet, so adjust it to reach your `node_modules`.

## Use

```tsx
import { Button, Field, TextInput } from "bottega-ui";

export function DeliveryUpdates() {
  return (
    <form>
      <Field label="Email" help="For the delivery updates">
        <TextInput name="email" type="email" />
      </Field>
      <Button type="submit" variant="primary" forward>
        Continue
      </Button>
    </form>
  );
}
```

## Components

- **Actions:** Button, which can also be a link.
- **Forms:** Field, TextInput, Textarea, Select, Combobox, Checkbox, CheckboxGroup, Radio, RadioGroup, Switch.
- **Navigation:** Tabs, Accordion, Breadcrumbs, Pager, Stepper.
- **Overlays:** Dialog, Confirm, Sheet, Popover, Tooltip, Menu, Toast.
- **Content:** List, Table, CodeBlock, Carousel.

## Make it yours

Start with the least work and go further only when you need to.

1. **Tokens.** Colours, the typeface, type sizes, radii and motion are Tailwind theme variables. Set them in your own `@theme` and every component follows:

   ```css
   @theme {
     --font-house: "Barlow", system-ui, sans-serif;
     --color-line-yellow: #f5c400;
     --color-sign-ink: #13261f;
   }
   ```

2. **Props.** Each component has variants and options, such as `variant="quiet"` on a Button.

3. **Classes.** Every component takes `className`, and those with several parts take `classNames` with one entry per part. Your classes win over the package's.

## Code highlighting

`CodeBlock` shows plain code on its own. For colours, install [Shiki](https://shiki.style) and use the separate entry point, so apps that do not highlight code do not load it:

```tsx
import { CodeBlock } from "bottega-ui";
import { highlightCode } from "bottega-ui/highlight";

export async function Example({ code }: { code: string }) {
  return (
    <CodeBlock
      code={code}
      language="tsx"
      colouredLines={await highlightCode(code, "tsx")}
    />
  );
}
```

In a Client Component, use `useHighlightedCode(code, "tsx")` from the same entry point.

## Licence

MIT.
