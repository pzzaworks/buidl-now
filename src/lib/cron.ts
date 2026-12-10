import { CronExpressionParser, type CronExpressionOptions } from "cron-parser";

// Cron parsing (cron-parser 5) and a plain-language description of the result,
// shared by the Cron Expression Parser and Crontab Guru tools.

/** Message keys the plain-language description uses (toolUI.cron-parser and toolUI.crontab-guru both carry them). */
export type CronDescriptionKey =
  | "descMidnightDaily"
  | "descHourlyStart"
  | "descEveryMinute"
  | "descEveryNMinutes"
  | "partEveryNMinutes"
  | "partAtMinute"
  | "partEveryNHours"
  | "partAtHour"
  | "partOnDayOfMonth"
  | "partInMonth"
  | "partInMonthNum"
  | "partInMonths"
  | "partOnDay"
  | "partOnDayOfWeek"
  | "partOnWeekdays"
  | "descFallback";

export type CronDescriptionTranslator = (
  key: CronDescriptionKey,
  values?: Record<string, string>,
) => string;

export interface ParsedCron {
  /** The next run times as ISO 8601 UTC strings. */
  runs: string[];
  /**
   * The expression as cron-parser normalized it: always 6 fields (second first),
   * macros such as @daily expanded, names (MON, JAN) turned into numbers, 7 for
   * Sunday turned into 0, and start/step forms such as 5/15 expanded to lists.
   */
  normalized: string;
}

/**
 * Parse an expression with cron-parser and list its next `count` run times.
 * Without `options.tz` the schedule is evaluated in the local time zone of the
 * runtime (the browser on the page); the times are always returned in UTC.
 * Throws the library's error for an invalid expression.
 */
export function parseCron(
  expression: string,
  count: number,
  options: CronExpressionOptions = {},
): ParsedCron {
  const interval = CronExpressionParser.parse(expression.trim(), options);
  const runs = interval.take(count).map((date) => date.toDate().toISOString());
  return { runs, normalized: interval.stringify(true) };
}

const isWildcard = (field: string) => field === "*" || field === "?";
// Plain numbers, ranges and lists of them: 5, 1-5, 1,15, 9-12,14
const NUMERIC_LIST = /^\d+(-\d+)?(,\d+(-\d+)?)*$/;
const SINGLE_NUMBER = /^\d+$/;
const EVERY_STEP = /^\*\/(\d+)$/;

/**
 * Describe a normalized 6-field expression (see `ParsedCron.normalized`) in
 * plain language. Shapes the catalog has no sentence for (a non-zero seconds
 * field, every minute inside a restricted window, L, #, range steps such as
 * 0-20/2, steps on day or month fields, and day-of-month combined with
 * day-of-week, which cron treats as OR) get the neutral fallback sentence
 * instead of a misleading one.
 */
export function describeCron(
  normalized: string,
  t: CronDescriptionTranslator,
  locale: string,
): string {
  const fallback = t("descFallback");
  const fields = normalized.trim().split(/\s+/);
  if (fields.length !== 6) {
    return fallback;
  }
  const [second, minute, hour, dayOfMonth, month, dayOfWeek] = fields;

  // The catalog only has minute-level sentences, so the run must be at second 0.
  if (second !== "0") {
    return fallback;
  }

  const restOpen =
    isWildcard(dayOfMonth) && isWildcard(month) && isWildcard(dayOfWeek);

  if (isWildcard(minute)) {
    // "* 9 * * *" runs every minute of hour 9, which no catalog sentence says.
    return isWildcard(hour) && restOpen ? t("descEveryMinute") : fallback;
  }
  if (restOpen && minute === "0" && hour === "0") {
    return t("descMidnightDaily");
  }
  if (restOpen && minute === "0" && isWildcard(hour)) {
    return t("descHourlyStart");
  }
  const minuteStep = EVERY_STEP.exec(minute);
  if (restOpen && minuteStep && isWildcard(hour)) {
    return t("descEveryNMinutes", { step: minuteStep[1] });
  }

  // Cron runs when either day field matches, so "on day 1, on Monday" would be wrong.
  if (!isWildcard(dayOfMonth) && !isWildcard(dayOfWeek)) {
    return fallback;
  }

  const parts: string[] = [];

  if (minuteStep) {
    parts.push(t("partEveryNMinutes", { step: minuteStep[1] }));
  } else if (NUMERIC_LIST.test(minute)) {
    parts.push(t("partAtMinute", { minute }));
  } else {
    return fallback;
  }

  if (!isWildcard(hour)) {
    const hourStep = EVERY_STEP.exec(hour);
    if (hourStep) {
      parts.push(t("partEveryNHours", { step: hourStep[1] }));
    } else if (NUMERIC_LIST.test(hour)) {
      parts.push(t("partAtHour", { hour }));
    } else {
      return fallback;
    }
  }

  if (!isWildcard(dayOfMonth)) {
    if (!NUMERIC_LIST.test(dayOfMonth)) {
      return fallback;
    }
    parts.push(t("partOnDayOfMonth", { day: dayOfMonth }));
  }

  if (!isWildcard(month)) {
    if (SINGLE_NUMBER.test(month)) {
      const monthNumber = Number(month);
      const monthName = new Intl.DateTimeFormat(locale, { month: "long", timeZone: "UTC" }).format(
        new Date(Date.UTC(2000, monthNumber - 1, 1)),
      );
      parts.push(t("partInMonth", { month: monthName }));
    } else if (NUMERIC_LIST.test(month)) {
      parts.push(t("partInMonths", { months: month }));
    } else {
      return fallback;
    }
  }

  if (!isWildcard(dayOfWeek)) {
    if (SINGLE_NUMBER.test(dayOfWeek)) {
      // cron-parser normalizes 7 to 0; 2000-01-02 is a Sunday, so day n is 2 + n.
      const dayName = new Intl.DateTimeFormat(locale, { weekday: "long", timeZone: "UTC" }).format(
        new Date(Date.UTC(2000, 0, 2 + (Number(dayOfWeek) % 7))),
      );
      parts.push(t("partOnDay", { day: dayName }));
    } else if (NUMERIC_LIST.test(dayOfWeek)) {
      parts.push(t("partOnWeekdays", { days: dayOfWeek }));
    } else {
      return fallback;
    }
  }

  return parts.join(", ");
}

