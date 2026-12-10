import type { CSSProperties } from "react";
import type { GuideFaq, ToolGuide } from "@/guides/types";
import type { GuideLabels } from "@/guides";
import type { RelatedLink } from "@/guides/related-links";
import { PageLink } from "@/guides/blocks";

// Server-rendered long-form block of a tool page: the guide of the page's locale
// (sections, then the FAQ) and/or "see also" links. The tool page passes it to
// the client page as a prop, so it is part of the HTML without shipping any of
// it as client JavaScript.

const sansStyle: CSSProperties = {
  fontFamily: 'var(--font-chakra-petch), "Chakra Petch", sans-serif',
};

const monoStyle: CSSProperties = {
  fontFamily: 'var(--font-ibm-plex-mono), "IBM Plex Mono", monospace',
};

export function BlockLabel({ title }: { title: string }) {
  return (
    <div className="flex items-center justify-between border-t border-brand-ink pt-4">
      <div
        className="text-[12px] font-medium uppercase tracking-[0.22em] text-brand-ink"
        style={monoStyle}
      >
        / {title}
      </div>
      <span
        aria-hidden="true"
        className="text-[12px] font-medium uppercase tracking-[0.22em] text-brand-ink"
        style={monoStyle}
      >
        ■
      </span>
    </div>
  );
}

/** The FAQ of a page: questions as <details>, so every answer stays in the HTML. */
export function FaqBlock({ title, faqs }: { title: string; faqs: GuideFaq[] }) {
  return (
    <>
      <BlockLabel title={title} />
      <div className="grid grid-cols-1 gap-y-8 pt-10 lg:grid-cols-[360px_minmax(0,1fr)] lg:gap-x-8 lg:pt-12">
        <h2
          className="text-[32px] font-medium leading-[36px] tracking-[-2px]"
          style={sansStyle}
        >
          {title}
        </h2>
        <div>
          {faqs.map((faq) => (
            // <details> keeps every answer in the HTML (the FAQPage
            // structured data must match visible content) while still
            // collapsing it on screen.
            <details
              key={faq.question}
              className="group border-b border-brand-ink/16 last:border-b-0"
            >
              <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-6 [&::-webkit-details-marker]:hidden">
                <h3
                  className="text-[20px] font-medium leading-[1.2] tracking-[-0.02em] lg:text-[24px]"
                  style={sansStyle}
                >
                  {faq.question}
                </h3>
                <span
                  aria-hidden="true"
                  className="mt-1 shrink-0 text-[18px] font-medium transition-transform duration-200 group-open:rotate-45"
                  style={monoStyle}
                >
                  +
                </span>
              </summary>
              <p className="max-w-[760px] pb-6 text-[17px] leading-7" style={sansStyle}>
                {faq.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </>
  );
}

interface ToolGuideBlockProps {
  guide?: ToolGuide;
  labels: GuideLabels;
  locale: string;
  relatedLinks: RelatedLink[];
}

export function ToolGuideBlock({ guide, labels, locale, relatedLinks }: ToolGuideBlockProps) {
  if (!guide && relatedLinks.length === 0) {
    return null;
  }

  return (
    <section id="guide" className="border-t border-brand-ink bg-[#f5f5f5] text-brand-ink">
      <div className="mx-auto w-full max-w-[1920px] px-6 py-20 lg:px-16 lg:py-24">
        {guide ? (
          <>
            <BlockLabel title={labels.section} />
            <div className="space-y-10 pt-10 lg:pt-12">{guide.body}</div>

            {guide.faqs.length > 0 ? (
              <div className="pt-20">
                <FaqBlock title={labels.faq} faqs={guide.faqs} />
              </div>
            ) : null}
          </>
        ) : null}

        {relatedLinks.length > 0 ? (
          <div className={guide ? "pt-20" : undefined}>
            <BlockLabel title={labels.seeAlso} />
            <ul className="flex flex-wrap gap-x-8 gap-y-3 pt-8 text-[17px] leading-7" style={sansStyle}>
              {relatedLinks.map((link) => (
                <li key={link.href}>
                  <PageLink href={link.href} locale={locale}>
                    {link.anchor}
                  </PageLink>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </section>
  );
}
