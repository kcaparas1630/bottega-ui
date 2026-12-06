---
"bottega-ui": minor
---

Add Toast: a short message raised with `useToast().add({ title, description, type, action })` under one `ToastProvider`. It sits at the bottom centre of a phone and the bottom right of a wide screen. `type` is `success`, `warning` or `error`, marked by a corner triangle and read out as its name. A toast leaves after 5 seconds, 10 with an action; an error stays. Pointing at it holds it, at most three show at once, every toast has a close button, and F6 moves focus to them.
