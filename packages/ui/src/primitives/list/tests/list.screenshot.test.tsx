import { expect, test } from "vitest";
import { render } from "vitest-browser-react";
import "../../../../tests/harness/test-host.css";
import { Button } from "bottega-ui";
import { List, ListRow } from "../index";

const stages = {
  "rows with values": (
    <List label="Your order" empty="Your cart is empty">
      <ListRow title="Linen apron, ink" detail="1 × €48.00" value="€48.00" />
      <ListRow title="Brass pen nib set" detail="2 × €18.00" value="€36.00" />
    </List>
  ),
  "rows with actions": (
    <List label="Saved addresses" empty="No saved addresses">
      <ListRow
        title="Calle de la Palma 14, 2B"
        detail="28004 Madrid"
        action={<Button>Edit</Button>}
      />
      <ListRow
        title="Avenida de América 3"
        detail="28002 Madrid"
        action={<Button>Edit</Button>}
      />
    </List>
  ),
  "a selected row": (
    <List label="Delivery address" empty="No saved addresses">
      <ListRow
        title="Calle de la Palma 14, 2B"
        detail="28004 Madrid"
        selected
      />
      <ListRow title="Avenida de América 3" detail="28002 Madrid" />
    </List>
  ),
  "a selected row on the stone ground": (
    <List label="Delivery address" empty="No saved addresses">
      <ListRow
        title="Calle de la Palma 14, 2B"
        detail="28004 Madrid"
        selected
      />
      <ListRow title="Avenida de América 3" detail="28002 Madrid" />
    </List>
  ),
  "given long text": (
    <List label="Your order" empty="Your cart is empty">
      <ListRow
        title="Hand-stitched linen apron in ink, with a brass buckle and two deep pockets"
        detail="1 × €48.00, made to order and sent within ten working days"
        value="€48.00"
      />
    </List>
  ),
  empty: <List label="Your order" empty="Your cart is empty" />,
};

for (const [name, stage] of Object.entries(stages)) {
  test(`a list looks as designed with ${name}`, async () => {
    const screen = await render(
      <div
        className={`pointer-events-none w-96 p-4 ${name === "a selected row" ? "bg-panel-white" : "bg-stone-ground"}`}
        data-testid="stage"
      >
        {stage}
      </div>,
    );

    await expect
      .element(screen.getByTestId("stage"))
      .toMatchScreenshot(`list-${name.replaceAll(" ", "-")}`);
  });
}
