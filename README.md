# bottega-ui

[![We draw the line. Between default and designed. A yellow switch set to Designed.](https://bottega-ui-site.vercel.app/opengraph-image)](https://bottega-ui-site.vercel.app)

[![npm version](https://img.shields.io/npm/v/bottega-ui)](https://www.npmjs.com/package/bottega-ui)
[![MIT licence](https://img.shields.io/npm/l/bottega-ui)](https://github.com/kcaparas1630/bottega-ui/blob/main/LICENSE)

**Accessible React components for Tailwind CSS v4, with motion built in.**

The components are drawn in one house design, so an app that uses them does not look like every other generated site. Each one is tested for keyboard use, screen readers and reduced motion, and each renders in a Server Component page.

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

## Components

- **Actions:** Button, which can also be a link.
- **Forms:** Field, TextInput, Textarea, Select, Combobox, Checkbox, CheckboxGroup, Radio, RadioGroup, Switch.
- **Navigation:** Tabs, Accordion, Breadcrumbs, Pager, Stepper.
- **Overlays:** Dialog, Confirm, Sheet, Popover, Tooltip, Menu, Toast.
- **Content:** List, Table, CodeBlock, Carousel.

## Make it yours

Change a component with the least work that does the job: tokens first, then variants and props, then class and slot overrides. The tokens are Tailwind theme variables, so setting one in your own `@theme` changes every component:

```css
@theme {
  --font-house: "Barlow", system-ui, sans-serif;
  --color-line-yellow: #f5c400;
  --color-sign-ink: #13261f;
}
```

The last step, ejecting a component to own its source, is not available yet.

## Documentation

- [Components](https://bottega-ui-site.vercel.app/docs): the components, live, with how to use each.
- [Compositions](https://bottega-ui-site.vercel.app/compositions): components put together into screens.
- [Make it yours](https://bottega-ui-site.vercel.app/make-it-yours): changing the look to fit your app.
- [Changelog](https://bottega-ui-site.vercel.app/changelog): what each version changed.

## Licence

[MIT](https://github.com/kcaparas1630/bottega-ui/blob/main/LICENSE).
