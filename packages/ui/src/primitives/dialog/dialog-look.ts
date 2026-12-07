export const backdrop =
  "fixed inset-0 bg-sign-ink/(--opacity-dim) transition-opacity duration-(--motion-travel) ease-(--ease-travel) data-starting-style:opacity-0 data-ending-style:opacity-0 data-ending-style:duration-(--motion-return) data-ending-style:ease-(--ease-settle) motion-reduce:transition-none";

export const viewport = "fixed inset-0 grid place-items-center p-4";

export const popup =
  "max-h-full w-full max-w-md overflow-y-auto rounded-panel border-2 border-sign-ink bg-panel-white p-6 font-house text-sign-ink outline-none transition-[opacity,translate] duration-(--motion-travel) ease-(--ease-travel) data-starting-style:translate-y-(--motion-rise) data-starting-style:opacity-0 data-ending-style:translate-y-(--motion-rise) data-ending-style:opacity-0 data-ending-style:duration-(--motion-return) data-ending-style:ease-(--ease-settle) motion-reduce:transition-none";

export const title = "text-panel-title leading-tight font-bold";

export const description =
  "mt-2.5 text-base leading-normal text-timetable-grey";

export const actions =
  "mt-6 flex flex-col-reverse gap-3 *:w-full sm:flex-row sm:flex-wrap sm:justify-end sm:*:w-auto";
