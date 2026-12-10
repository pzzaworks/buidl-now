import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { FaqStructuredData } from "@/components/structured-data";
import { BlockLabel, FaqBlock } from "@/components/tool-guide";
import { Ext, P, Section, Table, ToolLink } from "@/guides/blocks";
import { categoryHub } from "@/lib/hubs";
import { localeUrl } from "@/lib/site";
import { tools } from "@/lib/tools-list";
import { creatorName, creatorUrl, organizationNode, organizationRef, publisherName, repositoryUrl } from "@/lib/entities";
import { web3HubFaqs, web3HubGroups, web3HubTasks, web3NetworkUse, type RunsWhere } from "@/lib/web3-hub";

// The Web3 category hub. It exists in English only (src/lib/hubs.ts): other
// locales return 404 rather than an English page under their prefix.

const hubPath = "/web3";
const web3Tools = tools.filter((tool) => tool.category === "web3");
const toolById = new Map(tools.map((tool) => [tool.id, tool]));

const sansStyle: CSSProperties = {
  fontFamily: 'var(--font-chakra-petch), "Chakra Petch", sans-serif',
};

const monoStyle: CSSProperties = {
  fontFamily: 'var(--font-ibm-plex-mono), "IBM Plex Mono", monospace',
};

const title = "Free Web3 Developer Tools for Ethereum";
const description = `${web3Tools.length} free Ethereum and Solidity tools: ABI encoder, CREATE2, EIP-712 hash, revert decoder, storage slots, proxy checker and more. No signup needed.`;

const runsWhereLabels: Record<RunsWhere, string> = {
  browser: "In your browser",
  rpc: "Your browser calls an RPC URL",
  url: "Your browser fetches a URL you give",
  server: "Buidl Now! server route",
};

type Props = { params: Promise<{ locale: string }> };

function hasHub(locale: string): boolean {
  return categoryHub(locale, "web3")?.path === hubPath;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!hasHub(locale)) {
    return {};
  }
  const url = localeUrl(locale, hubPath);
  return {
    title,
    description,
    authors: [{ name: creatorName, url: creatorUrl }],
    creator: creatorName,
    publisher: publisherName,
    openGraph: {
      title: `${title} | Buidl Now!`,
      description,
      url,
      siteName: "Buidl Now!",
      locale: "en_US",
      type: "website",
      images: [{ url: "https://buidlnow.com/og-image.png", width: 1200, height: 630, alt: "Buidl Now! Web3 developer tools" }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | Buidl Now!`,
      description,
      images: ["https://buidlnow.com/og-image.png"],
    },
    // English only, so the only alternates are English and x-default.
    alternates: {
      canonical: url,
      languages: { en: url, "x-default": url },
    },
  };
}

function HubStructuredData({ locale }: { locale: string }) {
  const url = localeUrl(locale, hubPath);
  const collection = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${url}#collection`,
        name: "Web3 Developer Tools",
        description,
        url,
        inLanguage: locale,
        publisher: organizationRef,
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: web3HubGroups.reduce((sum, group) => sum + group.tools.length, 0),
          itemListElement: web3HubGroups
            .flatMap((group) => group.tools)
            .map((entry, index) => {
              const tool = toolById.get(entry.id);
              return {
                "@type": "ListItem",
                position: index + 1,
                name: tool?.name ?? entry.anchor,
                url: localeUrl(locale, tool?.path ?? `/tools/${entry.id}`),
              };
            }),
        },
      },
      organizationNode,
    ],
  };
  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: localeUrl(locale) },
      { "@type": "ListItem", position: 2, name: "Web3 developer tools", item: url },
    ],
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(collection) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} />
      <FaqStructuredData items={web3HubFaqs} />
    </>
  );
}

export default async function Web3HubPage({ params }: Props) {
  const { locale } = await params;
  if (!hasHub(locale)) {
    notFound();
  }
  setRequestLocale(locale);

  return (
    <div className="min-h-screen w-full bg-[#f5f5f5] text-brand-ink">
      <HubStructuredData locale={locale} />

      <header className="border-b border-brand-ink bg-brand-yellow">
        <div className="mx-auto flex min-h-[84px] w-full max-w-[1920px] items-center justify-between gap-6 px-6 lg:px-16">
          <Link href="/" className="inline-flex items-center justify-center" aria-label="Buidl Now! home">
            <Image src="/buidlnow-inv.svg?v=20260517" alt="Buidl Now!" width={27} height={48} className="h-12 w-auto" priority />
          </Link>
          <nav className="flex items-center gap-5 sm:gap-8" aria-label="Main">
            <Link
              href="/#tools"
              className="text-[12px] font-medium uppercase tracking-[0.22em] text-brand-ink sm:text-[13px]"
              style={monoStyle}
            >
              All {tools.length} tools
            </Link>
            <a
              href={repositoryUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[12px] font-medium uppercase tracking-[0.22em] text-brand-ink sm:text-[13px]"
              style={monoStyle}
            >
              GitHub
            </a>
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1920px] px-6 pb-24 pt-12 lg:px-16 lg:pt-16">
        <nav aria-label="Breadcrumb" className="text-[12px] font-medium uppercase tracking-[0.22em]" style={monoStyle}>
          <Link href="/" className="underline decoration-brand-ink/40 underline-offset-4 hover:decoration-brand-ink">
            Home
          </Link>{" "}
          / Web3 developer tools
        </nav>

        <h1
          className="mt-8 text-[44px] font-medium leading-[48px] tracking-[-2.5px] lg:text-[64px] lg:leading-[68px]"
          style={sansStyle}
        >
          Web3 Developer Tools
        </h1>
        <p className="mt-6 max-w-[860px] text-[19px] leading-8" style={sansStyle}>
          {web3Tools.length} free tools for Ethereum and Solidity work: encode calldata, hash
          typed data, predict CREATE2 addresses, decode reverts, find storage slots and inspect
          proxies. There is no signup and no wallet to connect. Most tools compute in your
          browser; the few that read the chain call an RPC URL you choose, and the ENS resolver
          uses a Buidl Now! server route unless you give it your own RPC. The table further down
          says exactly which tool does what.
        </p>

        <div className="mt-16">
          <BlockLabel title="Tools" />
          <div className="space-y-10 pt-10">
            {web3HubGroups.map((group) => (
              <Section key={group.title} title={group.title}>
                <ul className="grid max-w-[1200px] grid-cols-1 gap-x-10 gap-y-5 md:grid-cols-2">
                  {group.tools.map((entry) => (
                    <li key={entry.id} className="text-[17px] leading-7" style={sansStyle}>
                      <ToolLink id={entry.id}>{entry.anchor}</ToolLink>
                      <span className="block text-brand-ink/80">{entry.summary}</span>
                    </li>
                  ))}
                </ul>
                {group.note ? <P>{group.note}</P> : null}
              </Section>
            ))}
          </div>
        </div>

        <div className="mt-20">
          <BlockLabel title="Common tasks" />
          <div className="space-y-10 pt-10">
            <Section title="Common tasks">
              <div className="grid max-w-[1200px] grid-cols-1 gap-8 md:grid-cols-2">
                {web3HubTasks.map((task) => (
                  <div key={task.title} className="border border-brand-ink bg-white p-6">
                    <h3 className="text-[21px] font-medium leading-[1.2] tracking-[-0.02em]" style={sansStyle}>
                      {task.title}
                    </h3>
                    <ol className="mt-4 list-decimal space-y-3 pl-5 text-[16px] leading-7" style={sansStyle}>
                      {task.steps.map((step) => (
                        <li key={step.id}>
                          {step.text}{" "}
                          <ToolLink id={step.id}>Open {toolById.get(step.id)?.name ?? step.id}</ToolLink>
                        </li>
                      ))}
                    </ol>
                  </div>
                ))}
              </div>
            </Section>

            <Section title="What runs where">
              <P>
                Every Web3 tool not listed below computes in your browser and sends nothing you type.
                These six make network requests:
              </P>
              <Table
                caption="Network use of the Web3 tools"
                head={["Tool", "Runs", "Details"]}
                rows={web3NetworkUse.map((entry) => [
                  <ToolLink key={entry.id} id={entry.id}>
                    {toolById.get(entry.id)?.name ?? entry.id}
                  </ToolLink>,
                  runsWhereLabels[entry.where],
                  entry.detail,
                ])}
              />
              <P>
                The method ID finder does not query anything itself: it opens the search on 4byte.directory
                in a new tab. Like every page of the site, this one also loads an analytics script. The
                source code is public: <Ext href={repositoryUrl}>Buidl Now! on GitHub</Ext>.
              </P>
            </Section>
          </div>
        </div>

        <div className="mt-20">
          <FaqBlock title="FAQ" faqs={web3HubFaqs} />
        </div>
      </main>
    </div>
  );
}
