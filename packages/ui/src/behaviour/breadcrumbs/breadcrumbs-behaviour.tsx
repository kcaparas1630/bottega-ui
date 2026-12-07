import { useRender } from "@base-ui/react/use-render";
import type { ReactElement, ReactNode } from "react";

export type BreadcrumbsClassNames = {
  root?: string | undefined;
  list?: string | undefined;
};

export type BreadcrumbsBehaviourProperties = {
  name?: string | undefined;
  children?: ReactNode;
  classNames?: BreadcrumbsClassNames | undefined;
};

export type BreadcrumbClassNames = {
  breadcrumb?: string | undefined;
  separator?: string | undefined;
  link?: string | undefined;
  current?: string | undefined;
};

export type BreadcrumbBehaviourProperties = {
  separator?: ReactNode;
  children?: ReactNode;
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

export function BreadcrumbsBehaviour({
  name = "Breadcrumb",
  children,
  classNames = {},
}: BreadcrumbsBehaviourProperties) {
  return (
    <nav className={classNames.root} aria-label={name}>
      <ol className={classNames.list}>{children}</ol>
    </nav>
  );
}

function LinkBehaviour({
  href,
  render,
  className,
  children,
}: {
  href: string | undefined;
  render: ReactElement | undefined;
  className: string | undefined;
  children: ReactNode;
}) {
  return useRender({
    defaultTagName: "a",
    render,
    props: { ...(href === undefined ? {} : { href }), className, children },
  });
}

export function BreadcrumbBehaviour({
  href,
  render,
  current = false,
  separator = "/",
  children,
  classNames = {},
}: BreadcrumbBehaviourProperties) {
  return (
    <li
      className={classNames.breadcrumb}
      data-current={current ? "" : undefined}
    >
      <span className={classNames.separator} aria-hidden="true">
        {separator}
      </span>
      {current ? (
        <span className={classNames.current} aria-current="page">
          {children}
        </span>
      ) : (
        <LinkBehaviour href={href} render={render} className={classNames.link}>
          {children}
        </LinkBehaviour>
      )}
    </li>
  );
}
