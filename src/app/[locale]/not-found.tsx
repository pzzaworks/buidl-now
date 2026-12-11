import type { Metadata } from "next";
import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { BuidlWordmark } from "@/components/buidl-wordmark";
import { copyrightYear, PzzaworksLogo, studioUrl } from "@/components/copyright";
import { LanguageSwitcher } from "@/components/language-switcher";
import { web3NetworkUse } from "@/lib/network-tools";
import { tools } from "@/lib/tools-list";
import { repositoryUrl } from "@/lib/entities";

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
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("notFound");
  return {
    title: t("metaTitle"),
    robots: null,
    alternates: null,
  };
}

/**
 * The home page's bar and yellow ground, then the code, one line and a key back
 * home, over the home page's footer.
 */
export default async function NotFound() {
  const t = await getTranslations("notFound");
  const tNav = await getTranslations("nav");
  const tHome = await getTranslations("home");
  const tToolMeta = await getTranslations("toolMeta");
  const locale = await getLocale();

  // The same privacy line as the home footer, built from the same audited list.
  const listFormat = new Intl.ListFormat(locale, { style: "long", type: "conjunction" });
  const formatNetworkTools = (server: boolean) =>
    listFormat.format(
      web3NetworkUse
        .filter((entry) => (entry.where === "server") === server)
        .map((entry) =>
          tToolMeta.has(`${entry.id}.name`)
            ? tToolMeta(`${entry.id}.name`)
            : (tools.find((tool) => tool.id === entry.id)?.name ?? entry.id),
        ),
    );
  const navLinkClass = "text-[12px] font-medium uppercase tracking-[0.22em] text-brand-ink sm:text-[13px]";

  return (
    <div className="w-full bg-brand-yellow text-brand-ink">
      <header className="mx-auto flex min-h-[84px] w-full max-w-[1920px] items-center justify-between gap-6 px-6 lg:px-16">
        <Link href="/" className="inline-flex items-center justify-center" aria-label={tNav("homeAriaLabel")}>
          <Image
            src="/buidlnow-inv.svg?v=20260517"
            alt={tNav("logoAlt")}
            width={27}
            height={48}
            className="h-12 w-auto"
            priority
          />
        </Link>
        <div className="flex items-center gap-5 sm:gap-8">
          <Link href="/#tools" className={navLinkClass} style={monoStyle}>
            {tNav("tools")}
          </Link>
          <a href={repositoryUrl} target="_blank" rel="noreferrer" lang="en" className={navLinkClass} style={monoStyle}>
            {tNav("github")}
          </a>
          <LanguageSwitcher />
        </div>
      </header>

      <section className="flex min-h-[calc(100svh-84px)] flex-col items-center justify-center px-6 pb-24 text-center">
        <h1 className="text-[96px] font-medium leading-none tracking-[-4px] lg:text-[160px]" style={sansStyle}>
          404
        </h1>
        <p className="mt-6 max-w-[640px] text-[18px] leading-8" style={sansStyle}>
          {t("body")}
        </p>
        <Link
          href="/"
          className="mt-10 inline-flex rounded-none border border-brand-ink bg-brand-ink px-8 py-5 text-[13px] font-medium uppercase tracking-[0.22em] text-brand-yellow transition-colors duration-300 hover:bg-brand-yellow hover:text-brand-ink"
          style={monoStyle}
        >
          {t("goHome")}
        </Link>
      </section>

      <footer className="border-t border-brand-ink bg-[#f5f5f5]">
        <div className="mx-auto w-full max-w-[1920px] px-6 py-20 lg:px-16">
          <div className="flex items-end gap-4 sm:gap-8">
            <Image
              src="/buidlnow-inv.svg?v=20260517"
              alt={tNav("logoAlt")}
              width={99}
              height={176}
              className="h-[64px] w-auto shrink-0 sm:h-[148px] lg:h-[176px]"
            />
            <BuidlWordmark className="min-w-0 flex-1 max-w-[1280px] text-brand-ink" enableScrollWave={false} />
          </div>

          <div className="mt-10 grid grid-cols-1 gap-y-12 border-t border-brand-ink pt-10 lg:grid-cols-[minmax(0,760px)_240px] lg:justify-between lg:gap-x-10 lg:pt-14">
            <div className="flex flex-col">
              <a href={studioUrl} target="_blank" rel="noreferrer" aria-label="pzza.works" className="flex w-fit text-brand-ink">
                <PzzaworksLogo className="h-14" />
              </a>
              <p className="mt-4 max-w-[560px] text-[15px] leading-6 text-brand-ink/68" style={sansStyle}>
                {tHome("footerTagline")}
              </p>
              <p className="mt-2 text-[13px] text-brand-ink/55" style={monoStyle}>
                &copy; {copyrightYear}{" "}
                <a href={studioUrl} target="_blank" rel="noreferrer" className="transition-colors hover:text-brand-ink">
                  pzza.works
                </a>
              </p>
            </div>

            <div className="flex flex-col items-start gap-5 lg:items-end">
              <Link href="/#tools" className={navLinkClass} style={monoStyle}>
                {tNav("openTools")}
              </Link>
              <a href={repositoryUrl} target="_blank" rel="noreferrer" lang="en" className={navLinkClass} style={monoStyle}>
                {tNav("github")}
              </a>
            </div>
          </div>

          <p className="mt-10 border-t border-brand-ink pt-6 text-[13px] leading-5 text-brand-ink/68" style={sansStyle}>
            {tHome("footerPrivacy", { serverTools: formatNetworkTools(true), networkTools: formatNetworkTools(false) })}
          </p>
        </div>
      </footer>
    </div>
  );
}
