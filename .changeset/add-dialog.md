---
"bottega-ui": minor
---

Add Dialog and Confirm. `<Dialog trigger={<Button>Rename</Button>} title="Rename this address" actions={…}>…</Dialog>` opens a panel in the middle of the screen, named by its title and described by `description`, with focus on its first field, closed by its close button, Escape, a press outside or a `<DialogClose render={<Button>Cancel</Button>} />`, and focus back on the trigger. `<Confirm … cancel={<Button>Cancel</Button>} confirm={<Button variant="destructive" onClick={remove}>Delete address</Button>} />` asks before a destructive action: focus starts on Cancel, Escape or Cancel says no, and a press outside does nothing.
