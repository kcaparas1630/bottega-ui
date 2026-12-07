import { expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import "../../../../tests/harness/test-host.css";
import { Breadcrumb, Breadcrumbs } from "../index";
import { DeliveryAddress } from "./delivery-address";

function LongTrail() {
  return (
    <Breadcrumbs>
      <Breadcrumb href="/">Home</Breadcrumb>
      <Breadcrumb href="/kitchen">Kitchen and dining</Breadcrumb>
      <Breadcrumb href="/kitchen/textiles">
        Table linen, aprons and tea towels
      </Breadcrumb>
      <Breadcrumb href="/kitchen/textiles/aprons">
        Aprons in washed Portuguese linen
      </Breadcrumb>
      <Breadcrumb href="/kitchen/textiles/aprons/cross-back">
        Cross-back aprons with a brass buckle
      </Breadcrumb>
      <Breadcrumb current>
        Linen apron with one deep pocket, in oat, for left-handed cooks
      </Breadcrumb>
    </Breadcrumbs>
  );
}

const states = [
  { name: "on a wide screen", width: 800, trail: <DeliveryAddress /> },
  { name: "a long trail wraps", width: 800, trail: <LongTrail /> },
  { name: "a link hovered", width: 800, trail: <DeliveryAddress /> },
  {
    name: "a link focused from the keyboard",
    width: 800,
    trail: <DeliveryAddress />,
  },
  {
    name: "a link focused in a trail that wraps",
    width: 800,
    trail: <LongTrail />,
  },
  { name: "on a phone", width: 390, trail: <DeliveryAddress /> },
  {
    name: "on a phone with its link focused from the keyboard",
    width: 390,
    trail: <DeliveryAddress />,
  },
  {
    name: "on a phone with a long parent page",
    width: 390,
    trail: <LongTrail />,
  },
  {
    name: "on a phone with only the current page",
    width: 390,
    trail: (
      <Breadcrumbs>
        <Breadcrumb current>Home</Breadcrumb>
      </Breadcrumbs>
    ),
  },
  {
    name: "on a phone with no current page",
    width: 390,
    trail: (
      <Breadcrumbs>
        <Breadcrumb href="/">Home</Breadcrumb>
        <Breadcrumb href="/orders">Orders</Breadcrumb>
        <Breadcrumb href="/orders/2041">Order #2041</Breadcrumb>
      </Breadcrumbs>
    ),
  },
  {
    name: "on a phone reading right to left",
    width: 390,
    trail: (
      <div dir="rtl">
        <DeliveryAddress />
      </div>
    ),
  },
];

for (const state of states) {
  test(`breadcrumbs look as designed: ${state.name}`, async () => {
    await page.viewport(state.width, 240);
    await userEvent.hover(page.elementLocator(document.body), {
      position: { x: 1, y: 1 },
    });

    const screen = await render(
      <div className="p-4">
        <div className="rounded-panel bg-panel-white px-6 py-5">
          {state.trail}
        </div>
      </div>,
    );

    if (state.name === "a link hovered") {
      await userEvent.hover(
        screen.getByRole("link", { name: "Orders", exact: true }),
      );
    }

    if (state.name === "a link focused from the keyboard") {
      await userEvent.tab();
      await userEvent.tab();
    }

    if (state.name === "a link focused in a trail that wraps") {
      await userEvent.tab();
      await userEvent.tab();
      await userEvent.tab();
      await userEvent.tab();
    }

    if (state.name === "on a phone with its link focused from the keyboard") {
      await userEvent.tab();
    }

    await expect(page.elementLocator(document.body)).toMatchScreenshot(
      `breadcrumbs-${state.name.replaceAll(" ", "-")}`,
    );
  });
}
