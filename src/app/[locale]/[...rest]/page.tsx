import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";

type Props = {
  params: Promise<{ locale: string }>;
};

// Same head as `[locale]/not-found.tsx`: without it the 404 for an unmatched
// path would carry the layout's home title.
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "notFound" });
  return {
    title: t("metaTitle"),
    robots: null,
    alternates: null,
  };
}

// Any path under a locale that no route matches lands here, so it gets the
// site's own 404 (`[locale]/not-found.tsx`, inside the layout) rather than the
// framework's bare one.
export default function CatchAll() {
  notFound();
}
