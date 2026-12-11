"use client";

import { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { CronExpressionParser } from "cron-parser";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { ToolConfig } from "@/types/tool";
import { describeCron, parseCron, type CronDescriptionTranslator } from "@/lib/cron";

// The standard crontab macros (vixie cron); @reboot has no schedule to show.
const MACRO = /^@(yearly|annually|monthly|weekly|daily|hourly)$/i;

// A day field that allows every day: "*", or "?" (a cron-parser extension).
const ANY_DAY = /^[*?]$/;
// Days a "both fields must match" schedule may skip before giving up: one
// 28-year calendar cycle, after which every date/weekday pairing has occurred.
const MAX_SKIPPED_DAYS = 28 * 366;

/**
 * How cron combines the two day fields when both are set:
 * - "either": a day runs when the day of month or the day of week matches.
 * - "both": a day runs only when both match, because one field starts with `*`.
 */
export type CrontabDayRule = "either" | "both";

export interface CrontabResult {
  /** Plain-language description (see describeCron). */
  description: string;
  /**
   * The five fields as they take effect: names turned into numbers, macros
   * expanded, and a day field that no longer restricts anything shown as `*`.
   */
  fields: [string, string, string, string, string];
  /** The next runs as ISO 8601 UTC strings. */
  runs: string[];
  /** Set when both day fields were given, so the user can see how they combine. */
  dayRule: CrontabDayRule | null;
}

export class CrontabFieldCountError extends Error {}

/**
 * Lists runs of a schedule whose day of month and day of week must both match.
 * cron-parser only knows the "either" rule, so the schedule is evaluated with
 * the day-of-month field alone and days with another weekday are skipped.
 */
function takeRunsOnBothDays(
  minute: string,
  hour: string,
  dayOfMonth: string,
  month: string,
  dayOfWeek: string,
  count: number,
): string[] {
  const weekdays = new Set(
    CronExpressionParser.parse(`0 0 * * ${dayOfWeek}`)
      // 7 is Sunday like 0; "L" cannot occur here, as L and # skip this path.
      .fields.dayOfWeek.values.flatMap((day) => (day === "L" ? [] : [day % 7])),
  );
  const expression = `${minute} ${hour} ${dayOfMonth} ${month} *`;
  const runs: string[] = [];
  let interval = CronExpressionParser.parse(expression);
  let skipped = 0;
  while (runs.length < count && skipped < MAX_SKIPPED_DAYS) {
    const run = interval.next().toDate();
    if (weekdays.has(run.getDay())) {
      runs.push(run.toISOString());
      continue;
    }
    // Restart just before the next local midnight instead of walking through
    // every remaining run of a day that cannot match.
    skipped += 1;
    const nextDay = new Date(run.getFullYear(), run.getMonth(), run.getDate() + 1);
    interval = CronExpressionParser.parse(expression, { currentDate: new Date(nextDay.getTime() - 1000) });
  }
  return runs;
}

/**
 * Parses a crontab schedule: exactly five fields or a standard macro. Parsing
 * and run times come from cron-parser, evaluated in the runtime's local time
 * zone and listed in UTC, with the day fields combined the way Vixie cron and
 * cronie do it (crontab(5)): when both are set, a day runs if either matches,
 * unless one of them starts with `*` (such as `*\/2`), in which case both must.
 * cron-parser treats only a bare `*` as unrestricted, so the fields are
 * rewritten to an equivalent schedule before it sees them.
 */
export function parseCrontab(
  expression: string,
  count: number,
  t: CronDescriptionTranslator,
  locale: string,
): CrontabResult {
  const trimmed = expression.trim();
  const isMacro = MACRO.test(trimmed);
  if (!isMacro && trimmed.split(/\s+/).length !== 5) {
    throw new CrontabFieldCountError();
  }
  const source = isMacro ? trimmed.toLowerCase() : trimmed;
  // Validates the expression and normalizes it (names to numbers, full ranges to *).
  const { normalized } = parseCron(source, 1);
  // cron-parser normalizes to six fields with seconds first; crontab has no seconds field.
  const [, minute, hour, dayOfMonth, month, dayOfWeek] = normalized.split(" ");
  // The macros never set both day fields, so their normalized form is enough.
  const [, , rawDayOfMonth, , rawDayOfWeek] = isMacro ? normalized.split(" ").slice(1) : source.split(/\s+/);

  let days: [string, string] = [dayOfMonth, dayOfWeek];
  let dayRule: CrontabDayRule | null = null;
  let bothMustMatch = false;
  const extension = /[L#]/.test(dayOfMonth + dayOfWeek);
  if (!ANY_DAY.test(rawDayOfMonth) && !ANY_DAY.test(rawDayOfWeek)) {
    const startsWithStar = rawDayOfMonth.startsWith("*") || rawDayOfWeek.startsWith("*");
    dayRule = startsWithStar && !extension ? "both" : "either";
    // L and # are cron-parser extensions that real crontabs lack; leave them to cron-parser.
    if (!extension) {
      const domAny = ANY_DAY.test(dayOfMonth);
      const dowAny = ANY_DAY.test(dayOfWeek);
      if (dayRule === "either" && (domAny || dowAny)) {
        // One field already matches every day, so either-or runs every day.
        days = ["*", "*"];
      } else if (dayRule === "both" && (domAny || dowAny)) {
        // A field that matches every day adds nothing to both-must-match.
        days = [domAny ? "*" : dayOfMonth, dowAny ? "*" : dayOfWeek];
      } else {
        bothMustMatch = dayRule === "both";
      }
    }
  }

  const [effectiveDayOfMonth, effectiveDayOfWeek] = days;
  const fields: CrontabResult["fields"] = [minute, hour, effectiveDayOfMonth, month, effectiveDayOfWeek];
  const runs = bothMustMatch
    ? takeRunsOnBothDays(minute, hour, effectiveDayOfMonth, month, effectiveDayOfWeek, count)
    : parseCron(fields.join(" "), count).runs;
  return {
    // describeCron gives the neutral fallback whenever both day fields are still set.
    description: describeCron(`0 ${fields.join(" ")}`, t, locale),
    fields,
    runs,
    dayRule,
  };
}

const COMMON_EXPRESSIONS = [
  "* * * * *",
  "*/5 * * * *",
  "*/15 * * * *",
  "0 * * * *",
  "0 */2 * * *",
  "0 0 * * *",
  "0 9 * * *",
  "0 9 * * 1-5",
  "0 0 * * 0",
  "0 0 1 * *",
  "0 0 1 1 *",
  "30 4 1,15 * *",
];

export function CrontabGuruTool() {
  const t = useTranslations("toolUI.crontab-guru");
  const locale = useLocale();
  const [input, setInput] = useState("");
  const [parsed, setParsed] = useState<CrontabResult | null>(null);
  const [error, setError] = useState("");

  const translate: CronDescriptionTranslator = (key, values) => t(key, values);

  // The example labels are the same descriptions the parser gives, in this locale.
  const examples = useMemo(
    () =>
      COMMON_EXPRESSIONS.map((expression) => ({
        expression,
        description: parseCrontab(expression, 1, (key, values) => t(key, values), locale).description,
      })),
    [t, locale],
  );

  const parse = (expression: string) => {
    setError("");
    setParsed(null);
    if (!expression.trim()) return;
    try {
      setParsed(parseCrontab(expression, 5, translate, locale));
    } catch (e) {
      setError(
        e instanceof CrontabFieldCountError
          ? t("errorFieldCount")
          : e instanceof Error
            ? e.message
            : t("errorInvalid"),
      );
    }
  };

  const handleExampleClick = (expression: string) => {
    setInput(expression);
    parse(expression);
  };

  const handleReset = () => {
    setInput("");
    setParsed(null);
    setError("");
  };

  const fieldLabels = [t("minute"), t("hour"), t("dayMonth"), t("month"), t("dayWeek")];

  return (
    <div className="space-y-6">
      {/* Input */}
      <div>
        <Input
          label={t("cronLabel")}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyUp={(e) => e.key === "Enter" && parse(input)}
          placeholder="* * * * *"
          className="font-mono text-sm"
        />
        <div className="text-xs text-muted-foreground mt-1">
          {t("formatHelp")}
        </div>
      </div>

      {/* Buttons */}
      <div className="flex gap-2">
        <Button onClick={() => parse(input)} variant="primary" className="flex-1">
          {t("parse")}
        </Button>
        <Button onClick={handleReset}>{t("reset")}</Button>
      </div>

      {/* Error */}
      {error && (
        <div className="p-3 rounded-[12px] border bg-[var(--color-red-50)] border-red-500/30 text-[var(--color-red-500)]">
          <div className="text-sm font-medium">{error}</div>
        </div>
      )}

      {/* Results */}
      {parsed && (
        <div className="space-y-4">
          {/* Description */}
          <div className="p-4 bg-[var(--color-green-50)] border border-green-500/30 rounded-[12px]">
            <div className="text-sm font-semibold text-[var(--color-green-500)]">{parsed.description}</div>
            {parsed.dayRule && (
              <div className="text-xs text-muted-foreground mt-2">
                {parsed.dayRule === "both" ? t("dayRuleBoth") : t("dayRuleEither")}
              </div>
            )}
          </div>

          {/* Fields Breakdown */}
          <div className="p-4 bg-[var(--color-gray-0)] border border-border rounded-[12px]">
            <div className="text-sm font-semibold mb-3">{t("fieldBreakdown")}</div>
            <div className="grid grid-cols-5 gap-2 text-center text-xs">
              {parsed.fields.map((value, index) => (
                <div key={fieldLabels[index]}>
                  <div className="font-mono text-lg break-all">{value}</div>
                  <div className="text-muted-foreground">{fieldLabels[index]}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Next 5 Runs */}
          <div className="p-4 bg-[var(--color-gray-0)] border border-border rounded-[12px]">
            <div className="text-sm font-semibold mb-3">{t("nextRuns")}</div>
            <div className="space-y-2">
              {parsed.runs.map((run, index) => (
                <div key={run} className="flex justify-between text-sm font-mono">
                  <span className="text-muted-foreground">{index + 1}.</span>
                  <span>{run}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* The fuller tool */}
      <div className="text-sm">
        {t("fullerToolText")}{" "}
        <Link href="/tools/cron-parser" className="underline">
          {t("fullerToolLink")}
        </Link>
      </div>

      {/* Common Examples */}
      <div className="p-4 bg-[var(--color-gray-0)] border border-border rounded-[12px]">
        <div className="text-sm font-semibold mb-3">{t("commonExpressions")}</div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {examples.map(({ expression, description }) => (
            <button
              key={expression}
              type="button"
              onClick={() => handleExampleClick(expression)}
              className="text-left p-2 bg-[var(--color-gray-50)] hover:bg-[var(--color-gray-100)] rounded cursor-pointer transition-colors"
            >
              <div className="font-mono text-xs">{expression}</div>
              <div className="text-xs text-muted-foreground">{description}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Quick Reference */}
      <div className="p-4 bg-[var(--color-gray-0)] border border-border rounded-[12px]">
        <div className="text-sm font-semibold mb-3">{t("quickReference")}</div>
        <div className="text-xs space-y-2">
          <div className="grid grid-cols-2 gap-2">
            <div><code className="font-mono">*</code> {t("anyValue")}</div>
            <div><code className="font-mono">,</code> {t("listSeparator")}</div>
            <div><code className="font-mono">-</code> {t("rangeOfValues")}</div>
            <div><code className="font-mono">/</code> {t("stepValues")}</div>
          </div>
          <div className="mt-2 text-muted-foreground">
            {t("dayOfWeekNote")}
          </div>
        </div>
      </div>
    </div>
  );
}

export const crontabGuruConfig: ToolConfig = {
  id: "crontab-guru",
  name: "Crontab Guru",
  description: "Parse and explain cron expressions with next execution times",
  category: "utilities",
  component: CrontabGuruTool,
  sections: [
    {
      title: "What is Cron?",
      content:
        "Cron is a time-based job scheduler in Unix-like operating systems. Users can schedule jobs (commands or scripts) to run at specific times, dates, or intervals. The cron expression syntax is used to define these schedules.",
    },
    {
      title: "How does it work?",
      content: (
        <>
          <div className="text-base font-semibold mb-2">Cron Expression Format</div>
          <p className="text-sm mb-4">
            A standard cron expression has 5 fields: minute (0-59), hour (0-23), day of month (1-31), month (1-12), and day of week (0-6, where 0 is Sunday).
          </p>

          <div className="text-base font-semibold mb-2">Special Characters</div>
          <ul className="list-disc list-inside space-y-1 text-sm mb-4">
            <li><code className="font-mono">*</code> - matches any value</li>
            <li><code className="font-mono">,</code> - separates multiple values (1,3,5)</li>
            <li><code className="font-mono">-</code> - defines a range (1-5)</li>
            <li><code className="font-mono">/</code> - defines step values (*/5 = every 5)</li>
          </ul>

          <div className="text-base font-semibold mb-2">Named Values</div>
          <p className="text-sm">
            Months can use names (JAN-DEC) and days can use names (SUN-SAT) instead of numbers.
          </p>
        </>
      ),
    },
  ],
  examples: [
    {
      title: "Every 5 minutes",
      content: "*/5 * * * *",
      type: "code",
    },
    {
      title: "Every day at 9 AM",
      content: "0 9 * * *",
      type: "code",
    },
    {
      title: "Every Monday at 8:30 AM",
      content: "30 8 * * 1",
      type: "code",
    },
  ],
  codeSnippet: `// npm install cron-parser
import { CronExpressionParser } from 'cron-parser';

// A crontab line has 5 fields: minute hour day-of-month month day-of-week.
const expression = '30 8 * * 1';

// Evaluated in the local time zone unless you pass { tz: 'UTC' } or another zone.
const interval = CronExpressionParser.parse(expression);

for (const date of interval.take(5)) {
  console.log(date.toDate().toISOString());
}

// The normalized form: seconds first, names and 7 (Sunday) turned into numbers.
console.log(interval.stringify(true)); // "0 30 8 * * 1"`,
  references: [
    {
      title: "Cron - Wikipedia",
      url: "https://en.wikipedia.org/wiki/Cron",
    },
    {
      title: "Crontab Guru - The cron schedule expression editor",
      url: "https://crontab.guru/",
    },
  ],
};
