import { afterEach, expect, test, vi } from "vitest";
import { commands, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import "../../../../tests/harness/test-host.css";
import { scanRecord } from "../../../../tests/harness/wcag-criteria";
import { Accordion, AccordionItem, type AccordionProperties } from "../index";

afterEach(async () => {
  await commands.emulateMotionPreference("no-preference");
});

const arrival = "Orders placed before 14:00 leave the same day.";

const address = "Until the order leaves.";

function Deliveries(properties: Omit<AccordionProperties, "children">) {
  return (
    <Accordion {...properties}>
      <AccordionItem value="arrival" title="When will my order arrive?">
        {arrival}
      </AccordionItem>
      <AccordionItem value="address" title="Can I change my address?">
        {address}
      </AccordionItem>
      <AccordionItem value="gift-wrap" title="Gift wrapping" disabled>
        Not available.
      </AccordionItem>
      <AccordionItem value="returns" title="How do returns work?">
        Send it back within 30 days.
      </AccordionItem>
    </Accordion>
  );
}

test("pressing a title opens its panel and closes the one that was open", async () => {
  const screen = await render(<Deliveries />);

  await screen
    .getByRole("button", { name: "When will my order arrive?" })
    .click();
  await expect.element(screen.getByText(arrival)).toBeVisible();

  await screen
    .getByRole("button", { name: "Can I change my address?" })
    .click();
  await expect.element(screen.getByText(address)).toBeVisible();
  await expect.element(screen.getByText(arrival)).not.toBeInTheDocument();
});

test("an accordion that allows several keeps the first panel open when a second opens", async () => {
  const screen = await render(<Deliveries multiple />);

  await screen
    .getByRole("button", { name: "When will my order arrive?" })
    .click();
  await screen
    .getByRole("button", { name: "Can I change my address?" })
    .click();

  await expect.element(screen.getByText(address)).toBeVisible();
  await expect.element(screen.getByText(arrival)).toBeVisible();
});

test(
  "Tab reaches each title that is not disabled, and Enter and Space open and close its panel",
  { meta: { criteria: ["2.1.1"] } },
  async () => {
    const screen = await render(<Deliveries />);

    await userEvent.tab();
    await expect
      .element(
        screen.getByRole("button", { name: "When will my order arrive?" }),
      )
      .toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect.element(screen.getByText(arrival)).toBeVisible();
    await userEvent.keyboard("{Enter}");
    await expect.element(screen.getByText(arrival)).not.toBeInTheDocument();

    await userEvent.tab();
    await expect
      .element(screen.getByRole("button", { name: "Can I change my address?" }))
      .toHaveFocus();
    await userEvent.keyboard(" ");
    await expect.element(screen.getByText(address)).toBeVisible();
    await userEvent.keyboard(" ");
    await expect.element(screen.getByText(address)).not.toBeInTheDocument();

    await userEvent.tab();
    await expect
      .element(screen.getByRole("button", { name: "How do returns work?" }))
      .toHaveFocus();
  },
);

test("a title says whether its panel is open, and its open panel is a region named by the title", async () => {
  const screen = await render(<Deliveries />);
  const title = screen.getByRole("button", {
    name: "When will my order arrive?",
  });

  await expect.element(title).toHaveAttribute("aria-expanded", "false");

  await title.click();

  await expect.element(title).toHaveAttribute("aria-expanded", "true");
  await expect
    .element(screen.getByRole("region", { name: "When will my order arrive?" }))
    .toHaveTextContent(arrival);
  expect(title.element().getAttribute("aria-controls")).toBe(
    screen.getByRole("region").element().id,
  );
});

test("each title is a heading, at level 3 unless the host sets another level", async () => {
  const screen = await render(<Deliveries />);

  await expect
    .element(
      screen.getByRole("heading", { level: 3, name: "How do returns work?" }),
    )
    .toBeVisible();

  await screen.rerender(<Deliveries headingLevel={2} />);

  await expect
    .element(
      screen.getByRole("heading", { level: 2, name: "How do returns work?" }),
    )
    .toBeVisible();
});

test("a disabled item cannot be opened by pressing its title", async () => {
  const screen = await render(<Deliveries />);
  const title = screen.getByRole("button", { name: "Gift wrapping" });

  await expect.element(title).toBeDisabled();

  await title.click({ force: true });

  await expect.element(title).toHaveAttribute("aria-expanded", "false");
  await expect
    .element(screen.getByText("Not available."))
    .not.toBeInTheDocument();
});

test("an accordion opens the items its host names at the start and reports which are open after each press", async () => {
  const opened = vi.fn<(value: string[]) => void>();
  const screen = await render(
    <Deliveries defaultValue={["address"]} onValueChange={opened} />,
  );

  await expect.element(screen.getByText(address)).toBeVisible();

  await screen.getByRole("button", { name: "How do returns work?" }).click();
  await screen.getByRole("button", { name: "How do returns work?" }).click();

  expect(opened.mock.calls.map(([value]) => value)).toEqual([["returns"], []]);
});

test("an accordion whose host holds the open items shows the host's choice", async () => {
  const screen = await render(<Deliveries value={["returns"]} />);

  await screen
    .getByRole("button", { name: "When will my order arrive?" })
    .click();

  await expect
    .element(screen.getByText("Send it back within 30 days."))
    .toBeVisible();
  await expect.element(screen.getByText(arrival)).not.toBeInTheDocument();
});

test("with reduced motion a panel opens at once and the arrow turns without travelling", async () => {
  await commands.emulateMotionPreference("reduce");

  const screen = await render(<Deliveries defaultValue={["arrival"]} />);
  const panel = screen.getByRole("region").element();
  const arrow = screen
    .getByRole("button", { name: "When will my order arrive?" })
    .element()
    .querySelector("svg");

  expect(getComputedStyle(panel).transitionProperty).toBe("none");
  expect(arrow && getComputedStyle(arrow).transitionProperty).toBe("none");
});

test("every state of the accordion passes an accessibility scan, open, closed and disabled", async () => {
  await commands.emulateMotionPreference("reduce");

  const { default: axe } = await import("axe-core");
  const screen = await render(
    <main>
      <Deliveries />
    </main>,
  );

  const closed = await axe.run(document.body);

  expect(closed.violations).toEqual([]);

  await screen
    .getByRole("button", { name: "When will my order arrive?" })
    .click();
  await expect.element(screen.getByText(arrival)).toBeVisible();
  await expect
    .poll(
      () =>
        document
          .getAnimations()
          .filter((animation) => animation.playState === "running").length,
    )
    .toBe(0);

  const open = await axe.run(document.body);

  expect(open.violations).toEqual([]);

  await expect(scanRecord(closed, open)).toMatchFileSnapshot(
    "../../../../accessibility/accordion.json",
  );
});
