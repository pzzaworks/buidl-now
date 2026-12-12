import { hasLocale } from "next-intl";
import { routing } from "@/i18n/routing";
import { pickToolMessages } from "@/i18n/client-messages";
import { tools } from "@/lib/tools-list";

// One tool's client strings (UI namespace + story rows) for one locale. Pages
// ship the strings of the tool they render; the page fetches these when the
// visitor opens another tool in place. The default locale's are generated at
// build time; any other locale's are generated on their first request and then
// served as the same static JSON. Unknown locales and ids answer 404 below.
export const dynamic = "force-static";

export function generateStaticParams() {
  return tools.map((tool) => ({ locale: routing.defaultLocale, id: tool.id }));
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ locale: string; id: string }> },
): Promise<Response> {
  const { locale, id } = await params;
  if (!hasLocale(routing.locales, locale)) {
    return new Response("Not found", { status: 404 });
  }

  const messages = (await import(`@/i18n/messages/${locale}.json`)).default;
  const toolMessages = pickToolMessages(messages, id);
  if (!toolMessages) {
    return new Response("Not found", { status: 404 });
  }
  return Response.json(toolMessages);
}
