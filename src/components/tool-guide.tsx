import type { CSSProperties } from "react";
import type { GuideFaq, ToolGuide } from "@/guides/types";

// Server-rendered long-form block of a tool page: the guide of the page's locale
// (sections, then the FAQ). The tool page passes it to the client page as a
// prop, so it is part of the HTML without shipping any of it as client
// JavaScript. It uses the home page's section anatomy (label rule, 360px
// heading column, content column) so it reads as one more section of the page.

const sansStyle: CSSProperties = {
  fontFamily: 'var(--font-chakra-petch), "Chakra Petch", sans-serif',
};

const monoStyle: CSSProperties = {
  fontFamily: 'var(--font-ibm-plex-mono), "IBM Plex Mono", monospace',
};

/** The home page's section label: "/ TITLE" over an ink rule, with a square on the right. */
function BlockLabel({ title }: { title: string }) {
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

/**
 * The FAQ of a guide, laid out like the home page FAQ. Questions are <details>,
 * so every answer stays in the HTML: the FAQPage structured data must match
 * visible content.
 */
function FaqBlock({ label, heading, faqs }: { label: string; heading: string; faqs: GuideFaq[] }) {
  return (
    <>
      <BlockLabel title={label} />
      <div className="grid grid-cols-1 gap-y-10 pt-10 lg:grid-cols-[360px_minmax(0,1fr)] lg:gap-x-8 lg:pt-12">
        <h2
          className="max-w-[320px] text-[32px] font-medium leading-[36px] tracking-[-2px] text-brand-ink"
          style={sansStyle}
        >
          {heading}
        </h2>
        <div>
          {faqs.map((faq) => (
            <details
              key={faq.question}
              className="group border-b border-brand-ink/16 last:border-b-0"
            >
              <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-6 [&::-webkit-details-marker]:hidden">
                <h3
                  className="text-[20px] font-medium leading-[1.2] tracking-[-0.02em] text-brand-ink lg:text-[24px]"
                  style={sansStyle}
                >
                  {faq.question}
                </h3>
                <span
                  aria-hidden="true"
                  className="mt-1 shrink-0 text-[18px] font-medium text-brand-ink transition-transform duration-200 group-open:rotate-45"
                  style={monoStyle}
                >
                  +
                </span>
              </summary>
              <p
                className="max-w-[760px] pb-6 text-[17px] leading-7 text-brand-ink"
                style={sansStyle}
              >
                {faq.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </>
  );
}

export interface ToolGuideLabels {
  /** Section label of the guide ("Guide"). */
  guide: string;
  /** Section label of the FAQ ("FAQ"), as on the home page. */
  faq: string;
  /** Heading of the FAQ, as on the home page. */
  faqHeading: string;
}

interface ToolGuideBlockProps {
  guide: ToolGuide;
  labels: ToolGuideLabels;
}

export function ToolGuideBlock({ guide, labels }: ToolGuideBlockProps) {
  return (
    <section id="guide" className="bg-[#f5f5f5] text-brand-ink">
      <div className="mx-auto w-full max-w-[1920px] px-6 pb-24 lg:px-16">
        <BlockLabel title={labels.guide} />
        <div className="space-y-10 pt-10 lg:pt-12">{guide.body}</div>

        {guide.faqs.length > 0 ? (
          <div className="pt-24">
            <FaqBlock label={labels.faq} heading={labels.faqHeading} faqs={guide.faqs} />
          </div>
        ) : null}
      </div>
    </section>
  );
}
