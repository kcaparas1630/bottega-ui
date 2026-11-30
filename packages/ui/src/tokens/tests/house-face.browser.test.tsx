import { expect, test } from "vitest";
import { render } from "vitest-browser-react";
import "./installed-host.css";

test("text set in the house face loads Schibsted Grotesk from the package", async () => {
  const screen = await render(<p className="font-house">Delivery</p>);
  const loadedFaces = await document.fonts.load('700 16px "Schibsted Grotesk"');
  const paragraph = screen.getByText("Delivery").element();

  expect(loadedFaces.length).toBeGreaterThan(0);
  expect(getComputedStyle(paragraph).fontFamily).toMatch(
    /^"Schibsted Grotesk"/,
  );
});
