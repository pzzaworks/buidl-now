import { Tool } from "@/types/tools";
import { buildToolSeoDescription, getToolCategoryLabel } from "@/lib/seo";
import { type FaqItem } from "@/lib/homepage-faq";
import { localeUrl } from "@/lib/site";
import { defaultLocale } from "@/i18n/locales";
import {
  organizationNode,
  organizationRef,
  personNode,
  personRef,
  repositoryUrl,
} from "@/lib/entities";

// Publisher and author are referenced by @id (see src/lib/entities.ts); every
// graph that references them also carries their compact nodes so the
// references resolve on the page itself.

interface ToolStructuredDataProps {
  tool: Tool;
  /** Active locale - URLs are emitted under this locale's prefix. */
  locale?: string;
  /** Localized tool name (falls back to the English source). */
  name?: string;
  /** Localized meta description (falls back to the English generator). */
  description?: string;
  /** Localized category label for the breadcrumb. */
  categoryLabel?: string;
  /** Localized "Home" breadcrumb label. */
  homeLabel?: string;
  /** Locale-agnostic path of the category hub page (e.g. "/web3"); defaults to the filtered home page. */
  categoryPath?: string;
  /** WebApplication featureList: only features the tool really has. */
  features?: string[];
}

export function ToolStructuredData({
  tool,
  locale = defaultLocale,
  name,
  description,
  categoryLabel,
  homeLabel = "Home",
  categoryPath,
  features,
}: ToolStructuredDataProps) {
  const toolName = name ?? tool.name;
  const toolDescription = description ?? buildToolSeoDescription(tool);
  const category = categoryLabel ?? getToolCategoryLabel(tool.category);
  const toolUrl = localeUrl(locale, tool.path);

  const breadcrumbData = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: homeLabel,
        item: localeUrl(locale),
      },
      {
        "@type": "ListItem",
        position: 2,
        name: category,
        item: localeUrl(locale, categoryPath ?? `/?category=${tool.category}`),
      },
      {
        "@type": "ListItem",
        position: 3,
        name: toolName,
        item: toolUrl,
      },
    ],
  };

  const webApplication = {
    "@type": "WebApplication",
    name: toolName,
    description: toolDescription,
    url: toolUrl,
    inLanguage: locale,
    applicationCategory: "DeveloperApplication",
    operatingSystem: "Any",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    author: personRef,
    creator: personRef,
    publisher: organizationRef,
    audience: {
      "@type": "Audience",
      audienceType: "Developers",
    },
    keywords: [toolName, category, "developer tool", "online utility", "free tool"]
      .filter(Boolean)
      .join(", "),
    ...(features && features.length > 0 ? { featureList: features } : {}),
  };

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [webApplication, organizationNode, personNode],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbData) }}
      />
    </>
  );
}

interface SiteStructuredDataProps {
  /** Active locale. */
  locale?: string;
  /** Localized site description. */
  description?: string;
}

export function WebsiteStructuredData({
  locale = defaultLocale,
  description = "Developer tools for builders who ship fast",
}: SiteStructuredDataProps = {}) {
  const website = {
    "@type": "WebSite",
    "@id": `${localeUrl(locale)}/#website`,
    name: "Buidl Now!",
    // The brand is spelled "Buidl"; people also type it without the "!" or as one word.
    alternateName: ["Buidl Now", "BuidlNow", "buidlnow.com"],
    description,
    url: localeUrl(locale),
    inLanguage: locale,
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${localeUrl(locale)}/?search={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
    author: personRef,
    creator: personRef,
    publisher: organizationRef,
    sameAs: [repositoryUrl],
  };

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [website, organizationNode, personNode],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
    />
  );
}

interface FaqStructuredDataProps {
  items: FaqItem[];
}

export function FaqStructuredData({ items }: FaqStructuredDataProps) {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
    />
  );
}
