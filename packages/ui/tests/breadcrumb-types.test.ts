import { expectTypeOf, test } from "vitest";
import type { ReactElement } from "react";
import type { BreadcrumbProperties } from "../src/primitives/breadcrumbs";

test("a breadcrumb is either the current page or a link with somewhere to go", () => {
  expectTypeOf<{ children: string }>().not.toExtend<BreadcrumbProperties>();
  expectTypeOf<{
    current: true;
    href: string;
    children: string;
  }>().not.toExtend<BreadcrumbProperties>();
  expectTypeOf<{
    current: true;
    render: ReactElement;
    children: string;
  }>().not.toExtend<BreadcrumbProperties>();
  expectTypeOf<{
    current: true;
    children: string;
  }>().toExtend<BreadcrumbProperties>();
  expectTypeOf<{
    href: string;
    children: string;
  }>().toExtend<BreadcrumbProperties>();
  expectTypeOf<{
    render: ReactElement;
    children: string;
  }>().toExtend<BreadcrumbProperties>();
});
