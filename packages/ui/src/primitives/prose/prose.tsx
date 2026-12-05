import { mergeClasses } from "bottega-ui/tokens";
import type { ReactNode } from "react";

export type ProseProperties = {
  children?: ReactNode;
  className?: string | undefined;
};

const reading =
  "max-w-[66ch] font-house text-[17px] leading-[1.6] font-medium text-sign-ink [&>*+*]:mt-[1em]";

const headings =
  "[&_h1]:text-[40px] [&_h1]:leading-[1.05] [&_h1]:font-extrabold [&_h1]:tracking-[-0.025em] [&_h2]:text-[26px] [&_h2]:leading-[1.15] [&_h2]:font-extrabold [&_h2]:tracking-[-0.02em] [&_h3]:text-xl [&_h3]:leading-[1.2] [&_h3]:font-extrabold [&>h2]:mt-[1.8em] [&>h3]:mt-[1.5em] [&>h2+*]:mt-[0.5em] [&>h3+*]:mt-[0.5em]";

const lede =
  "[&>h1+p]:mt-[0.6em] [&>h1+p]:text-xl [&>h1+p]:leading-normal [&>h1+p]:text-timetable-grey";

const links =
  "[&_a]:rounded-[2px] [&_a]:font-bold [&_a]:text-sign-ink [&_a]:underline [&_a]:decoration-2 [&_a]:underline-offset-4 [&_a]:transition-[text-decoration-thickness] [&_a]:duration-(--motion-quick) [&_a]:ease-(--ease-settle) [&_a:hover]:decoration-4 [&_a:focus-visible]:focus-ring motion-reduce:[&_a]:transition-none";

const lists =
  "[&_ol]:list-decimal [&_ol]:ps-[1.6em] [&_ol>li]:marker:font-extrabold [&_ul]:list-none [&_ul]:ps-[1.6em] [&_ul>li]:relative [&_ul>li]:before:absolute [&_ul>li]:before:-start-[1.25em] [&_ul>li]:before:top-[0.72em] [&_ul>li]:before:h-[3px] [&_ul>li]:before:w-[0.6em] [&_ul>li]:before:bg-sign-ink [&_ul>li]:before:content-[''] [&_li+li]:mt-[0.35em]";

const inlineCode =
  "[&_:not(pre)>code]:rounded-control [&_:not(pre)>code]:border [&_:not(pre)>code]:border-disabled-fill [&_:not(pre)>code]:bg-stone-ground [&_:not(pre)>code]:px-[0.35em] [&_:not(pre)>code]:py-[0.15em] [&_:not(pre)>code]:font-mono [&_:not(pre)>code]:text-[0.88em] [&_:not(pre)>code]:font-semibold";

const quotes =
  "[&_blockquote]:border-s-[5px] [&_blockquote]:border-sign-ink [&_blockquote]:ps-5 [&_blockquote]:text-xl [&_blockquote]:leading-normal [&>blockquote]:mt-[1.6em] [&_blockquote>*+*]:mt-[0.5em] [&_blockquote_footer]:text-[15px] [&_blockquote_footer]:font-bold [&_blockquote_footer]:text-timetable-grey";

const breaks =
  "[&_hr]:my-[2em] [&_hr]:border-0 [&_hr]:border-t-2 [&_hr]:border-sign-ink [&_strong]:font-extrabold";

export function Prose({ children, className }: ProseProperties) {
  return (
    <div
      className={mergeClasses(
        reading,
        headings,
        lede,
        links,
        lists,
        inlineCode,
        quotes,
        breaks,
        className,
      )}
    >
      {children}
    </div>
  );
}
