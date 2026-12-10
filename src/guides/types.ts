import type { ReactNode } from "react";

/** One FAQ entry. Plain text, because the same strings feed the FAQPage JSON-LD. */
export interface GuideFaq {
  question: string;
  answer: string;
}

/**
 * Long-form copy for one tool page in one locale, written for that locale (never
 * a translation fallback). A tool page renders its guide only when the page's
 * locale has one, so a language without a guide shows the tool and its short
 * story rows and nothing else.
 */
export interface ToolGuide {
  /** Visible H1 of the tool page. */
  heading: string;
  /** The guide sections, rendered on the server below the tool. */
  body: ReactNode;
  /** Visible FAQ, mirrored 1:1 into FAQPage structured data. */
  faqs: GuideFaq[];
  /** WebApplication featureList: only features the tool really has. */
  features?: string[];
}
