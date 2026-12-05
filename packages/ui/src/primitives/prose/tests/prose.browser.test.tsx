import { afterEach, expect, test } from "vitest";
import { commands, page, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import "../../../tokens/tests/test-host.css";
import { scanRecord } from "../../../tokens/tests/wcag-criteria";
import { Prose } from "../index";
import { CaringForLinen } from "./article";

afterEach(async () => {
  await commands.emulateMotionPreference("no-preference");
  await page.viewport(414, 896);
  document.documentElement.dir = "";
});

test("prose keeps its lines to a readable width on a wide screen", async () => {
  await page.viewport(1400, 900);

  const screen = await render(
    <Prose>
      <CaringForLinen />
      <p>
        <span data-testid="measure">{"0".repeat(66)}</span>
      </p>
    </Prose>,
  );
  const paragraph = screen
    .getByText(/Wash at 40°C/)
    .element()
    .getBoundingClientRect();
  const sixtySixCharacters = screen
    .getByTestId("measure")
    .element()
    .getBoundingClientRect();

  expect(paragraph.width).toBeLessThanOrEqual(sixtySixCharacters.width + 1);
  expect(paragraph.width).toBeGreaterThan(sixtySixCharacters.width * 0.9);
});

test(
  "a link in prose shows the focus ring when reached from the keyboard and keeps its underline",
  { meta: { criteria: ["2.1.1", "2.4.7"] } },
  async () => {
    const screen = await render(
      <Prose>
        <CaringForLinen />
      </Prose>,
    );

    await userEvent.tab();

    const link = screen.getByRole("link", { name: "our care guide" });

    await expect.element(link).toHaveFocus();
    expect(getComputedStyle(link.element()).boxShadow).not.toBe("none");
    expect(getComputedStyle(link.element()).textDecorationLine).toBe(
      "underline",
    );
  },
);

test("in a right-to-left page the block quote's rule and the list marks sit on the right", async () => {
  document.documentElement.dir = "rtl";

  const screen = await render(
    <Prose>
      <CaringForLinen />
    </Prose>,
  );
  const quote = screen.getByRole("blockquote").element();
  const item = screen.getByText(/Turn the apron/).element();
  const mark = getComputedStyle(item, "::before");

  expect(getComputedStyle(quote).borderRightWidth).toBe("5px");
  expect(getComputedStyle(quote).borderLeftWidth).toBe("0px");
  expect(mark.right).not.toBe("auto");
});

test("with reduced motion a link's underline changes without easing", async () => {
  await commands.emulateMotionPreference("reduce");

  const screen = await render(
    <Prose>
      <CaringForLinen />
    </Prose>,
  );

  expect(
    getComputedStyle(
      screen.getByRole("link", { name: "our care guide" }).element(),
    ).transitionProperty,
  ).toBe("none");
});

test("an article in prose passes an accessibility scan", async () => {
  const { default: axe } = await import("axe-core");
  const screen = await render(
    <main>
      <Prose>
        <CaringForLinen />
      </Prose>
    </main>,
  );

  const results = await axe.run(screen.container);

  expect(results.violations).toEqual([]);

  await expect(scanRecord(results)).toMatchFileSnapshot(
    "../../../../accessibility/prose.json",
  );
});
