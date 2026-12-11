"use client";

import type { CSSProperties, ReactNode } from "react";
import {
  Children,
  isValidElement,
  startTransition,
  Suspense,
  use,
  useEffect,
  useEffectEvent,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import clsx from "clsx";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
  useTransform,
} from "framer-motion";
import Image from "next/image";
import dynamic from "next/dynamic";
import { NextIntlClientProvider, useLocale, useMessages, useTranslations } from "next-intl";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { BuidlWordmark } from "@/components/buidl-wordmark";
import { useHydrationSafeReducedMotion } from "@/lib/reduced-motion";
import { LanguageSwitcher } from "@/components/language-switcher";
import {
  FaqStructuredData,
  WebsiteStructuredData,
} from "@/components/structured-data";
import { type FaqItem } from "@/lib/homepage-faq";
import { FaqAccordion } from "@/components/faq-accordion";
import { tools } from "@/lib/tools-list";
import { externalLinkRel } from "@/lib/seo";
import { web3NetworkUse } from "@/lib/web3-hub";
import {
  hasToolLoader,
  isToolConfigLoaded,
  loadedToolConfig,
  loadToolConfig,
} from "@/lib/tool-loaders";
import {
  isToolMessages,
  pickToolMessages,
  withToolMessages,
  type ToolMessages,
} from "@/i18n/client-messages";
import { demoVideoDuration, demoVideoId, homeToolId } from "@/lib/site";
import { DemoVideo } from "@/components/demo-video";
import { creatorName, creatorUrl } from "@/lib/entities";
import { copyrightYear, PzzaworksLogo, studioUrl } from "@/components/copyright";
import { type Tool } from "@/types/tools";
import { type ToolConfig } from "@/types/tool";

// The code view pulls in a syntax highlighter; it loads on its own, after the
// page, and still renders on the server.
const Code = dynamic(() => import("@/components/ui/code").then((module) => module.Code));

interface SiteAction {
  external?: boolean;
  href: string;
  label: string;
  /** Language of the label when it is not the page's, e.g. a brand name that `uppercase` must not localize. */
  lang?: string;
}

/**
 * Brand names render in English casing: `text-transform: uppercase` follows the page language, so under
 * Turkish "GitHub" would become "GİTHUB".
 */
const BRAND_LANG = "en";

interface ToolStoryRow {
  body: string;
  title: string;
}

interface HomepageToolOverride {
  shortLabel: string;
  storyRows: ToolStoryRow[];
}

interface ToolCategoryOption {
  label: string;
  value: string;
}

interface HomePageClientProps {
  includeSiteStructuredData?: boolean;
  initialSelectedToolId?: string;
  /** Strings of `initialSelectedToolId`, sent by the tool page (the layout only ships the home tool's). */
  initialToolMessages?: ToolMessages;
  routeMode?: "home" | "tool";
  /** Hand-written H1 of `initialSelectedToolId` in this locale (from its guide). */
  toolHeading?: string;
  /** Path of the category hub of `initialSelectedToolId` in this locale, for the breadcrumb. */
  categoryHref?: string;
  /** Server-rendered guide of `initialSelectedToolId`, shown below the tool on its own page. */
  toolGuide?: ReactNode;
}

const monoStyle: CSSProperties = {
  fontFamily: 'var(--font-ibm-plex-mono), "IBM Plex Mono", monospace',
};

const sansStyle: CSSProperties = {
  fontFamily: 'var(--font-chakra-petch), "Chakra Petch", sans-serif',
};

const defaultToolId = homeToolId;

const githubUrl = "https://github.com/pzzaworks/buidl-now";

const fadeUpVariants = {
  hidden: { opacity: 0, y: 32 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.74,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  },
};

/**
 * The hero heading is the page's LCP element, so its entrance only slides it: an opacity fade
 * would keep it invisible until hydration finishes, and the browser does not count an invisible
 * element as painted, which pushed mobile LCP past 4 seconds.
 */
const heroHeadingVariants = {
  hidden: { y: 32 },
  visible: {
    y: 0,
    transition: fadeUpVariants.visible.transition,
  },
};

const toolSwapTransition = {
  duration: 0.34,
  ease: [0.22, 1, 0.36, 1] as const,
};

/** Height of the sticky header bar (its `min-h-[84px]`); above this scroll offset it always shows. */
const headerHeight = 84;

/** Scroll distance in one direction before the header hides or shows, so trackpad jitter cannot flicker it. */
const headerScrollTolerance = 8;

/**
 * How long the header stays hidden after the last scroll event of a scroll the page started itself
 * (jumping to the tools), so a jump upwards does not reveal the header over the content it lands on.
 */
const programmaticScrollSettleMs = 180;

const headerSlideTransition = {
  duration: 0.32,
  ease: [0.22, 1, 0.36, 1] as const,
};

interface HeaderScrollState {
  /** Scroll offset the header last reacted at; movement is measured from here. */
  anchorY: number;
  /** True while the page runs a scroll of its own, which must not reveal the header. */
  programmatic: boolean;
  settleTimeout: number;
}

/** Ends the programmatic-scroll guard once no scroll event has arrived for `delayMs`. */
function releaseHeaderAfter(state: HeaderScrollState, delayMs: number) {
  window.clearTimeout(state.settleTimeout);
  state.settleTimeout = window.setTimeout(() => {
    state.programmatic = false;
    state.anchorY = window.scrollY;
  }, delayMs);
}

/**
 * Starts the guard for a scroll the page is about to run. The first wait is longer because a
 * smooth scroll emits its first event a frame or two after it is requested.
 */
function holdHeaderForProgrammaticScroll(state: HeaderScrollState) {
  state.programmatic = true;
  releaseHeaderAfter(state, programmaticScrollSettleMs * 2);
}

const staggerParentVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.12,
      delayChildren: 0.12,
    },
  },
};

const headerRevealVariants = {
  hidden: { opacity: 0, y: -18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.72,
      ease: [0.16, 1, 0.3, 1] as const,
      delay: 0.04,
    },
  },
};

const heroWordmarkVariants = {
  hidden: { opacity: 0, y: 28 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.88,
      ease: [0.16, 1, 0.3, 1] as const,
      delay: 0.14,
    },
  },
};

const heroCopyVariants = {
  hidden: {},
  visible: {
    transition: {
      delayChildren: 0.28,
      staggerChildren: 0.12,
    },
  },
};

// Category filter values in display order ("all" first, then categories sorted
// stably). Labels are resolved from translations inside the component.
const toolCategoryValues: string[] = [
  "all",
  ...Array.from(new Set(tools.map((tool) => tool.category))).sort(
    (left, right) => left.localeCompare(right),
  ),
];

const homepageToolOverrides: Record<string, HomepageToolOverride> = {
  "function-selector": {
    shortLabel: "Function Selector",
    storyRows: [
      {
        title: "Selector In Seconds",
        body: "Paste a Solidity function signature and get the 4-byte selector immediately, without bouncing to another lookup tool.",
      },
      {
        title: "Built For Contract Work",
        body: "Useful for calldata inspection, ABI debugging, interface work, and everyday smart-contract development tasks.",
      },
      {
        title: "Copy-Ready Output",
        body: "The result is ready to paste into scripts, tests, deployment flows, and contract tooling the moment you generate it.",
      },
    ],
  },
  "keccak-hash": {
    shortLabel: "Keccak-256",
    storyRows: [
      {
        title: "Hash Text Or Hex",
        body: "Switch between plain text and hexadecimal input without leaving the same workspace or reformatting data elsewhere.",
      },
      {
        title: "Ethereum-Native Flow",
        body: "Perfect for selectors, message hashing, storage checks, and the small cryptographic tasks that come up during Web3 work.",
      },
      {
        title: "Fast Verification",
        body: "Use it as a quick correctness pass when you need to confirm a hash before moving back into code or contract tests.",
      },
    ],
  },
  "abi-encoder": {
    shortLabel: "ABI Encoder",
    storyRows: [
      {
        title: "Encode And Decode",
        body: "Work both directions in one place so calldata creation and calldata inspection feel like the same task, not two separate workflows.",
      },
      {
        title: "Useful During Debugging",
        body: "Great for validating types, checking payload structure, and understanding what a transaction is actually carrying.",
      },
      {
        title: "Ready For Scripts",
        body: "The output is shaped for copy-paste into scripts, test suites, deployment helpers, and contract interaction flows.",
      },
    ],
  },
  "eth-unit-converter": {
    shortLabel: "Unit Convert",
    storyRows: [
      {
        title: "Wei To Ether Fast",
        body: "Convert between common Ethereum denominations without stopping to do mental math or open a second calculator.",
      },
      {
        title: "Safer Value Checks",
        body: "Useful when verifying balances, fee amounts, token values, and human-readable outputs during everyday Web3 work.",
      },
      {
        title: "Less Context Switching",
        body: "Keep the unit conversion step in the same builder workspace so small value checks do not break your implementation flow.",
      },
    ],
  },
};

function getToolMetaById(toolId: string): Tool | undefined {
  return tools.find((tool) => tool.id === toolId);
}

// The landing URL never changes while the page is open.
function subscribeToNothing(): () => void {
  return () => {};
}

interface LandingIntent {
  search?: string;
  category?: string;
  toolId?: string;
  scrollToTools: boolean;
}

/**
 * What the landing URL asks the Tool Finder to show, in priority order:
 * - ?search=<query>: the WebSite SearchAction target, so the structured-data search box maps to
 *   a real on-site search;
 * - ?category=<id>: the BreadcrumbList category item, so the breadcrumb on tool pages links to a
 *   real filtered view;
 * - ?tool=<id>: a tool, scrolled to only with #tools.
 */
function parseLandingIntent(url: string): LandingIntent {
  const hashIndex = url.indexOf("#");
  const query = hashIndex === -1 ? url : url.slice(0, hashIndex);
  const hash = hashIndex === -1 ? "" : url.slice(hashIndex);
  const params = new URLSearchParams(query);

  const search = params.get("search");
  if (search && search.trim()) {
    return { search, scrollToTools: true };
  }
  const category = params.get("category");
  if (category && toolCategoryValues.includes(category)) {
    return { category, scrollToTools: true };
  }
  const toolId = params.get("tool");
  if (toolId && getToolMetaById(toolId)) {
    return { toolId, scrollToTools: hash === "#tools" };
  }
  return { scrollToTools: false };
}


function normalizeText(value: string): string {
  return value.replace(/\s+/g, " ").trim();
}

function extractTextContent(content: ReactNode): string {
  const text = Children.toArray(content)
    .map((node) => {
      if (typeof node === "string" || typeof node === "number") {
        return String(node);
      }

      if (isValidElement<{ children?: ReactNode }>(node)) {
        return extractTextContent(node.props.children);
      }

      return "";
    })
    .filter(Boolean)
    .join(" ");

  return normalizeText(text);
}

function truncateText(value: string, maxLength: number): string {
  if (value.length <= maxLength) {
    return value;
  }

  return `${value.slice(0, maxLength - 1).trimEnd()}…`;
}

function summarizeContent(content: ReactNode | string, title: string): string {
  const summarySource =
    typeof content === "string"
      ? normalizeText(content)
      : extractTextContent(content);

  if (summarySource) {
    return truncateText(summarySource, 220);
  }

  return `Practical guidance for ${title.toLowerCase()} in this tool.`;
}

function formatList(items: string[]): string {
  if (items.length === 0) {
    return "";
  }

  if (items.length === 1) {
    return items[0];
  }

  if (items.length === 2) {
    return `${items[0]} and ${items[1]}`;
  }

  return `${items.slice(0, -1).join(", ")}, and ${items[items.length - 1]}`;
}

function buildExamplesSummary(
  examples: { content: ReactNode | string; title: string }[],
): string | null {
  const exampleTitles = examples
    .map((example) => normalizeText(example.title))
    .filter(Boolean)
    .slice(0, 3);

  if (exampleTitles.length > 0) {
    return `Covers ${formatList(exampleTitles)} so you can compare common inputs and outputs quickly.`;
  }

  const examplePreview = examples
    .map((example) => summarizeContent(example.content, example.title))
    .filter(Boolean)
    .slice(0, 2);

  if (examplePreview.length > 0) {
    return truncateText(examplePreview.join(" "), 220);
  }

  return null;
}

function buildToolStoryRows({
  overrideRows,
  sections,
  examples,
}: {
  examples: { content: ReactNode | string; title: string }[];
  overrideRows?: ToolStoryRow[];
  sections: { content: ReactNode | string; title: string }[];
}): ToolStoryRow[] {
  if (overrideRows && overrideRows.length > 0) {
    return overrideRows.slice(0, 3);
  }

  const rows = sections.slice(0, 3).map((section) => ({
    body: summarizeContent(section.content, section.title),
    title: section.title,
  }));

  const examplesSummary = buildExamplesSummary(examples);

  if (rows.length < 3 && examplesSummary) {
    rows.push({
      title: examples.length === 1 ? "Sample Case" : "Sample Cases",
      body: examplesSummary,
    });
  }

  return rows.slice(0, 3);
}

function SectionLabel({ title }: { title: string }) {
  return (
    <div className="flex items-center justify-between border-t border-brand-ink pt-4">
      <div
        className="text-[12px] font-medium uppercase tracking-[0.22em] text-brand-ink"
        style={monoStyle}
      >
        {title}
      </div>
      <span
        className="text-[12px] font-medium uppercase tracking-[0.22em] text-brand-ink"
        style={monoStyle}
      >
        ■
      </span>
    </div>
  );
}

function ActionLink({
  action,
  className,
  onInternalClick,
}: {
  action: SiteAction;
  className: string;
  onInternalClick?: () => void;
}) {
  if (action.external) {
    return (
      <a
        href={action.href}
        target="_blank"
        rel={externalLinkRel}
        className={className}
        lang={action.lang}
      >
        {action.label}
      </a>
    );
  }

  return (
    <a
      href={action.href}
      className={className}
      lang={action.lang}
      onClick={(event) => {
        event.preventDefault();
        onInternalClick?.();
      }}
    >
      {action.label}
    </a>
  );
}

interface RevealSectionProps {
  children: ReactNode;
  className: string;
  pageReady: boolean;
  shouldReduceMotion: boolean;
  threshold?: number;
  variants?: typeof staggerParentVariants | typeof fadeUpVariants;
}

function RevealSection({
  children,
  className,
  pageReady,
  shouldReduceMotion,
  threshold = 0.2,
  variants,
}: RevealSectionProps) {
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // With reduced motion the section renders visible already (shouldReduceMotion || isVisible).
    if (shouldReduceMotion) {
      return;
    }

    if (!pageReady) {
      return;
    }

    const node = sectionRef.current;
    if (!node) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (!entry?.isIntersecting) {
          return;
        }

        setIsVisible(true);
        observer.disconnect();
      },
      {
        threshold,
        rootMargin: "0px 0px -10% 0px",
      },
    );

    observer.observe(node);

    return () => {
      observer.disconnect();
    };
  }, [pageReady, shouldReduceMotion, threshold]);

  return (
    <motion.div
      ref={sectionRef}
      className={className}
      initial={shouldReduceMotion ? false : "hidden"}
      animate={shouldReduceMotion || isVisible ? "visible" : "hidden"}
      variants={shouldReduceMotion ? undefined : variants}
    >
      {children}
    </motion.div>
  );
}

// Strings of tools fetched for in-place switching, per locale and tool. Cached
// promises so hovering, focusing and clicking a tool share one request.
const toolMessageRequests = new Map<string, Promise<ToolMessages>>();

function fetchToolMessages(locale: string, toolId: string): Promise<ToolMessages> {
  const key = `${locale}/${toolId}`;
  let request = toolMessageRequests.get(key);
  if (!request) {
    request = fetch(
      `/api/tool-messages/${encodeURIComponent(locale)}/${encodeURIComponent(toolId)}`,
    )
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Tool strings for ${key} failed to load (${response.status})`);
        }
        return response.json();
      })
      .then((body: unknown) => {
        if (!isToolMessages(body)) {
          throw new Error(`Tool strings for ${key} have an unexpected shape`);
        }
        return body;
      })
      .catch((error: unknown) => {
        // Allow a retry on the next attempt instead of caching the failure.
        toolMessageRequests.delete(key);
        throw error;
      });
    toolMessageRequests.set(key, request);
  }
  return request;
}

/** Starts loading a tool's module and, when it shows code, the code view. */
function loadToolModule(toolId: string): Promise<ToolConfig | undefined> {
  return loadToolConfig(toolId).then(async (config) => {
    if (config?.codeSnippet) {
      await import("@/components/ui/code");
    }
    return config;
  });
}

/**
 * Renders `children` with the config (component, code snippet, sections) of one
 * tool. Each tool is its own chunk (src/lib/tool-loaders.ts): until it has loaded
 * this suspends. Picking a tool loads it before switching, so a switch renders
 * without suspending; see `withToolConfig` in HomePageClient for the boundaries.
 */
function WithToolConfig({
  toolId,
  children,
}: {
  toolId: string;
  children: (config: ToolConfig | undefined) => ReactNode;
}) {
  const config = isToolConfigLoaded(toolId)
    ? loadedToolConfig(toolId)
    : use(loadToolConfig(toolId));
  return <>{children(config)}</>;
}

// In the browser, start loading the tool the page opens with (the tool of a
// /tools/<id> page, otherwise the home tool) as soon as this module runs, in
// parallel with hydration rather than when hydration reaches the tool.
if (typeof window !== "undefined") {
  const toolPath = /\/tools\/([^/]+)\/?$/.exec(window.location.pathname);
  const pageToolId = toolPath ? decodeURIComponent(toolPath[1]) : homeToolId;
  if (hasToolLoader(pageToolId)) {
    loadToolConfig(pageToolId).catch(() => {});
  }
}

export function HomePageClient({
  includeSiteStructuredData = true,
  initialSelectedToolId,
  initialToolMessages,
  routeMode = "home",
  toolHeading,
  categoryHref,
  toolGuide,
}: HomePageClientProps) {
  const t = useTranslations("home");
  const tNav = useTranslations("nav");
  const tCat = useTranslations("categories");
  const tKind = useTranslations("categoryKinds");
  const tFaq = useTranslations("faq");
  // FAQ items are read raw (one answer shows the literal path /tools/<id>, which
  // message formatting would parse as a tag), so the tool count placeholder is
  // filled in here, from the real tool registry.
  const faqItems = (tFaq.raw("items") as FaqItem[]).map((item) => ({
    ...item,
    answer: item.answer.replaceAll("{count}", String(tools.length)),
  }));
  const tToolMeta = useTranslations("toolMeta");
  const locale = useLocale();
  const messages = useMessages();

  // Localized tool name/description, falling back to the English source in
  // tools-list when a locale has not translated that entry yet.
  const toolName = (id: string, fallback: string) =>
    id && tToolMeta.has(`${id}.name`) ? tToolMeta(`${id}.name`) : fallback;
  const toolDescription = (id: string, fallback: string) =>
    id && tToolMeta.has(`${id}.description`)
      ? tToolMeta(`${id}.description`)
      : fallback;

  // Footer privacy line: the tools that send anything over the network, taken
  // from the audited list behind the /web3 hub so the footer cannot drift from it.
  const listFormat = new Intl.ListFormat(locale, { style: "long", type: "conjunction" });
  const formatNetworkTools = (server: boolean) =>
    listFormat.format(
      web3NetworkUse
        .filter((entry) => (entry.where === "server") === server)
        .map((entry) =>
          toolName(entry.id, tools.find((tool) => tool.id === entry.id)?.name ?? entry.id),
        ),
    );
  const footerPrivacy = t("footerPrivacy", {
    serverTools: formatNetworkTools(true),
    networkTools: formatNetworkTools(false),
  });

  const headerActions: SiteAction[] = [
    { href: "#tools", label: tNav("tools") },
    { external: true, href: githubUrl, label: tNav("github"), lang: BRAND_LANG },
  ];
  const footerActions: SiteAction[] = [
    { href: "#tools", label: tNav("openTools") },
    { external: true, href: githubUrl, label: tNav("github"), lang: BRAND_LANG },
  ];
  const toolCategoryOptions: ToolCategoryOption[] = toolCategoryValues.map(
    (value) => ({ value, label: tCat(value) }),
  );

  const shouldReduceMotion = useHydrationSafeReducedMotion();
  const isToolRoute = routeMode === "tool";
  const HeroHeading = isToolRoute ? motion.p : motion.h1;
  const categoryDropdownRef = useRef<HTMLDivElement>(null);
  const toolsSectionRef = useRef<HTMLElement>(null);
  const toolPanelRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const router = useRouter();
  const [isPageReady, setIsPageReady] = useState(false);
  const [selectedToolId, setSelectedToolId] = useState(
    initialSelectedToolId ?? defaultToolId
  );
  const [selectedToolCategory, setSelectedToolCategory] = useState("all");
  const [isCategoryDropdownOpen, setIsCategoryDropdownOpen] = useState(false);
  const [toolSearchQuery, setToolSearchQuery] = useState("");

  // Strings of tools opened in place, fetched before the switch (see selectTool).
  const [loadedToolMessages, setLoadedToolMessages] = useState<
    Record<string, ToolMessages>
  >({});
  // The tool most recently asked for, so a slow load cannot override a later pick.
  const requestedToolIdRef = useRef<string | null>(null);

  // A tool's strings come from the tool page (its own tool), the layout (the
  // home tool) or a fetch made when the visitor opened it in place.
  function toolMessagesFor(toolId: string): ToolMessages | undefined {
    if (toolId === initialSelectedToolId && initialToolMessages) {
      return initialToolMessages;
    }
    return loadedToolMessages[toolId] ?? pickToolMessages(messages, toolId);
  }

  const activeToolMeta = getToolMetaById(selectedToolId) ?? tools[0];
  const activeToolId = activeToolMeta.id;
  const pageToolId = initialSelectedToolId ?? defaultToolId;

  // The tool the page opens with renders without a Suspense boundary. The server
  // has every tool loaded, so it is written into the HTML in place; React moves
  // large Suspense boundaries to the end of the document and reveals them later,
  // which would leave the tool area empty at first paint and shift the layout.
  // In the browser, hydration waits for its chunk and keeps the server markup in
  // the meantime. Other tools are loaded before a switch; their boundary only
  // covers a load that has not finished.
  function withToolConfig(
    toolId: string,
    children: (config: ToolConfig | undefined) => ReactNode,
  ) {
    const content = <WithToolConfig toolId={toolId}>{children}</WithToolConfig>;
    return toolId === pageToolId ? (
      content
    ) : (
      <Suspense fallback={null}>{content}</Suspense>
    );
  }
  const activeToolMessages = toolMessagesFor(activeToolId);
  // The provider around the live tool adds its UI strings to the page's own.
  const activeToolIntlMessages = useMemo(
    () =>
      activeToolMessages
        ? withToolMessages(messages, activeToolId, activeToolMessages)
        : messages,
    [messages, activeToolId, activeToolMessages],
  );
  const activeToolName = toolName(activeToolId, activeToolMeta.name);
  const activeToolDescription = toolDescription(
    activeToolId,
    activeToolMeta.description,
  );
  const activeToolCategoryKind = activeToolMeta
    ? tKind(activeToolMeta.category)
    : "";
  // The page's own tool may carry a hand-written H1, guide and hub link from the
  // server; they describe that tool only, so they drop once the visitor opens
  // another tool in place (until the route update brings that tool's own).
  const isPageToolActive = isToolRoute && activeToolId === pageToolId;
  const activeToolHeading =
    isPageToolActive && toolHeading
      ? toolHeading
      : activeToolName && activeToolCategoryKind
        ? t("toolHeadingWithKind", {
            name: activeToolName,
            kind: activeToolCategoryKind,
          })
        : activeToolName;
  const activeCategoryHref =
    isPageToolActive && categoryHref
      ? categoryHref
      : `/?category=${activeToolMeta?.category ?? "all"}`;
  const activeHomepageOverride =
    homepageToolOverrides[selectedToolId] ??
    homepageToolOverrides[activeToolId];
  // Prefer the localized story rows from the catalog; fall back to deriving
  // them from the tool config when a locale has no story entry.
  const localizedStory = activeToolMessages?.story ?? [];
  const storyRowsFromConfig = (config: ToolConfig | undefined) =>
    buildToolStoryRows({
      examples: config?.examples ?? [],
      overrideRows: activeHomepageOverride?.storyRows,
      sections: config?.sections ?? [],
    });
  const activeCategoryOption =
    toolCategoryOptions.find((option) => option.value === selectedToolCategory) ??
    toolCategoryOptions[0];

  // Breadcrumb + related linking metadata for the dedicated tool route. These
  // mirror the BreadcrumbList JSON-LD emitted by ToolStructuredData and surface
  // an in-category "Related Tools" set for internal linking and AI context.
  const activeToolCategoryLabel = activeToolMeta
    ? tCat(activeToolMeta.category)
    : "";
  const relatedTools = activeToolMeta
    ? tools
        .filter(
          (tool) =>
            tool.category === activeToolMeta.category &&
            tool.id !== activeToolMeta.id,
        )
        .slice(0, 4)
    : [];

  const normalizedToolSearch = toolSearchQuery.trim().toLowerCase();
  const filteredTools = tools.filter((tool) => {
    const matchesCategory =
      selectedToolCategory === "all" || tool.category === selectedToolCategory;

    if (!matchesCategory) {
      return false;
    }

    if (!normalizedToolSearch) {
      return true;
    }

    // Search across both the English source and the localized name/description
    // so a query works in the active language as well as in English.
    const haystack =
      `${tool.name} ${tool.description} ${toolName(tool.id, tool.name)} ${toolDescription(tool.id, tool.description)}`.toLowerCase();
    return haystack.includes(normalizedToolSearch);
  });

  const { scrollY } = useScroll();
  const heroWordmarkOpacity = useTransform(scrollY, [0, 220, 520], [1, 0.95, 0.36]);
  const heroCopyY = useTransform(scrollY, [0, 420], [0, -88]);
  const heroCopyX = useTransform(scrollY, [0, 420], [0, 24]);
  const heroCopyOpacity = useTransform(scrollY, [0, 160, 420], [1, 0.9, 0.18]);
  const heroHeadingY = useTransform(scrollY, [0, 420], [0, -34]);
  const heroHeadingX = useTransform(scrollY, [0, 420], [0, 14]);
  const heroBodyY = useTransform(scrollY, [0, 420], [0, -22]);
  const heroBodyX = useTransform(scrollY, [0, 420], [0, 8]);
  const heroActionsY = useTransform(scrollY, [0, 420], [0, -12]);
  const heroActionsX = useTransform(scrollY, [0, 420], [0, 4]);
  const heroActionsOpacity = useTransform(scrollY, [0, 180, 420], [1, 0.9, 0.58]);

  // The header slides away while reading down the page and comes back on the first scroll up.
  const [isHeaderHidden, setIsHeaderHidden] = useState(false);
  const headerScrollRef = useRef<HeaderScrollState>({
    anchorY: 0,
    programmatic: false,
    settleTimeout: 0,
  });

  // Keeps the header hidden through a scroll the page starts itself (jumping to the tools), so a
  // jump upwards does not slide the header over what it lands on. Not every browser has
  // `scrollend`, so the guard lifts once scroll events go quiet.
  function holdHeaderHiddenUntilScrollSettles() {
    holdHeaderForProgrammaticScroll(headerScrollRef.current);
    setIsHeaderHidden(true);
  }

  useMotionValueEvent(scrollY, "change", (latest) => {
    const state = headerScrollRef.current;

    if (state.programmatic) {
      releaseHeaderAfter(state, programmaticScrollSettleMs);
      return;
    }

    if (latest <= headerHeight) {
      setIsHeaderHidden(false);
      state.anchorY = latest;
      return;
    }

    const delta = latest - state.anchorY;
    if (Math.abs(delta) < headerScrollTolerance) {
      return;
    }

    setIsHeaderHidden(delta > 0);
    state.anchorY = latest;
  });

  useEffect(() => {
    const state = headerScrollRef.current;
    return () => window.clearTimeout(state.settleTimeout);
  }, []);

  useEffect(() => {
    // Reduced motion skips the entrance: every use of isPageReady is OR-ed with shouldReduceMotion
    // or goes to RevealSection, which checks it itself. isPageReady starts false.
    if (shouldReduceMotion) {
      return;
    }

    let firstFrame = 0;
    let secondFrame = 0;
    let readyTimeout = 0;

    firstFrame = window.requestAnimationFrame(() => {
      secondFrame = window.requestAnimationFrame(() => {
        readyTimeout = window.setTimeout(() => {
          setIsPageReady(true);
        }, 60);
      });
    });

    return () => {
      window.cancelAnimationFrame(firstFrame);
      window.cancelAnimationFrame(secondFrame);
      window.clearTimeout(readyTimeout);
    };
  }, [shouldReduceMotion]);

  // Navigating between tool pages keeps this component and changes the prop: follow it while
  // rendering that change, not in an effect afterwards.
  const [followedToolId, setFollowedToolId] = useState(initialSelectedToolId);
  if (initialSelectedToolId !== followedToolId) {
    setFollowedToolId(initialSelectedToolId);
    if (initialSelectedToolId && getToolMetaById(initialSelectedToolId)) {
      setSelectedToolId(initialSelectedToolId);
    }
  }

  // The landing URL (home route only), read without an effect: null on the server and while
  // hydrating, then the real location. Applied once, while rendering; only the scroll it asks
  // for runs in an effect.
  const landingUrl = useSyncExternalStore(
    subscribeToNothing,
    () => window.location.search + window.location.hash,
    () => null,
  );
  const [landingApplied, setLandingApplied] = useState(false);
  const [scrollToToolsOnLanding, setScrollToToolsOnLanding] = useState(false);
  const [landingToolId, setLandingToolId] = useState<string | null>(null);
  if (routeMode === "home" && landingUrl !== null && !landingApplied) {
    setLandingApplied(true);
    const intent = parseLandingIntent(landingUrl);
    if (intent.search) setToolSearchQuery(intent.search);
    if (intent.category) setSelectedToolCategory(intent.category);
    if (intent.toolId) setLandingToolId(intent.toolId);
    setScrollToToolsOnLanding(intent.scrollToTools);
  }

  // Open the deep-linked tool once it has loaded. An effect event, so the effect
  // re-runs for a new landing tool only, not for every render of selectTool.
  const openLandingTool = useEffectEvent((toolId: string) => {
    selectTool(toolId).catch(() => {});
  });
  useEffect(() => {
    if (landingToolId) {
      openLandingTool(landingToolId);
    }
  }, [landingToolId]);

  useEffect(() => {
    if (!scrollToToolsOnLanding) {
      return;
    }
    // A landing jump is the page's own scroll too: the header stays out of its way.
    const frame = requestAnimationFrame(() => {
      holdHeaderForProgrammaticScroll(headerScrollRef.current);
      setIsHeaderHidden(true);
      toolsSectionRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });
    return () => cancelAnimationFrame(frame);
  }, [scrollToToolsOnLanding]);

  useEffect(() => {
    function handlePointerDown(event: MouseEvent) {
      if (!categoryDropdownRef.current) {
        return;
      }

      if (!categoryDropdownRef.current.contains(event.target as Node)) {
        setIsCategoryDropdownOpen(false);
      }
    }

    window.addEventListener("mousedown", handlePointerDown);

    return () => {
      window.removeEventListener("mousedown", handlePointerDown);
    };
  }, []);

  function renderStoryRows(rows: ToolStoryRow[]) {
    return rows.map((row, index) => (
      <div
        key={`${row.title}-${index}`}
        className="border-t border-brand-ink py-7 first:pt-0 lg:border-t-0 lg:border-l lg:py-0 lg:pl-8 lg:first:border-l-0 lg:first:pl-0"
      >
        <div
          className="text-[12px] font-medium uppercase tracking-[0.2em] text-brand-ink"
          style={monoStyle}
        >
          ■ {String(index + 1).padStart(2, "0")}
        </div>

        <h2
          className="mt-5 text-[24px] font-medium leading-[1.05] tracking-[-0.04em] text-brand-ink"
          style={sansStyle}
        >
          {row.title}
        </h2>
        <p
          className="mt-4 text-[17px] leading-7 text-brand-ink"
          style={sansStyle}
        >
          {row.body}
        </p>
      </div>
    ));
  }

  function renderCodeView(toolCodeSnippet: string) {
    return (
      <>
        <div className="flex items-center justify-between border-b border-brand-ink px-4 py-3">
          <div
            className="text-[12px] font-medium uppercase tracking-[0.22em] text-brand-ink"
            style={monoStyle}
          >
            / {t("sourceCode")}
          </div>
          <div
            className="bg-brand-yellow px-3 py-2 text-[12px] font-medium uppercase tracking-[0.18em] text-brand-ink"
            style={monoStyle}
            lang={toolCodeSnippet ? BRAND_LANG : undefined}
          >
            {toolCodeSnippet ? "TypeScript" : t("snippetBadge")}
          </div>
        </div>

        <div className="overflow-x-auto bg-white p-4 sm:p-6">
          <AnimatePresence mode="wait" initial={false}>
            {toolCodeSnippet ? (
              <motion.div
                key={`code-${selectedToolId}`}
                initial={
                  shouldReduceMotion ? false : { opacity: 0, y: 18 }
                }
                animate={
                  shouldReduceMotion ? undefined : { opacity: 1, y: 0 }
                }
                exit={
                  shouldReduceMotion ? undefined : { opacity: 0, y: -10 }
                }
                transition={shouldReduceMotion ? undefined : toolSwapTransition}
              >
                <Code
                  framed={false}
                  language="typescript"
                  showCopy
                  showLineNumbers={false}
                >
                  {toolCodeSnippet.trim()}
                </Code>
              </motion.div>
            ) : (
              <motion.p
                key={`code-${selectedToolId}-empty`}
                className="text-[17px] leading-7 text-brand-ink"
                style={sansStyle}
                initial={
                  shouldReduceMotion ? false : { opacity: 0, y: 18 }
                }
                animate={
                  shouldReduceMotion ? undefined : { opacity: 1, y: 0 }
                }
                exit={
                  shouldReduceMotion ? undefined : { opacity: 0, y: -10 }
                }
                transition={shouldReduceMotion ? undefined : toolSwapTransition}
              >
                {t("codeEmpty")}
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </>
    );
  }

  function scrollToTools() {
    holdHeaderHiddenUntilScrollSettles();
    toolsSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  // Loads a tool's module and strings (in parallel), then switches to it.
  // Resolves false when a later pick superseded this one; rejects when loading
  // failed.
  async function selectTool(toolId: string): Promise<boolean> {
    requestedToolIdRef.current = toolId;
    const knownMessages = toolMessagesFor(toolId);
    const [fetchedMessages] = await Promise.all([
      knownMessages ? undefined : fetchToolMessages(locale, toolId),
      loadToolModule(toolId),
    ]);
    if (requestedToolIdRef.current !== toolId) {
      return false;
    }
    // A transition keeps the current tool on screen until the new one renders.
    startTransition(() => {
      if (fetchedMessages) {
        setLoadedToolMessages((current) => ({ ...current, [toolId]: fetchedMessages }));
      }
      setSelectedToolId(toolId);
    });
    return true;
  }

  /** Warms the module and strings of a tool the pointer or focus is on. */
  function preloadTool(toolId: string) {
    loadToolModule(toolId).catch(() => {});
    if (!toolMessagesFor(toolId)) {
      fetchToolMessages(locale, toolId).catch(() => {});
    }
  }

  async function activateTool(toolId: string) {
    if (!getToolMetaById(toolId)) {
      return;
    }

    setToolSearchQuery("");

    try {
      if (!(await selectTool(toolId))) {
        return;
      }
    } catch {
      // The tool could not be loaded in place (offline, or a new deploy
      // replaced its files): open its own page instead.
      router.push(`/tools/${encodeURIComponent(toolId)}`);
      return;
    }

    if (routeMode === "tool") {
      router.replace(`/tools/${encodeURIComponent(toolId)}#tools`, {
        scroll: false,
      });
    } else {
      const url = new URL(window.location.href);
      url.searchParams.set("tool", toolId);
      window.history.replaceState({}, "", `${url.pathname}${url.search}#tools`);
    }

    // Land on the tool itself, not the finder: below xl the finder sits above the tool, so
    // scrolling to the section would leave the newly picked tool out of view.
    holdHeaderHiddenUntilScrollSettles();
    requestAnimationFrame(() => {
      toolPanelRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  return (
    <>
      {includeSiteStructuredData ? (
        <WebsiteStructuredData locale={locale} description={t("footerTagline")} />
      ) : null}
      {includeSiteStructuredData ? (
        <FaqStructuredData items={faqItems} />
      ) : null}

      {/* Remounted once when a reduced-motion preference is detected after
          hydration, so the motion elements start from their visible state instead
          of keeping the hidden styles they were server-rendered with. */}
      <div
        key={shouldReduceMotion ? "reduced-motion" : "motion"}
        className="min-h-screen w-full bg-[#f5f5f5] text-brand-ink"
      >
        <motion.header
          className="sticky top-0 z-50 bg-brand-yellow"
          initial={false}
          animate={{ y: isHeaderHidden ? "-100%" : "0%" }}
          transition={shouldReduceMotion ? { duration: 0 } : headerSlideTransition}
          // Tabbing into a hidden header brings it back so the focused link is visible.
          onFocus={() => setIsHeaderHidden(false)}
        >
          <motion.div
            className="mx-auto flex min-h-[84px] w-full max-w-[1920px] items-center justify-between gap-6 px-6 lg:px-16"
            initial={shouldReduceMotion ? false : "hidden"}
            animate={shouldReduceMotion || isPageReady ? "visible" : "hidden"}
            variants={shouldReduceMotion ? undefined : headerRevealVariants}
          >
            <Link
              href="/"
              className="inline-flex items-center justify-center"
              aria-label={tNav("homeAriaLabel")}
            >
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
              {headerActions.map((action) => (
                <ActionLink
                  key={action.label}
                  action={action}
                  className="text-[12px] font-medium uppercase tracking-[0.22em] text-brand-ink sm:text-[13px]"
                  onInternalClick={scrollToTools}
                />
              ))}
              <LanguageSwitcher />
            </div>
          </motion.div>
        </motion.header>

        {/* overflow-x-clip: the scroll parallax shifts the hero copy right, which on narrow
            screens pushed it past the viewport and made the whole page scroll sideways. */}
        <section className="min-h-[calc(100svh-84px)] overflow-x-clip border-b border-brand-ink bg-brand-yellow sm:min-h-[max(calc(100svh-84px),42rem)] lg:min-h-[max(calc(100svh-84px),44rem)]">
          <div className="relative mx-auto flex min-h-[calc(100svh-84px)] w-full max-w-[1920px] flex-col px-6 pb-[72px] pt-8 sm:min-h-[max(calc(100svh-84px),42rem)] lg:min-h-[max(calc(100svh-84px),44rem)] lg:px-16 lg:pb-20 lg:pt-8">
            <div className="w-full sm:absolute sm:left-6 sm:top-[22%] sm:max-w-[calc(100%-48px)] sm:-translate-y-1/2 lg:left-16 lg:top-[23%] lg:max-w-[calc(100%-128px)] 2xl:top-[32%]">
              <motion.div
                className="w-full max-w-[1420px]"
                style={
                  shouldReduceMotion
                    ? undefined
                    : {
                        opacity: heroWordmarkOpacity,
                      }
                }
                initial={shouldReduceMotion ? false : "hidden"}
                animate={shouldReduceMotion || isPageReady ? "visible" : "hidden"}
                variants={shouldReduceMotion ? undefined : heroWordmarkVariants}
              >
                <BuidlWordmark
                  animateLetters={shouldReduceMotion || isPageReady}
                  className="h-auto w-full text-brand-ink"
                  enableScrollWave
                  scrollY={scrollY}
                />
              </motion.div>
            </div>

            <div className="flex flex-1 items-end justify-start pt-10 lg:pt-[72px]">
              <motion.div
                className="max-w-[710px]"
                style={
                  shouldReduceMotion
                    ? undefined
                    : {
                        x: heroCopyX,
                        y: heroCopyY,
                        opacity: heroCopyOpacity,
                      }
                }
                variants={shouldReduceMotion ? undefined : heroCopyVariants}
                initial={shouldReduceMotion ? false : "hidden"}
                animate={shouldReduceMotion || isPageReady ? "visible" : "hidden"}
              >
                <HeroHeading
                  className="text-[40px] font-medium leading-[46px] tracking-[-2.5px] text-brand-ink"
                  style={
                    shouldReduceMotion
                      ? sansStyle
                      : {
                          ...sansStyle,
                          x: heroHeadingX,
                          y: heroHeadingY,
                        }
                  }
                  variants={shouldReduceMotion ? undefined : heroHeadingVariants}
                >
                  {t("heroHeading")}
                </HeroHeading>

                <motion.p
                  className="mt-8 max-w-[690px] text-[18px] leading-8 text-brand-ink"
                  style={
                    shouldReduceMotion
                      ? sansStyle
                      : {
                          ...sansStyle,
                          x: heroBodyX,
                          y: heroBodyY,
                        }
                  }
                  variants={shouldReduceMotion ? undefined : fadeUpVariants}
                >
                  {t("heroBody")}
                </motion.p>

                <motion.div
                  className="mt-10 flex flex-wrap items-center gap-4"
                  style={
                    shouldReduceMotion
                      ? undefined
                      : {
                          x: heroActionsX,
                          y: heroActionsY,
                          opacity: heroActionsOpacity,
                        }
                  }
                  variants={shouldReduceMotion ? undefined : fadeUpVariants}
                >
                  <button
                    type="button"
                    className="inline-flex rounded-none border border-brand-ink bg-brand-ink px-8 py-6 text-[13px] font-medium uppercase tracking-[0.22em] text-brand-yellow transition-colors duration-300 hover:bg-brand-yellow hover:text-brand-ink"
                    style={monoStyle}
                    onClick={
                      routeMode === "tool"
                        ? () => {
                            router.replace(`${pathname ?? ""}#tools`, { scroll: false });
                            scrollToTools();
                          }
                        : scrollToTools
                    }
                  >
                    {tNav("openTools")}
                  </button>

                  <a
                    href={githubUrl}
                    target="_blank"
                    rel={externalLinkRel}
                    className="inline-flex rounded-none border border-brand-ink px-8 py-6 text-[13px] font-medium uppercase tracking-[0.22em] text-brand-ink transition-colors hover:bg-brand-ink hover:text-brand-yellow"
                    style={monoStyle}
                    lang={BRAND_LANG}
                  >
                    {tNav("github")}
                  </a>
                </motion.div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* The demo video sits between the hero and the tools on the home page only;
            tool pages open straight on their tool. The hero's "Open tools" button
            and the header link jump past it. */}
        {!isToolRoute ? (
          <section id="demo" className="bg-[#f5f5f5]">
            <RevealSection
              className="mx-auto w-full max-w-[1920px] px-6 pt-24 lg:px-16"
              pageReady={isPageReady}
              shouldReduceMotion={Boolean(shouldReduceMotion)}
              variants={shouldReduceMotion ? undefined : staggerParentVariants}
            >
              <SectionLabel title={`/ ${t("sectionDemo")}`} />

              <div className="grid grid-cols-1 gap-y-10 pt-10 lg:grid-cols-[360px_minmax(0,760px)] lg:gap-x-8 lg:pt-12">
                <div>
                  <h2
                    className="max-w-[320px] text-[32px] font-medium leading-[36px] tracking-[-2px] text-brand-ink"
                    style={sansStyle}
                  >
                    {t("demoHeading")}
                  </h2>

                  <p
                    className="mt-6 max-w-[320px] text-[18px] leading-8 text-brand-ink"
                    style={sansStyle}
                  >
                    {t("demoIntro")}
                  </p>

                  <p
                    className="mt-4 max-w-[320px] text-[13px] leading-5 text-brand-ink/55"
                    style={sansStyle}
                  >
                    {t("demoPrivacy")}
                  </p>
                </div>

                <motion.div
                  className="min-w-0"
                  variants={shouldReduceMotion ? undefined : fadeUpVariants}
                >
                  <DemoVideo
                    videoId={demoVideoId}
                    title={t("demoVideoTitle")}
                    playLabel={t("demoPlay")}
                    duration={demoVideoDuration}
                  />
                </motion.div>
              </div>
            </RevealSection>
          </section>
        ) : null}

        {/* -scroll-mt-18: jumping to the tools skips 72px of the 96px top padding, so the label
            sits 24px below the viewport edge and the workspace below it fits the screen. */}
        <section
          id="tools"
          ref={toolsSectionRef}
          className="-scroll-mt-18 bg-[#f5f5f5]"
        >
          <RevealSection
            className="mx-auto w-full max-w-[1920px] px-6 py-24 lg:px-16"
            pageReady={isPageReady}
            shouldReduceMotion={Boolean(shouldReduceMotion)}
            variants={shouldReduceMotion ? undefined : staggerParentVariants}
          >
            <SectionLabel title={`/ ${t("sectionTools")}`} />

            {/* Finder and tool sit side by side from xl only. Tools lay out with
                viewport breakpoints (sm:/md:), so at lg the fixed 620px finder
                left a 242px panel running wide layouts and labels spilled out.
                From xl the workspace follows the viewport height: after a jump to
                the tools this box starts 59px down (24px gap + 35px label), so
                100svh-83px leaves the same 24px below it. The clamp keeps short
                screens usable and very tall ones from stretching the panels. */}
            <div className="grid grid-cols-1 gap-y-8 pt-10 xl:h-[clamp(560px,calc(100svh-83px),960px)] xl:grid-cols-[620px_minmax(0,1fr)] xl:items-stretch xl:gap-x-8 lg:pt-12">
              <motion.div
                className="xl:min-h-0"
                variants={shouldReduceMotion ? undefined : fadeUpVariants}
              >
                <div className="border border-brand-ink bg-[#fbfaf6] xl:flex xl:h-full xl:min-h-0 xl:flex-col">
                  <div className="border-b border-brand-ink px-4 py-3">
                    <div
                      className="text-[12px] font-medium uppercase tracking-[0.22em] text-brand-ink"
                      style={monoStyle}
                    >
                      / {t("toolFinder")}
                    </div>
                  </div>

                  <div className="border-b border-brand-ink bg-white px-4 py-4">
                    <input
                      type="text"
                      value={toolSearchQuery}
                      onChange={(event) => setToolSearchQuery(event.target.value)}
                      placeholder={t("searchPlaceholder")}
                      className="w-full rounded-none border border-brand-ink bg-[#f5f5f5] px-4 py-4 text-[15px] text-brand-ink outline-none placeholder:text-brand-ink/44"
                      style={monoStyle}
                    />
                  </div>

                  <div className="flex items-center justify-between border-b border-brand-ink px-4 py-3">
                    <div
                      className="text-[12px] font-medium uppercase tracking-[0.22em] text-brand-ink/72"
                      style={monoStyle}
                    >
                      {normalizedToolSearch
                        ? t("resultsCount", { count: filteredTools.length })
                        : t("toolsCount", { count: tools.length })}
                    </div>
                    <div className="relative" ref={categoryDropdownRef}>
                      <button
                        type="button"
                        className="inline-flex min-w-[168px] items-center justify-between gap-4 border border-brand-ink bg-white px-3 py-2 text-[12px] font-medium uppercase tracking-[0.22em] text-brand-ink transition-colors hover:bg-[#f5f5f5]"
                        style={monoStyle}
                        onClick={() =>
                          setIsCategoryDropdownOpen((currentValue) => !currentValue)
                        }
                      >
                        <span>{activeCategoryOption.label}</span>
                        <span>{isCategoryDropdownOpen ? "−" : "+"}</span>
                      </button>

                      {isCategoryDropdownOpen ? (
                        <div className="absolute right-0 top-[calc(100%+8px)] z-20 min-w-[220px] border border-brand-ink bg-white">
                          {toolCategoryOptions.map((option) => (
                            <button
                              key={option.value}
                              type="button"
                              className={clsx(
                                "flex w-full items-center justify-between border-b border-brand-ink/10 px-4 py-3 text-left text-[12px] font-medium uppercase tracking-[0.18em] text-brand-ink last:border-b-0",
                                option.value === selectedToolCategory
                                  ? "bg-brand-yellow"
                                  : "bg-white hover:bg-[#f5f5f5]",
                              )}
                              style={monoStyle}
                              onClick={() => {
                                setSelectedToolCategory(option.value);
                                setIsCategoryDropdownOpen(false);
                              }}
                            >
                              <span>{option.label}</span>
                              <span>
                                {option.value === selectedToolCategory ? "■" : ""}
                              </span>
                            </button>
                          ))}
                        </div>
                      ) : null}
                    </div>
                  </div>

                  {/* Capped at half the screen when stacked, so on phones the list
                      does not swallow every swipe meant for the page. */}
                  <div className="max-h-[min(420px,50svh)] overflow-y-auto bg-white xl:min-h-0 xl:flex-1 xl:max-h-none">
                    {filteredTools.length > 0 ? (
                      filteredTools.map((tool) => (
                        // A real link so crawlers can reach every tool page; a plain
                        // click still switches the tool in place.
                        <Link
                          key={tool.id}
                          href={`/tools/${encodeURIComponent(tool.id)}`}
                          className={clsx(
                            "flex w-full items-start border-b border-brand-ink/10 px-4 py-4 text-left transition-colors last:border-b-0",
                            tool.id === selectedToolId
                              ? "bg-brand-yellow"
                              : "bg-white hover:bg-[#f5f5f5]",
                          )}
                          onClick={(event) => {
                            // Let modified clicks (new tab, new window) open the page.
                            if (
                              event.button !== 0 ||
                              event.metaKey ||
                              event.ctrlKey ||
                              event.shiftKey ||
                              event.altKey
                            ) {
                              return;
                            }
                            event.preventDefault();
                            activateTool(tool.id);
                          }}
                          onPointerEnter={() => preloadTool(tool.id)}
                          onFocus={() => preloadTool(tool.id)}
                        >
                          <div className="min-w-0">
                            <div
                              className="text-[18px] leading-6 text-brand-ink"
                              style={sansStyle}
                            >
                              {toolName(tool.id, tool.name)}
                            </div>
                            <div
                              className="mt-1 text-[13px] leading-5 text-brand-ink/68"
                              style={sansStyle}
                            >
                              {toolDescription(tool.id, tool.description)}
                            </div>
                          </div>
                        </Link>
                      ))
                    ) : (
                      <div className="px-4 py-10">
                        <div
                          className="text-[12px] font-medium uppercase tracking-[0.22em] text-brand-ink/60"
                          style={monoStyle}
                        >
                          {t("noMatchesTitle")}
                        </div>
                        <p
                          className="mt-3 max-w-[360px] text-[16px] leading-7 text-brand-ink"
                          style={sansStyle}
                        >
                          {t("noMatchesBody")}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>

              <motion.div
                ref={toolPanelRef}
                className="min-w-0 scroll-mt-6 xl:min-h-0"
                variants={shouldReduceMotion ? undefined : fadeUpVariants}
              >
                <div className="border border-brand-ink bg-[#fbfaf6] xl:flex xl:h-full xl:min-h-0 xl:flex-col">
                  <div
                    className="flex items-center gap-2 border-b border-brand-ink px-4 py-3"
                    style={{
                      backgroundImage:
                        "radial-gradient(var(--color-brand-ink) 0.5px, transparent 0.5px)",
                      backgroundPosition: "center",
                      backgroundSize: "20px 20px",
                    }}
                  >
                    <span className="h-[8px] w-[8px] bg-brand-ink" />
                    <span className="h-[8px] w-[8px] bg-brand-ink" />
                    <span className="h-[8px] w-[8px] bg-brand-ink" />
                  </div>

                  <div className="border-b border-brand-ink px-4 py-4 sm:px-6">
                    <div
                      className="text-[12px] font-medium uppercase tracking-[0.22em] text-brand-ink/72"
                      style={monoStyle}
                    >
                      / {activeToolName || t("liveTool")}
                    </div>
                  </div>

                  <div className="bg-white px-4 py-4 sm:px-5 sm:py-5 xl:min-h-0 xl:flex-1 xl:overflow-y-auto">
                    <AnimatePresence mode="wait" initial={false}>
                      {hasToolLoader(activeToolId) ? (
                        <motion.div
                          key={selectedToolId}
                          className="text-brand-ink xl:h-full [&_.font-mono]:!font-[var(--font-ibm-plex-mono)] [&_.text-muted-foreground]:!text-brand-ink/65 [&_button]:!rounded-none [&_button]:!shadow-none [&_input]:!rounded-none [&_input]:!shadow-none [&_textarea]:!rounded-none [&_textarea]:!shadow-none"
                          style={sansStyle}
                          initial={
                            shouldReduceMotion ? false : { opacity: 0, y: 18 }
                          }
                          animate={
                            shouldReduceMotion ? undefined : { opacity: 1, y: 0 }
                          }
                          exit={
                            shouldReduceMotion ? undefined : { opacity: 0, y: -10 }
                          }
                          transition={shouldReduceMotion ? undefined : toolSwapTransition}
                        >
                          {withToolConfig(activeToolId, (config) =>
                            config ? (
                              <NextIntlClientProvider
                                locale={locale}
                                messages={activeToolIntlMessages}
                              >
                                <config.component />
                              </NextIntlClientProvider>
                            ) : (
                              t("toolNotAvailable")
                            ),
                          )}
                        </motion.div>
                      ) : (
                        <motion.div
                          key={`${selectedToolId}-empty`}
                          className="p-2 text-[16px] leading-7 text-brand-ink"
                          style={sansStyle}
                          initial={
                            shouldReduceMotion ? false : { opacity: 0, y: 18 }
                          }
                          animate={
                            shouldReduceMotion ? undefined : { opacity: 1, y: 0 }
                          }
                          exit={
                            shouldReduceMotion ? undefined : { opacity: 0, y: -10 }
                          }
                          transition={shouldReduceMotion ? undefined : toolSwapTransition}
                        >
                          {t("toolNotAvailable")}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </motion.div>
            </div>

            <motion.div
              className="pt-16 lg:pt-20"
              variants={shouldReduceMotion ? undefined : fadeUpVariants}
            >
              <SectionLabel title={`/ ${t("sectionSelectedTool")}`} />

              <div className="pt-8">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={`details-${selectedToolId}`}
                    className="grid grid-cols-1 gap-y-8 lg:grid-cols-[minmax(0,460px)_minmax(0,1fr)] lg:gap-x-8"
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
                    animate={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
                    exit={shouldReduceMotion ? undefined : { opacity: 0, y: -10 }}
                    transition={shouldReduceMotion ? undefined : toolSwapTransition}
                  >
                    <div>
                      {isToolRoute ? (
                        <nav
                          aria-label="Breadcrumb"
                          className="mb-6 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] font-medium uppercase tracking-[0.22em] text-brand-ink/72"
                          style={monoStyle}
                        >
                          <Link
                            href="/"
                            className="text-brand-ink/72 transition-colors hover:text-brand-ink"
                          >
                            {t("breadcrumbHome")}
                          </Link>
                          <span aria-hidden="true">/</span>
                          <Link
                            href={activeCategoryHref}
                            className="text-brand-ink/72 transition-colors hover:text-brand-ink"
                          >
                            {activeToolCategoryLabel}
                          </Link>
                          <span aria-hidden="true">/</span>
                          <span aria-current="page" className="text-brand-ink">
                            {activeToolName}
                          </span>
                        </nav>
                      ) : null}

                      {isToolRoute ? (
                        <h1
                          className="text-[32px] font-medium leading-[36px] tracking-[-2px] text-brand-ink lg:text-[40px] lg:leading-[44px]"
                          style={sansStyle}
                        >
                          {activeToolHeading}
                        </h1>
                      ) : (
                        <h2
                          className="text-[32px] font-medium leading-[36px] tracking-[-2px] text-brand-ink lg:text-[40px] lg:leading-[44px]"
                          style={sansStyle}
                        >
                          {activeToolName}
                        </h2>
                      )}

                      <p
                        className="mt-6 text-[18px] leading-8 text-brand-ink"
                        style={sansStyle}
                      >
                        {activeToolDescription}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 gap-x-8 gap-y-0 lg:grid-cols-3">
                      {localizedStory.length > 0 ? (
                        renderStoryRows(localizedStory.slice(0, 3))
                      ) : (
                        withToolConfig(activeToolId, (config) =>
                          renderStoryRows(storyRowsFromConfig(config)),
                        )
                      )}
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </motion.div>

            {isToolRoute && relatedTools.length > 0 ? (
              <motion.div
                className="pt-16 lg:pt-20"
                variants={shouldReduceMotion ? undefined : fadeUpVariants}
              >
                <div
                  className="text-[12px] font-medium uppercase tracking-[0.22em] text-brand-ink/72"
                  style={monoStyle}
                >
                  / {t("relatedTools")}
                </div>

                <div className="mt-5 grid grid-cols-1 border border-brand-ink bg-white sm:grid-cols-2">
                  {relatedTools.map((tool, index) => (
                    <button
                      key={tool.id}
                      type="button"
                      className={clsx(
                        "flex w-full items-start border-brand-ink/10 px-4 py-4 text-left transition-colors hover:bg-[#f5f5f5]",
                        "border-b last:border-b-0 sm:[&:nth-last-child(-n+2)]:border-b-0",
                        index % 2 === 0 ? "sm:border-r" : "",
                      )}
                      onClick={() => activateTool(tool.id)}
                    >
                      <div className="min-w-0">
                        <div
                          className="text-[18px] leading-6 text-brand-ink"
                          style={sansStyle}
                        >
                          {toolName(tool.id, tool.name)}
                        </div>
                        <div
                          className="mt-1 text-[13px] leading-5 text-brand-ink/68"
                          style={sansStyle}
                        >
                          {toolDescription(tool.id, tool.description)}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </motion.div>
            ) : null}

            <motion.div
              className="pt-24"
              variants={shouldReduceMotion ? undefined : fadeUpVariants}
            >
              <SectionLabel title={`/ ${t("sectionCode")}`} />

              <div className="grid grid-cols-1 gap-y-10 pt-10 lg:grid-cols-[360px_minmax(0,1fr)] lg:gap-x-8 lg:pt-12">
                <div>
                  <p
                    className="max-w-[320px] text-[18px] leading-8 text-brand-ink"
                    style={sansStyle}
                  >
                    {t("codeIntro")}
                  </p>
                </div>

                <div className="min-w-0 border border-brand-ink bg-[#fbfaf6]">
                  <div
                    className="h-[18px] border-b border-brand-ink"
                    style={{
                      backgroundImage:
                        "radial-gradient(var(--color-brand-ink) 0.5px, transparent 0.5px)",
                      backgroundPosition: "center",
                      backgroundSize: "20px 20px",
                    }}
                  />

                  {/* The badge and the code both follow the snippet of the
                      tool, which arrives with the chunk of that tool. */}
                  {withToolConfig(activeToolId, (config) =>
                    renderCodeView(config?.codeSnippet ?? ""),
                  )}
                </div>
              </div>
            </motion.div>
          </RevealSection>
        </section>

        {isPageToolActive ? toolGuide : null}

        {!isToolRoute ? (
          <section id="faq" className="bg-[#f5f5f5]">
            <RevealSection
              className="mx-auto w-full max-w-[1920px] px-6 pb-24 lg:px-16"
              pageReady={isPageReady}
              shouldReduceMotion={Boolean(shouldReduceMotion)}
              variants={shouldReduceMotion ? undefined : staggerParentVariants}
            >
              <SectionLabel title={`/ ${t("sectionFaq")}`} />

              <div className="grid grid-cols-1 gap-y-10 pt-10 lg:grid-cols-[360px_minmax(0,1fr)] lg:gap-x-8 lg:pt-12">
                <div>
                  <h2
                    className="max-w-[320px] text-[32px] font-medium leading-[36px] tracking-[-2px] text-brand-ink"
                    style={sansStyle}
                  >
                    {t("faqHeading")}
                  </h2>

                  <p
                    className="mt-6 max-w-[320px] text-[18px] leading-8 text-brand-ink"
                    style={sansStyle}
                  >
                    {t("faqIntro")}
                  </p>
                </div>

                <motion.div
                  variants={shouldReduceMotion ? undefined : fadeUpVariants}
                >
                  <FaqAccordion items={faqItems} />
                </motion.div>
              </div>
            </RevealSection>
          </section>
        ) : null}

        <footer id="footer" className="border-t border-brand-ink bg-[#f5f5f5]">
          <RevealSection
            className="mx-auto w-full max-w-[1920px] px-6 py-20 lg:px-16"
            pageReady={isPageReady}
            shouldReduceMotion={Boolean(shouldReduceMotion)}
            threshold={0.12}
            variants={shouldReduceMotion ? undefined : staggerParentVariants}
          >
            <motion.div
              className="flex items-end gap-4 sm:gap-8"
              variants={shouldReduceMotion ? undefined : fadeUpVariants}
            >
              <Image
                src="/buidlnow-inv.svg?v=20260517"
                alt={tNav("logoAlt")}
                width={99}
                height={176}
                className="h-[64px] w-auto shrink-0 sm:h-[148px] lg:h-[176px]"
              />
              <BuidlWordmark
                animateLetters
                animateOnView
                className="min-w-0 flex-1 max-w-[1280px] text-brand-ink"
                enableScrollWave={false}
              />
            </motion.div>

            <motion.div
              className="mt-10 grid grid-cols-1 gap-y-12 border-t border-brand-ink pt-10 lg:grid-cols-[minmax(0,760px)_240px] lg:justify-between lg:gap-x-10 lg:pt-14"
              variants={shouldReduceMotion ? undefined : fadeUpVariants}
            >
              {/* Studio brand block: pzzaworks logo, product slogan, and the footer's only copyright line. */}
              <div className="flex flex-col">
                <a
                  href={studioUrl}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="pzza.works"
                  className="flex w-fit text-brand-ink"
                >
                  <PzzaworksLogo className="h-14" />
                </a>
                <p
                  className="mt-4 max-w-[560px] text-[15px] leading-6 text-brand-ink/68"
                  style={sansStyle}
                >
                  {t("footerTagline")}
                </p>
                <p
                  className="mt-2 max-w-[560px] text-[13px] leading-5 text-brand-ink/55"
                  style={sansStyle}
                >
                  {footerPrivacy}
                </p>
                <p className="mt-2 text-[13px] text-brand-ink/55" style={monoStyle}>
                  &copy; {copyrightYear}{" "}
                  <a
                    href={studioUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="transition-colors hover:text-brand-ink"
                  >
                    pzza.works
                  </a>
                  {" · "}
                  <a
                    href={creatorUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="transition-colors hover:text-brand-ink"
                  >
                    {creatorName}
                  </a>
                </p>
              </div>

              <div className="flex flex-col items-start gap-5 lg:items-end">
                {footerActions.map((action) => (
                  <ActionLink
                    key={action.label}
                    action={action}
                    className="text-[12px] font-medium uppercase tracking-[0.22em] text-brand-ink"
                    onInternalClick={scrollToTools}
                  />
                ))}
              </div>
            </motion.div>
          </RevealSection>
        </footer>
      </div>
    </>
  );
}

export default function Home() {
  return <HomePageClient />;
}
