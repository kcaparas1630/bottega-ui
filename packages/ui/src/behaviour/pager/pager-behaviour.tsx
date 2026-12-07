import { useRender } from "@base-ui/react/use-render";
import type { ComponentProps, ReactElement, ReactNode } from "react";

export type PagerPage = {
  label: string;
  href: string;
  render?: ReactElement | undefined;
};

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
  ...properties
}: ComponentProps<"a"> & { page: PagerPage }) {
  return page.render === undefined ? (
    <a {...properties} href={page.href} />
  ) : (
    <HostLink {...properties} href={page.href} render={page.render} />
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
          <PagerLink page={previous} rel="prev" className={classNames.previous}>
            <span className={classNames.direction}>
              {previousMark}
              {previousName}
            </span>
            <span className={classNames.title}>{previous.label}</span>
          </PagerLink>
        )}
        {next !== undefined && (
          <PagerLink page={next} rel="next" className={classNames.next}>
            <span className={classNames.direction}>
              {nextName}
              {nextMark}
            </span>
            <span className={classNames.title}>{next.label}</span>
          </PagerLink>
        )}
      </div>
    </nav>
  );
}
