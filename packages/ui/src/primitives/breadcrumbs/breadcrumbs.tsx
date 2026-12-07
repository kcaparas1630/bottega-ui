import {
  BreadcrumbBehaviour,
  type BreadcrumbClassNames,
  BreadcrumbsBehaviour,
  type BreadcrumbsClassNames,
} from "bottega-ui/behaviour";
import { mergeClasses } from "bottega-ui/tokens";
import type { ReactElement, ReactNode } from "react";

export type BreadcrumbsProperties = {
  name?: string | undefined;
  children?: ReactNode;
  className?: string | undefined;
  classNames?: BreadcrumbsClassNames | undefined;
};

export type BreadcrumbProperties = {
  children?: ReactNode;
  className?: string | undefined;
  classNames?: BreadcrumbClassNames | undefined;
} & (
  | { current: true; href?: undefined; render?: undefined }
  | {
      current?: false | undefined;
      href: string;
      render?: ReactElement | undefined;
    }
  | {
      current?: false | undefined;
      href?: string | undefined;
      render: ReactElement;
    }
);

const root =
  "@container/breadcrumbs w-full min-w-0 font-house text-base leading-snug font-medium text-sign-ink";

const list = "flex flex-wrap items-center gap-x-3 gap-y-2";

const breadcrumb =
  "group/breadcrumb flex max-w-full min-w-0 items-center gap-3 @max-[40rem]/breadcrumbs:not-has-[+[data-current]]:hidden @max-[40rem]/breadcrumbs:not-data-current:last:flex @max-[40rem]/breadcrumbs:data-current:first:flex";

const separator =
  "text-ahead-grey select-none group-first/breadcrumb:hidden @max-[40rem]/breadcrumbs:hidden";

const link =
  "-mx-0.5 inline-flex min-h-6 min-w-0 items-center gap-1.5 rounded-control px-0.5 py-0.5 font-bold break-words text-sign-ink underline decoration-2 underline-offset-4 transition-[text-decoration-thickness] duration-(--motion-quick) ease-(--ease-settle) hover:decoration-4 focus-visible:focus-ring active:decoration-4 motion-reduce:transition-none @max-[40rem]/breadcrumbs:min-h-11 @max-[40rem]/breadcrumbs:items-start @max-[40rem]/breadcrumbs:py-2.75";

const currentPage = "min-w-0 py-0.5 font-extrabold break-words";

const backArrow =
  "hidden h-lh w-4 shrink-0 rtl:-scale-x-100 @max-[40rem]/breadcrumbs:block";

function BackArrow() {
  return (
    <svg
      className={backArrow}
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M10 3.5 5.5 8 10 12.5"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Breadcrumbs({
  name,
  children,
  className,
  classNames = {},
}: BreadcrumbsProperties) {
  return (
    <BreadcrumbsBehaviour
      name={name}
      classNames={{
        root: mergeClasses(root, className, classNames.root),
        list: mergeClasses(list, classNames.list),
      }}
    >
      {children}
    </BreadcrumbsBehaviour>
  );
}

export function Breadcrumb({
  children,
  className,
  classNames = {},
  ...destination
}: BreadcrumbProperties) {
  return (
    <BreadcrumbBehaviour
      {...destination}
      classNames={{
        breadcrumb: mergeClasses(breadcrumb, className, classNames.breadcrumb),
        separator: mergeClasses(separator, classNames.separator),
        link: mergeClasses(link, classNames.link),
        current: mergeClasses(currentPage, classNames.current),
      }}
    >
      {destination.current !== true && <BackArrow />}
      {children}
    </BreadcrumbBehaviour>
  );
}
