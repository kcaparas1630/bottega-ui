import { useRender } from "@base-ui/react/use-render";
import type { ComponentProps, ReactElement, ReactNode } from "react";

export type PagerPage = { title: string } & (
  | { href: string; render?: undefined }
  | { render: ReactElement; href?: undefined }
);

export type PagerClassNames = {
  root?: string | undefined;
  links?: string | undefined;
  previous?: string | undefined;
  next?: string | undefined;
  direction?: string | undefined;
  title?: string | undefined;
};

export type PagerBehaviourProperties = {
  name?: string | undefined;
  previous?: PagerPage | undefined;
  next?: PagerPage | undefined;
  previousName?: string | undefined;
  nextName?: string | undefined;
  previousMark?: ReactNode;
  nextMark?: ReactNode;
  classNames?: PagerClassNames | undefined;
};

function HostLink({
  render,
  ...properties
}: ComponentProps<"a"> & { render: ReactElement }) {
  return useRender({ render, props: properties });
}

function PagerLink({
  page,
  rel,
  direction,
  className,
  classNames,
}: {
  page: PagerPage;
  rel: "prev" | "next";
  direction: ReactNode;
  className: string | undefined;
  classNames: PagerClassNames;
}) {
  const words = (
    <>
      <span className={classNames.direction}>{direction}</span>{" "}
      <span className={classNames.title}>{page.title}</span>
    </>
  );

  return page.render === undefined ? (
    <a href={page.href} rel={rel} className={className}>
      {words}
    </a>
  ) : (
    <HostLink render={page.render} rel={rel} className={className}>
      {words}
    </HostLink>
  );
}

export function PagerBehaviour({
  name = "Previous and next pages",
  previous,
  next,
  previousName = "Previous",
  nextName = "Next",
  previousMark,
  nextMark,
  classNames = {},
}: PagerBehaviourProperties) {
  if (previous === undefined && next === undefined) {
    return null;
  }

  return (
    <nav aria-label={name} className={classNames.root}>
      <div className={classNames.links}>
        {previous !== undefined && (
          <PagerLink
            page={previous}
            rel="prev"
            className={classNames.previous}
            classNames={classNames}
            direction={
              <>
                {previousMark}
                {previousName}
              </>
            }
          />
        )}
        {next !== undefined && (
          <PagerLink
            page={next}
            rel="next"
            className={classNames.next}
            classNames={classNames}
            direction={
              <>
                {nextName}
                {nextMark}
              </>
            }
          />
        )}
      </div>
    </nav>
  );
}
