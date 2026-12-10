import { MetadataRoute } from "next";
import { baseUrl } from "@/lib/site";

// AI answer-engine and training crawlers we explicitly welcome. They are
// already covered by the default "*" rule, but listing them makes the intent
// unambiguous so these engines can confidently index and cite the tools.
const aiCrawlers = [
  "GPTBot",
  "ChatGPT-User",
  "OAI-SearchBot",
  "ClaudeBot",
  "Claude-Web",
  "PerplexityBot",
  "Google-Extended",
  "Applebot-Extended",
  "cohere-ai",
  "Bytespider",
];

export default function robots(): MetadataRoute.Robots {
  // /_next/ stays crawlable: Google needs the CSS, JS and fonts to render pages.
  const disallow = ["/api/", "/private/"];

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow,
      },
      ...aiCrawlers.map((userAgent) => ({
        userAgent,
        allow: "/",
        disallow,
      })),
    ],
    // The sitemap index; it lists one child sitemap per tool category and locale.
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
