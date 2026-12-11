import type { Plugin } from "prettier";

// Prettier runs in the browser through its standalone build. The core and every
// language plugin are imported on first use, so they only load for the tools that
// format code, and only when the user presses Format.

export type PrettierParser = "babel" | "typescript" | "css" | "html" | "graphql";

async function loadPlugins(parser: PrettierParser): Promise<Plugin[]> {
  switch (parser) {
    case "babel":
      return Promise.all([import("prettier/plugins/babel"), import("prettier/plugins/estree")]);
    case "typescript":
      return Promise.all([import("prettier/plugins/typescript"), import("prettier/plugins/estree")]);
    case "css":
      return Promise.all([import("prettier/plugins/postcss")]);
    case "html":
      // The JavaScript and CSS plugins format the contents of <script> and <style>.
      return Promise.all([
        import("prettier/plugins/html"),
        import("prettier/plugins/babel"),
        import("prettier/plugins/estree"),
        import("prettier/plugins/postcss"),
      ]);
    case "graphql":
      return Promise.all([import("prettier/plugins/graphql")]);
  }
}

/** Formats `code` with Prettier's default style and returns it without the trailing newline. */
export async function formatWithPrettier(code: string, parser: PrettierParser): Promise<string> {
  const [{ format }, plugins] = await Promise.all([import("prettier/standalone"), loadPlugins(parser)]);
  const formatted = await format(code, { parser, plugins });
  return formatted.replace(/\n$/, "");
}

/**
 * Prettier syntax errors carry a code frame after the first line. The tools show the
 * first line, which already names the problem and its line and column.
 */
export function prettierErrorMessage(error: unknown): string | null {
  if (!(error instanceof Error) || !error.message) return null;
  return error.message.split("\n")[0].trim();
}
