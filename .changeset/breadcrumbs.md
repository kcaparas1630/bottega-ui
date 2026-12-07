---
"bottega-ui": minor
---

Add Breadcrumbs: `<Breadcrumbs>` is a navigation landmark named "Breadcrumb" (or by `name`) holding an ordered list, and each `<Breadcrumb href="/orders">Orders</Breadcrumb>` in it is a link. `render` takes a host's own link, such as `<Breadcrumb render={<Link href="/orders" />}>`. The last one is marked `<Breadcrumb current>` and is the current page: plain text, not a link. The separators between them are never read out. Below 40rem of their own width only an arrow and the link to the parent page show.
