import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

const monoStyle = {
  fontFamily: 'var(--font-ibm-plex-mono), "IBM Plex Mono", monospace',
} as const;

const sansStyle = {
  fontFamily: 'var(--font-chakra-petch), "Chakra Petch", sans-serif',
} as const;

// Next already marks a not-found response with <meta name="robots" content="noindex">,
// so this page drops the robots value inherited from the layout instead of adding
// a second, conflicting one. It also drops the layout's canonical and hreflang
// links, which point at the home page and do not describe an error page.
export const metadata: Metadata = {
  title: "Page Not Found",
  robots: null,
  alternates: null,
};

export default async function NotFound() {
  const t = await getTranslations("notFound");

  return (
    <div className="flex min-h-[70vh] w-full flex-col items-center justify-center px-6 py-24 text-center">
      <div className="w-full max-w-[640px]">
        <div
          className="text-[12px] font-medium uppercase tracking-[0.22em] text-foreground/72"
          style={monoStyle}
        >
          / {t("label")}
        </div>

        <h1
          className="mt-6 text-[40px] font-medium leading-[44px] tracking-[-2px] text-foreground"
          style={sansStyle}
        >
          {t("heading")}
        </h1>

        <p
          className="mt-6 text-[18px] leading-8 text-foreground"
          style={sansStyle}
        >
          {t("body")}
        </p>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/"
            className="inline-flex rounded-none border border-brand-ink bg-brand-ink px-8 py-5 text-[13px] font-medium uppercase tracking-[0.22em] text-brand-yellow transition-colors duration-300 hover:bg-brand-yellow hover:text-brand-ink"
            style={monoStyle}
          >
            {t("goHome")}
          </Link>

          <Link
            href="/#tools"
            className="inline-flex rounded-none border border-brand-ink px-8 py-5 text-[13px] font-medium uppercase tracking-[0.22em] text-brand-ink transition-colors hover:bg-brand-ink hover:text-brand-yellow dark:border-brand-yellow dark:text-brand-yellow dark:hover:bg-brand-yellow dark:hover:text-brand-ink"
            style={monoStyle}
          >
            {t("browseTools")}
          </Link>
        </div>
      </div>
    </div>
  );
}
