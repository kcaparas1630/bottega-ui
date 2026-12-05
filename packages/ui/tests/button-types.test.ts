import { expectTypeOf, test } from "vitest";
import type { ButtonProperties } from "../src/primitives/button";

test("a link button and a destructive button never take the forward arrow", () => {
  expectTypeOf<{
    variant: "link";
    forward: true;
    children: string;
  }>().not.toExtend<ButtonProperties>();
  expectTypeOf<{
    variant: "destructive";
    forward: true;
    children: string;
  }>().not.toExtend<ButtonProperties>();
  expectTypeOf<{
    variant: "link";
    children: string;
  }>().toExtend<ButtonProperties>();
});
