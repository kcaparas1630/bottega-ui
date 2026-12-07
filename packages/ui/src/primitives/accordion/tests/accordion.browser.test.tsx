import { afterEach, expect, test, vi } from "vitest";
import { commands, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import "../../../../tests/harness/test-host.css";
import { scanRecord } from "../../../../tests/harness/wcag-criteria";
import { Accordion, AccordionItem, type AccordionProperties } from "../index";

afterEach(async () => {
  await commands.emulateMotionPreference("no-preference");
  history.replaceState(null, "", location.pathname + location.search);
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
        Send it back within 30 days.{" "}
        <a id="returns-form" href="/returns">
          Returns form
        </a>
      </AccordionItem>
    </Accordion>
  );
}

test("a title's words and its panel's words start 12px in from the accordion's edge, where a List row's do", async () => {
  const screen = await render(<Deliveries defaultValue={["arrival"]} />);
  const edge = screen
    .getByRole("button", { name: "When will my order arrive?" })
    .element()
    .getBoundingClientRect().left;
  const startOf = (words: string) => {
    const range = document.createRange();

    range.selectNodeContents(screen.getByText(words).element());

    return range.getBoundingClientRect().left - edge;
  };

  expect(startOf("When will my order arrive?")).toBe(12);
  expect(startOf(arrival)).toBe(12);
});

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
  await expect.element(screen.getByText(arrival)).not.toBeVisible();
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
    await expect.element(screen.getByText(arrival)).not.toBeVisible();

    await userEvent.tab();
    await expect
      .element(screen.getByRole("button", { name: "Can I change my address?" }))
      .toHaveFocus();
    await userEvent.keyboard(" ");
    await expect.element(screen.getByText(address)).toBeVisible();
    await userEvent.keyboard(" ");
    await expect.element(screen.getByText(address)).not.toBeVisible();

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
    screen.getByRole("region", { name: "When will my order arrive?" }).element()
      .id,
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
  await expect.element(screen.getByText("Not available.")).not.toBeVisible();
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
    .element(screen.getByRole("region", { name: "How do returns work?" }))
    .toBeVisible();
  await expect.element(screen.getByText(arrival)).not.toBeVisible();
});

test("with reduced motion a panel is at its full height as soon as it opens, and the arrow turns without travelling", async () => {
  await commands.emulateMotionPreference("reduce");

  const screen = await render(<Deliveries />);
  const title = screen.getByRole("button", {
    name: "When will my order arrive?",
  });
  const panel = screen
    .getByRole("region", { name: "When will my order arrive?" })
    .element();

  await title.click();
  await expect.element(title).toHaveAttribute("aria-expanded", "true");

  expect(panel.scrollHeight).toBeGreaterThan(0);
  expect(panel.getBoundingClientRect().height).toBe(panel.scrollHeight);
  expect(panel.getAnimations({ subtree: true })).toEqual([]);
  expect(getComputedStyle(panel).transitionProperty).toBe("none");
  expect(
    title
      .element()
      .getAnimations({ subtree: true })
      .filter((animation) => animation.playState === "running"),
  ).toEqual([]);
});

test("with motion on a panel grows to the height of its content and then rests", async () => {
  const screen = await render(<Deliveries />);
  const region = screen.getByRole("region", {
    name: "When will my order arrive?",
  });
  const panel = region.element();

  await screen
    .getByRole("button", { name: "When will my order arrive?" })
    .click();
  await expect.element(region).toBeVisible();
  await expect
    .poll(
      () =>
        document
          .getAnimations()
          .filter((animation) => animation.playState === "running").length,
    )
    .toBe(0);

  await expect.element(region).not.toHaveAttribute("data-opening");
  await expect.element(region).not.toHaveAttribute("data-closing");
  expect(getComputedStyle(panel).transitionProperty).toBe("height");
  expect(panel.scrollHeight).toBeGreaterThan(0);
  await expect
    .poll(() => panel.getBoundingClientRect().height)
    .toBe(panel.scrollHeight);
});

test("an item open from the start is at its full height at once, without growing", async () => {
  const screen = await render(<Deliveries defaultValue={["arrival"]} />);
  const region = screen.getByRole("region", {
    name: "When will my order arrive?",
  });
  const panel = region.element();

  expect(panel.hasAttribute("data-opening")).toBe(false);
  expect(panel.getAnimations({ subtree: true })).toEqual([]);
  expect(panel.scrollHeight).toBeGreaterThan(0);
  expect(panel.getBoundingClientRect().height).toBe(panel.scrollHeight);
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

test("a closed panel stays in the page, out of sight, so its words can be found", async () => {
  const screen = await render(<Deliveries />);

  await expect.element(screen.getByText(arrival)).toBeInTheDocument();
  await expect.element(screen.getByText(arrival)).not.toBeVisible();
});

test(
  "Tab goes from the last title past a link inside its closed panel",
  { meta: { criteria: ["2.1.1", "2.4.3"] } },
  async () => {
    const screen = await render(
      <>
        <Deliveries />
        <button type="button">Contact us</button>
      </>,
    );

    await expect.element(screen.getByText("Returns form")).toBeInTheDocument();

    await userEvent.tab();
    await userEvent.tab();
    await userEvent.tab();
    await expect
      .element(screen.getByRole("button", { name: "How do returns work?" }))
      .toHaveFocus();

    await userEvent.tab();

    await expect
      .element(screen.getByRole("button", { name: "Contact us" }))
      .toHaveFocus();
  },
);

test("following a link to something inside a closed panel, as find-in-page does, opens its item at full height and reports it", async () => {
  const opened = vi.fn<(value: string[]) => void>();
  const screen = await render(<Deliveries onValueChange={opened} />);
  const region = screen.getByRole("region", { name: "How do returns work?" });
  const panel = region.element();

  location.hash = "#returns-form";

  expect(panel.scrollHeight).toBeGreaterThan(0);
  expect(panel.getBoundingClientRect().height).toBe(panel.scrollHeight);

  await expect
    .element(screen.getByRole("button", { name: "How do returns work?" }))
    .toHaveAttribute("aria-expanded", "true");
  await expect
    .element(screen.getByRole("link", { name: "Returns form" }))
    .toBeVisible();
  expect(opened.mock.calls.map(([value]) => value)).toEqual([["returns"]]);
  await expect.element(region).not.toHaveAttribute("data-opening");
  await expect
    .poll(() => panel.getBoundingClientRect().height)
    .toBe(panel.scrollHeight);
});
