---
"bottega-ui": minor
---

Add Pager: the previous and next links at the foot of a page. `<Pager previous={{ label: "Getting started", href: "/start" }} next={{ label: "Button", href: "/button" }} />` gives a navigation landmark named "Previous and next pages" with a `rel="prev"` and a `rel="next"` link, each showing its direction and that page's title. Leave `previous` out on the first page and `next` out on the last, and no link is drawn there; with neither, nothing is rendered. A page takes `render`, such as `render: <Link href="/button" />`, to use the host's router link. `name`, `previousName` and `nextName` translate the landmark and the direction words. It is two columns from 40rem of its own width and stacked below that. It is not numbered pagination.
