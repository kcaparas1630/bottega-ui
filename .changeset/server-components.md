---
"bottega-ui": patch
---

List, Stepper and Carousel can be used in a React Server Component page. List created React context without marking its file as a client module, and Stepper and Carousel handed a function across the server boundary; Next.js failed the build for each.
