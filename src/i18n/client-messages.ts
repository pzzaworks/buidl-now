// Which parts of a locale's message catalog reach the browser.
//
// A full catalog is ~200 KB (every tool's UI strings and story copy). Passing it
// whole to NextIntlClientProvider serialized all of it into every page's HTML.
// Client components only need the page chrome, each tool's name and description
// (the Tool Finder lists every tool), and the strings of the one tool on screen;
// the strings of any other tool are fetched when it is opened
// (src/app/api/tool-messages/[locale]/[id]/route.ts).

/** A message catalog subtree: strings, nested namespaces and raw arrays (story rows, FAQ items). */
export type MessageValue = string | MessageTree | MessageValue[];
export interface MessageTree {
  [key: string]: MessageValue;
}

// A type alias, not an interface, so a row also counts as a MessageTree.
export type ToolStoryRow = {
  title: string;
  body: string;
};

/** The strings one tool needs on the client: its UI namespace and its story rows. */
export interface ToolMessages {
  ui: MessageTree;
  story: ToolStoryRow[];
}

// Namespaces read by client components (the home/tool page, footer, language
// switcher). Server-only namespaces (metadata, seo, notFound) stay on the server.
const clientNamespaces = [
  "nav",
  "languageSwitcher",
  "home",
  "categories",
  "categoryKinds",
  "faq",
  "code",
] as const;

export function isMessageTree(value: unknown): value is MessageTree {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isStoryRow(value: unknown): value is ToolStoryRow {
  return (
    isMessageTree(value) &&
    typeof value.title === "string" &&
    typeof value.body === "string"
  );
}

export function isToolMessages(value: unknown): value is ToolMessages {
  return (
    isMessageTree(value) &&
    isMessageTree(value.ui) &&
    Array.isArray(value.story) &&
    value.story.every(isStoryRow)
  );
}

function childTree(tree: MessageTree, key: string): MessageTree | undefined {
  const value = tree[key];
  return isMessageTree(value) ? value : undefined;
}

/**
 * One tool's client strings, or undefined when `messages` does not hold them.
 * A picked client subset holds only the name and description of most tools, so
 * the UI strings or the story decide whether this tool's strings are present.
 */
export function pickToolMessages(
  messages: MessageTree,
  toolId: string,
): ToolMessages | undefined {
  const meta = childTree(messages, "toolMeta");
  const ui = childTree(messages, "toolUI");
  const toolMeta = meta ? childTree(meta, toolId) : undefined;
  const toolUi = ui ? childTree(ui, toolId) : undefined;
  const story = toolMeta?.story;
  if (!toolUi && !Array.isArray(story)) {
    return undefined;
  }
  return {
    ui: toolUi ?? {},
    story: Array.isArray(story) ? story.filter(isStoryRow) : [],
  };
}

/**
 * The catalog subset for NextIntlClientProvider: the chrome namespaces, the name
 * and description of every tool, and the full strings of `toolId` only.
 */
export function pickClientMessages(
  messages: MessageTree,
  toolId: string,
): MessageTree {
  const picked: MessageTree = {};
  for (const namespace of clientNamespaces) {
    const value = messages[namespace];
    if (value !== undefined) {
      picked[namespace] = value;
    }
  }

  const toolMeta: MessageTree = {};
  for (const [id, entry] of Object.entries(childTree(messages, "toolMeta") ?? {})) {
    if (!isMessageTree(entry)) continue;
    const summary: MessageTree = {};
    if (typeof entry.name === "string") summary.name = entry.name;
    if (typeof entry.description === "string") summary.description = entry.description;
    toolMeta[id] = summary;
  }

  const tool = pickToolMessages(messages, toolId);
  if (tool) {
    toolMeta[toolId] = { ...childTree(toolMeta, toolId), story: tool.story };
    picked.toolUI = { [toolId]: tool.ui };
  }
  picked.toolMeta = toolMeta;
  return picked;
}

/** `messages` with another tool's strings added, for a provider around that tool. */
export function withToolMessages(
  messages: MessageTree,
  toolId: string,
  tool: ToolMessages,
): MessageTree {
  const toolMeta = childTree(messages, "toolMeta") ?? {};
  const toolUi = childTree(messages, "toolUI") ?? {};
  return {
    ...messages,
    toolMeta: {
      ...toolMeta,
      [toolId]: { ...childTree(toolMeta, toolId), story: tool.story },
    },
    toolUI: { ...toolUi, [toolId]: tool.ui },
  };
}
