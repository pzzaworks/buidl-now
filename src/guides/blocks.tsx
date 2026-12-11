import type { CSSProperties, ReactNode } from "react";
import Link from "next/link";
import { defaultLocale } from "@/i18n/locales";
import { externalLinkRel } from "@/lib/seo";

// Building blocks for the long-form tool guides in src/guides/<locale>/<id>.tsx.
// They render on the server and carry the look of the tool page (dark ink on
// the light page, Chakra Petch for prose, IBM Plex Mono for code), so a guide
// only describes content, never styling.

const sansStyle: CSSProperties = {
  fontFamily: 'var(--font-chakra-petch), "Chakra Petch", sans-serif',
};

const monoStyle: CSSProperties = {
  fontFamily: 'var(--font-ibm-plex-mono), "IBM Plex Mono", monospace',
};

/** Path of another page of the site in a locale (English stays unprefixed). */
export function sitePath(locale: string, pathname: string): string {
  return locale === defaultLocale ? pathname : `/${locale}${pathname}`;
}

/**
 * One guide section, in the home page's section grid: the heading in the 360px
 * column on the left, the copy in the column beside it (stacked on mobile).
 */
export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid grid-cols-1 gap-y-6 border-t border-brand-ink/16 pt-10 first:border-t-0 first:pt-0 lg:grid-cols-[360px_minmax(0,1fr)] lg:gap-x-8">
      <h2
        className="max-w-[320px] text-[32px] font-medium leading-[36px] tracking-[-2px] text-brand-ink"
        style={sansStyle}
      >
        {title}
      </h2>
      <div className="min-w-0 space-y-5">{children}</div>
    </section>
  );
}

export function SubSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="space-y-4 pt-2">
      <h3
        className="text-[21px] font-medium leading-[1.2] tracking-[-0.02em] text-brand-ink"
        style={sansStyle}
      >
        {title}
      </h3>
      {children}
    </div>
  );
}

export function P({ children }: { children: ReactNode }) {
  return (
    <p className="max-w-[860px] text-[17px] leading-7 text-brand-ink" style={sansStyle}>
      {children}
    </p>
  );
}

export function List({ ordered = false, children }: { ordered?: boolean; children: ReactNode }) {
  const className = `max-w-[860px] space-y-2 pl-6 text-[17px] leading-7 text-brand-ink ${
    ordered ? "list-decimal" : "list-disc"
  }`;
  return ordered ? (
    <ol className={className} style={sansStyle}>
      {children}
    </ol>
  ) : (
    <ul className={className} style={sansStyle}>
      {children}
    </ul>
  );
}

export function Item({ children }: { children: ReactNode }) {
  return <li className="pl-1">{children}</li>;
}

/** Inline code. */
export function C({ children }: { children: ReactNode }) {
  return (
    <code
      className="break-words bg-brand-ink/[0.06] px-1.5 py-0.5 text-[0.9em] text-brand-ink"
      style={monoStyle}
    >
      {children}
    </code>
  );
}

/** A code block. `label` names the language or what the block shows. */
export function Pre({ children, label }: { children: string; label?: string }) {
  return (
    <figure className="max-w-[860px] border border-brand-ink bg-[#fbfaf6]">
      {label ? (
        <figcaption
          className="border-b border-brand-ink px-4 py-3 text-[12px] font-medium uppercase tracking-[0.22em] text-brand-ink"
          style={monoStyle}
        >
          / {label}
        </figcaption>
      ) : null}
      <pre className="overflow-x-auto bg-white p-4 text-[14px] leading-6 text-brand-ink sm:p-6" style={monoStyle}>
        <code>{children.trim()}</code>
      </pre>
    </figure>
  );
}

/** A plain HTML table, so search engines and answer engines can lift its rows. */
export function Table({
  caption,
  head,
  rows,
}: {
  caption?: string;
  head: ReactNode[];
  rows: ReactNode[][];
}) {
  return (
    <div className="max-w-[860px] overflow-x-auto border border-brand-ink bg-white">
      <table className="w-full border-collapse text-left text-[15px] leading-6 text-brand-ink" style={sansStyle}>
        {caption ? <caption className="sr-only">{caption}</caption> : null}
        <thead>
          <tr className="border-b border-brand-ink bg-[#fbfaf6]">
            {head.map((cell, index) => (
              <th
                key={index}
                scope="col"
                className="px-4 py-3 text-[12px] font-medium uppercase tracking-[0.22em]"
                style={monoStyle}
              >
                {cell}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr key={rowIndex} className="border-b border-brand-ink/12 last:border-b-0 align-top">
              {row.map((cell, cellIndex) => (
                <td key={cellIndex} className="px-4 py-3">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const linkClassName =
  "underline decoration-brand-ink/40 underline-offset-4 transition-colors hover:decoration-brand-ink";

/** Link to another tool page, in the guide's own locale. */
export function ToolLink({
  id,
  locale = defaultLocale,
  children,
}: {
  id: string;
  locale?: string;
  children: ReactNode;
}) {
  return (
    <Link href={sitePath(locale, `/tools/${id}`)} className={linkClassName}>
      {children}
    </Link>
  );
}

/** Link to another page of the site, in the guide's own locale. */
export function PageLink({
  href,
  locale = defaultLocale,
  children,
}: {
  href: string;
  locale?: string;
  children: ReactNode;
}) {
  return (
    <Link href={sitePath(locale, href)} className={linkClassName}>
      {children}
    </Link>
  );
}

/** Link to an outside source (specs, docs), opened in a new tab. */
export function Ext({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel={externalLinkRel} className={linkClassName}>
      {children}
    </a>
  );
}
