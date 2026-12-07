import { expect, test } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import "../../../../tests/harness/test-host.css";
import { Carousel, CarouselSlide } from "../index";

const slideNames = ["Front", "Pocket", "Back", "Buckle"];

function Photos() {
  return (
    <Carousel label="Linen apron photos">
      {slideNames.map((name) => (
        <CarouselSlide key={name} label={name}>
          <div className="grid h-40 place-items-center rounded-panel bg-panel-white text-lg font-bold">
            {name}
          </div>
        </CarouselSlide>
      ))}
    </Carousel>
  );
}

const moves: Record<string, number> = {
  "on its first slide": 0,
  "part way": 1,
  "on its last slide": 3,
};

for (const [name, presses] of Object.entries(moves)) {
  test(`a carousel looks as designed ${name}`, async () => {
    const screen = await render(
      <div
        className="pointer-events-none w-96 bg-stone-ground p-4"
        data-testid="stage"
      >
        <Photos />
      </div>,
    );
    const next = screen.getByRole("button", { name: "Next slide" });
    for (let press = 0; press < presses; press += 1) {
      next.element().dispatchEvent(new MouseEvent("click", { bubbles: true }));
      await expect
        .poll(() => screen.getByRole("status").element().textContent)
        .toBe(`Slide ${String(press + 2)} of 4`);
    }

    await expect
      .element(screen.getByTestId("stage"))
      .toMatchScreenshot(`carousel-${name.replaceAll(" ", "-")}`);
  });
}

test("a carousel looks as designed with its next button focused", async () => {
  const screen = await render(
    <div
      className="pointer-events-none w-96 bg-stone-ground p-4"
      data-testid="stage"
    >
      <Photos />
    </div>,
  );

  await userEvent.tab();
  await userEvent.tab();

  await expect
    .element(screen.getByTestId("stage"))
    .toMatchScreenshot("carousel-next-focused");
});

test("a carousel with a single slide looks as designed, with no line or buttons", async () => {
  const screen = await render(
    <div
      className="pointer-events-none w-96 bg-stone-ground p-4"
      data-testid="stage"
    >
      <Carousel label="Linen apron photos">
        <CarouselSlide label="Front">
          <div className="grid h-40 place-items-center rounded-panel bg-panel-white text-lg font-bold">
            Front
          </div>
        </CarouselSlide>
      </Carousel>
    </div>,
  );

  await expect
    .element(screen.getByTestId("stage"))
    .toMatchScreenshot("carousel-single-slide");
});
