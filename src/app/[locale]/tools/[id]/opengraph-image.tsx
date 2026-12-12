import { tools } from "@/lib/tools-list";
import { createOgImage, ogImageSize, ogContentType } from "@/lib/og";

export const alt = "Buidl Now! developer tool";
export const size = ogImageSize;
export const contentType = ogContentType;

// Rendered on first request and then cached, like the tool pages (see layout.tsx).
export async function generateStaticParams() {
  return [];
}

export default async function OpenGraphImage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const tool = tools.find((item) => item.id === id);
  return createOgImage({ title: tool?.name ?? "Buidl Now!" });
}
