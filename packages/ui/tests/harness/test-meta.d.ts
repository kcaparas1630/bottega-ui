import "vitest";

declare module "vitest" {
  interface TaskMeta {
    criteria?: readonly string[];
  }
}
