import type { ToolGuide } from "./types";
import { guide as enBinaryText } from "./en/binary-text";
import { guide as enContractStorageSlot } from "./en/contract-storage-slot";
import { guide as enCreate2AddressPredictor } from "./en/create2-address-predictor";
import { guide as enCronParser } from "./en/cron-parser";
import { guide as enEip712Hasher } from "./en/eip712-hasher";
import { guide as enEpochConverter } from "./en/epoch-converter";
import { guide as enJsonFormatter } from "./en/json-formatter";
import { guide as enListComparer } from "./en/list-comparer";
import { guide as enMnemonicGenerator } from "./en/mnemonic-generator";
import { guide as enProxyImplementationChecker } from "./en/proxy-implementation-checker";
import { guide as enRevertReasonDecoder } from "./en/revert-reason-decoder";
import { guide as enRot13 } from "./en/rot13";
import { guide as enTextComparer } from "./en/text-comparer";
import { guide as enUuidGenerator } from "./en/uuid-generator";
import { guide as enXmlFormatter } from "./en/xml-formatter";
import { guide as esPasswordGenerator } from "./es/password-generator";

// Long-form tool guides, per locale and tool id. A guide is written for its
// locale, never translated from another one, so most locales have none: a tool
// page renders a guide only when its own locale has one (no English fallback on
// a localized page). The guide's source file also dates the page in the sitemap
// (see `guideSourceFile`).
const guides: Partial<Record<string, Partial<Record<string, ToolGuide>>>> = {
  en: {
    "binary-text": enBinaryText,
    "contract-storage-slot": enContractStorageSlot,
    "create2-address-predictor": enCreate2AddressPredictor,
    "cron-parser": enCronParser,
    "eip712-hasher": enEip712Hasher,
    "epoch-converter": enEpochConverter,
    "json-formatter": enJsonFormatter,
    "list-comparer": enListComparer,
    "mnemonic-generator": enMnemonicGenerator,
    "proxy-implementation-checker": enProxyImplementationChecker,
    "revert-reason-decoder": enRevertReasonDecoder,
    rot13: enRot13,
    "text-comparer": enTextComparer,
    "uuid-generator": enUuidGenerator,
    "xml-formatter": enXmlFormatter,
  },
  es: {
    "password-generator": esPasswordGenerator,
  },
};

export function getToolGuide(locale: string, toolId: string): ToolGuide | undefined {
  return guides[locale]?.[toolId];
}

/** Project-relative source file of a guide, for sitemap lastmod; undefined without a guide. */
export function guideSourceFile(locale: string, toolId: string): string | undefined {
  return getToolGuide(locale, toolId) ? `src/guides/${locale}/${toolId}.tsx` : undefined;
}

/** Every (locale, tool id) pair that has a guide. */
export function guideEntries(): { locale: string; toolId: string }[] {
  return Object.entries(guides).flatMap(([locale, byTool]) =>
    Object.keys(byTool ?? {}).map((toolId) => ({ locale, toolId })),
  );
}

export interface GuideLabels {
  /** Label of the guide block, shown like the other section labels ("/ Guide"). */
  section: string;
  /** Heading of the FAQ inside a guide. */
  faq: string;
  /** Heading of the "see also" links on a tool page without a guide. */
  seeAlso: string;
}

// Labels only for the locales that have guides or related links.
const labels: Partial<Record<string, GuideLabels>> = {
  en: { section: "Guide", faq: "FAQ", seeAlso: "See also" },
  es: { section: "Guía", faq: "Preguntas frecuentes", seeAlso: "Ver también" },
};

export function guideLabels(locale: string): GuideLabels | undefined {
  return labels[locale];
}
