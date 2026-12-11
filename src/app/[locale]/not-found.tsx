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

/** The code, one line and a key back home. */
export default async function NotFound() {
  const t = await getTranslations("notFound");

  return (
    <div className="flex min-h-[70vh] w-full flex-col items-center justify-center px-6 py-24 text-center">
      <h1
        className="text-[96px] font-medium leading-none tracking-[-4px] text-foreground lg:text-[128px]"
        style={sansStyle}
      >
        404
      </h1>

      <p className="mt-6 max-w-[640px] text-[18px] leading-8 text-foreground" style={sansStyle}>
        {t("body")}
      </p>

      <Link
        href="/"
        className="mt-10 inline-flex rounded-none border border-brand-ink bg-brand-ink px-6 py-4 text-[13px] font-medium uppercase tracking-[0.22em] text-brand-yellow transition-colors duration-300 hover:bg-brand-yellow hover:text-brand-ink dark:border-brand-yellow dark:bg-brand-yellow dark:text-brand-ink dark:hover:bg-transparent dark:hover:text-brand-yellow"
        style={monoStyle}
      >
        {t("goHome")}
      </Link>
    </div>
  );
}
