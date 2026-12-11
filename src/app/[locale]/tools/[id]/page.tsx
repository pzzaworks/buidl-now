import { notFound } from "next/navigation";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import { FaqStructuredData, ToolStructuredData } from "@/components/structured-data";
import { ToolGuideBlock } from "@/components/tool-guide";
import { HomePageClient } from "@/app/[locale]/page";
import { tools } from "@/lib/tools-list";
import { pickToolMessages } from "@/i18n/client-messages";
import { getToolGuide } from "@/guides";

export default async function ToolPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  setRequestLocale(locale);

  const tool = tools.find((item) => item.id === id);

  if (!tool) {
    notFound();
  }

  // Localized strings for the JSON-LD so structured data matches the page
  // language (search engines read the ld+json, so it should not stay English).
  const tMeta = await getTranslations({ locale, namespace: "toolMeta" });
  const tCat = await getTranslations({ locale, namespace: "categories" });
  const tHome = await getTranslations({ locale, namespace: "home" });
  const name = tMeta.has(`${id}.name`) ? tMeta(`${id}.name`) : tool.name;
  const description = tMeta.has(`${id}.description`)
    ? tMeta(`${id}.description`)
    : tool.description;

  // The layout ships the strings of the home tool only; this page adds its own.
  const toolMessages = pickToolMessages(await getMessages(), id);

  // Long-form copy exists per locale only (src/guides): a locale without a guide
  // renders none, instead of falling back to English.
  const guide = await getToolGuide(locale, id);

  return (
    <>
      <ToolStructuredData
        tool={tool}
        locale={locale}
        name={name}
        description={description}
        categoryLabel={tCat(tool.category)}
        homeLabel={tHome("breadcrumbHome")}
        features={guide?.features}
      />
      {guide && guide.faqs.length > 0 ? <FaqStructuredData items={guide.faqs} /> : null}
      <HomePageClient
        includeSiteStructuredData={false}
        initialSelectedToolId={id}
        initialToolMessages={toolMessages}
        routeMode="tool"
        toolHeading={guide?.heading}
        toolGuide={
          guide ? (
            <ToolGuideBlock
              guide={guide}
              labels={{
                guide: tHome("sectionGuide"),
                faq: tHome("sectionFaq"),
                faqHeading: tHome("faqHeading"),
              }}
            />
          ) : null
        }
      />
    </>
  );
}
