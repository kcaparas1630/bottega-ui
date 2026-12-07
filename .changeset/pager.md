---
"bottega-ui": minor
---

Add Pager: the previous and next links at the foot of a page. `<Pager previous={{ title: "Getting started", href: "/start" }} next={{ title: "Button", href: "/button" }} />` gives a navigation landmark named "Previous and next pages" with a `rel="prev"` and a `rel="next"` link, each showing its direction and that page's title. Leave `previous` out on the first page and `next` out on the last, and no link is drawn there; with neither, nothing is rendered. A page is either `{ title, href }` or `{ title, render }`, where `render` is the host's router link carrying its own address, such as `render: <Link href="/button" />`. `name`, `previousName` and `nextName` translate the landmark and the direction words. It is two columns from 40rem of its own width and stacked below that. It is not numbered pagination.
