import { afterEach, expect, test } from "vitest";
import { commands, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { setTokenOnRoot } from "../../../../tests/harness/host-token";
import "../../../../tests/harness/test-host.css";
import { scanRecord } from "../../../../tests/harness/wcag-criteria";
import { Carousel, CarouselSlide } from "../index";

afterEach(async () => {
  await commands.emulateMotionPreference("no-preference");
});

function Photos() {
  return (
    <div className="w-96">
      <Carousel label="Linen apron photos">
        <CarouselSlide label="Front">
          <div className="h-40 bg-panel-white">Front of the apron</div>
        </CarouselSlide>
        <CarouselSlide label="Pocket">
          <div className="h-40 bg-panel-white">
            Pocket detail <a href="/pocket">Read about the pocket</a>
          </div>
        </CarouselSlide>
        <CarouselSlide label="Back">
          <div className="h-40 bg-panel-white">Back of the apron</div>
        </CarouselSlide>
      </Carousel>
    </div>
  );
}

function positionOf(screen: {
  getByRole: (role: "status") => { element: () => Element };
}) {
  return screen.getByRole("status").element().textContent;
}

test("a carousel is a named carousel of slides, each a group named by its place and label", async () => {
  const screen = await render(<Photos />);

  await expect
    .element(screen.getByRole("region", { name: "Linen apron photos" }))
    .toHaveAttribute("aria-roledescription", "carousel");
  await expect
    .element(screen.getByRole("group", { name: "2 of 3: Pocket" }))
    .toHaveAttribute("aria-roledescription", "slide");
});

test("Next and Previous move one slide at a time and say where the carousel is", async () => {
  const screen = await render(<Photos />);

  expect(positionOf(screen)).toBe("Slide 1 of 3");
  await screen.getByRole("button", { name: "Next slide" }).click();
  await expect.poll(() => positionOf(screen)).toBe("Slide 2 of 3");
  await screen.getByRole("button", { name: "Previous slide" }).click();
  await expect.poll(() => positionOf(screen)).toBe("Slide 1 of 3");
});

test("a host that sets only the words on the ink edge changes a pressed arrow's mark and nothing else", async () => {
  const screen = await render(<Photos />);
  const next = screen.getByRole("button", { name: "Next slide" }).element();
  const markAtRest = getComputedStyle(next).color;
  const edge = getComputedStyle(next).borderTopColor;

  setTokenOnRoot("--color-on-ink-edge", "rgb(0, 0, 255)");

  expect(getComputedStyle(next).color).toBe(markAtRest);

  next.focus();
  await userEvent.keyboard("[Space>]");

  await expect.poll(() => getComputedStyle(next).color).toBe("rgb(0, 0, 255)");
  expect(getComputedStyle(next).backgroundColor).toBe(edge);

  await userEvent.keyboard("[/Space]");
});

test("a carousel stops at its first and last slides instead of looping", async () => {
  const screen = await render(<Photos />);
  const next = screen.getByRole("button", { name: "Next slide" });

  await expect
    .element(screen.getByRole("button", { name: "Previous slide" }))
    .toBeDisabled();
  await next.click();
  await expect.poll(() => positionOf(screen)).toBe("Slide 2 of 3");
  await next.click();
  await expect.poll(() => positionOf(screen)).toBe("Slide 3 of 3");
  await expect.element(next).toBeDisabled();
});

test(
  "Tab reaches a link on a slide that is out of view, brings that slide into view and updates the position",
  { meta: { criteria: ["2.1.1", "2.4.3"] } },
  async () => {
    const screen = await render(<Photos />);

    await userEvent.tab();
    await userEvent.tab();
    await expect
      .element(screen.getByRole("link", { name: "Read about the pocket" }))
      .toHaveFocus();
    await expect.poll(() => positionOf(screen)).toBe("Slide 2 of 3");
  },
);

test("a carousel never moves on its own", async () => {
  const screen = await render(<Photos />);

  await new Promise((resolve) => setTimeout(resolve, 2000));

  expect(positionOf(screen)).toBe("Slide 1 of 3");
});

test("with reduced motion a carousel jumps between slides instead of scrolling smoothly", async () => {
  await commands.emulateMotionPreference("reduce");

  const screen = await render(<Photos />);
  const slides = screen
    .getByRole("group", { name: "1 of 3: Front" })
    .element().parentElement;

  expect(slides ? getComputedStyle(slides).scrollBehavior : "").toBe("auto");
});

test("a carousel speaks the language it is given", async () => {
  const screen = await render(
    <Carousel
      label="Fotos del delantal"
      previousName="Diapositiva anterior"
      nextName="Diapositiva siguiente"
      positionName={(position, total) =>
        `Diapositiva ${String(position)} de ${String(total)}`
      }
      slideName={(position, total, label) =>
        `${String(position)} de ${String(total)}: ${label}`
      }
    >
      <CarouselSlide label="Frente">Frente</CarouselSlide>
      <CarouselSlide label="Bolsillo">Bolsillo</CarouselSlide>
    </Carousel>,
  );

  expect(positionOf(screen)).toBe("Diapositiva 1 de 2");
  await expect
    .element(screen.getByRole("button", { name: "Diapositiva siguiente" }))
    .toBeVisible();
  await expect
    .element(screen.getByRole("group", { name: "2 de 2: Bolsillo" }))
    .toBeInTheDocument();
});

test("every position of the carousel passes an accessibility scan", async () => {
  const { default: axe } = await import("axe-core");
  const screen = await render(
    <main>
      <Photos />
    </main>,
  );

  const scans = [await axe.run(screen.container)];

  for (const place of ["Slide 2 of 3", "Slide 3 of 3"]) {
    await screen.getByRole("button", { name: "Next slide" }).click();
    await expect.poll(() => positionOf(screen)).toBe(place);
    scans.push(await axe.run(screen.container));
  }

  expect(scans.flatMap((scan) => scan.violations)).toEqual([]);

  await expect(scanRecord(...scans)).toMatchFileSnapshot(
    "../../../../accessibility/carousel.json",
  );
});

test("a carousel with one slide shows no controls, and one with none shows nothing", async () => {
  const screen = await render(
    <>
      <Carousel label="Linen apron photos">
        <CarouselSlide label="Front">Front of the apron</CarouselSlide>
      </Carousel>
      <Carousel label="Brass pen photos">{[]}</Carousel>
    </>,
  );

  expect(screen.getByRole("button").query()).toBeNull();
  expect(screen.getByRole("status").query()).toBeNull();
  expect(
    screen.getByRole("region", { name: "Brass pen photos" }).query(),
  ).toBeNull();
});

test("pressing Next twice in quick succession moves two slides", async () => {
  const screen = await render(<Photos />);
  const next = screen.getByRole("button", { name: "Next slide" }).element();

  next.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  next.dispatchEvent(new MouseEvent("click", { bubbles: true }));

  await expect.poll(() => positionOf(screen)).toBe("Slide 3 of 3");
});

test("a carousel whose slides are narrower than it reaches every slide and can go back from the end", async () => {
  const screen = await render(
    <div className="w-96">
      <Carousel label="Linen apron photos" classNames={{ slide: "basis-1/2" }}>
        {["Front", "Pocket", "Back", "Buckle"].map((name) => (
          <CarouselSlide key={name} label={name}>
            <div className="h-20 bg-panel-white">{name}</div>
          </CarouselSlide>
        ))}
      </Carousel>
    </div>,
  );
  const next = screen.getByRole("button", { name: "Next slide" });
  const previous = screen.getByRole("button", { name: "Previous slide" });

  await next.click();
  await expect.poll(() => positionOf(screen)).toBe("Slide 2 of 4");
  await next.click();
  await expect.poll(() => positionOf(screen)).toBe("Slide 3 of 4");
  await next.click();
  await expect.poll(() => positionOf(screen)).toBe("Slide 4 of 4");
  await expect.element(next).toBeDisabled();
  await previous.click();
  await expect.poll(() => positionOf(screen)).toBe("Slide 3 of 4");
});

test("moving to the next slide sends the current stop arriving", async () => {
  const screen = await render(<Photos />);

  await screen.getByRole("button", { name: "Next slide" }).click();
  await expect.poll(() => positionOf(screen)).toBe("Slide 2 of 3");

  const currentStop = screen.container.querySelector("[data-state='current']");

  await expect
    .poll(() => currentStop?.getAnimations().length ?? 0)
    .toBeGreaterThan(0);
});

test("a host that sets only the label on yellow changes the done mark on a carousel's done stop", async () => {
  const screen = await render(<Photos />);

  await screen.getByRole("button", { name: "Next slide" }).click();
  await expect.poll(() => positionOf(screen)).toBe("Slide 2 of 3");
  setTokenOnRoot("--color-on-yellow", "rgb(0, 0, 255)");

  const doneStop = screen.container.querySelector("[data-state='done']");

  expect(doneStop && getComputedStyle(doneStop).color).toBe("rgb(0, 0, 255)");
});
