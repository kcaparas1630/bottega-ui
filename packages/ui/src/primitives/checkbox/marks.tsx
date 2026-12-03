export function DoneMark() {
  return (
    <svg className="size-4" viewBox="8 8 30 30" fill="none" aria-hidden="true">
      <path
        d="M14 23l6 6 11-12"
        stroke="currentColor"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function MixedMark() {
  return (
    <svg className="size-4" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M3.5 8h9"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function ErrorMark() {
  return (
    <svg
      className="mt-[3px] size-3.5 shrink-0"
      viewBox="0 0 14 14"
      aria-hidden="true"
    >
      <path d="M7 1 13.5 12.5h-13z" fill="currentColor" />
      <path
        d="M7 5.2v3.4M7 10v.4"
        stroke="var(--color-panel-white)"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}
