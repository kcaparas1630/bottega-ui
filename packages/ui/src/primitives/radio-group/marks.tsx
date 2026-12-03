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
