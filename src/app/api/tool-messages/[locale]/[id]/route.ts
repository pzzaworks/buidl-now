import { hasLocale } from "next-intl";
import { routing } from "@/i18n/routing";
import { pickToolMessages } from "@/i18n/client-messages";
import { tools } from "@/lib/tools-list";

// One tool's client strings (UI namespace + story rows) for one locale. Pages
// ship the strings of the tool they render; the page fetches these when the
// visitor opens another tool in place. Every combination is generated at build
// time, so this serves static JSON.
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    tools.map((tool) => ({ locale, id: tool.id })),
  );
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
