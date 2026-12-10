"use client";

import { useState, useSyncExternalStore } from "react";
import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ToolConfig } from "@/types/tool";

/** Unit of a Unix timestamp, detected from its magnitude. */
export type TimestampUnit = "s" | "ms" | "us" | "ns";

/** Symbol shown in the UI for each unit. */
export const timestampUnitSymbol: Record<TimestampUnit, string> = {
  s: "s",
  ms: "ms",
  us: "µs",
  ns: "ns",
};

const NANOSECONDS_PER_UNIT: Record<TimestampUnit, bigint> = {
  s: 1_000_000_000n,
  ms: 1_000_000n,
  us: 1_000n,
  ns: 1n,
};

/** Largest time value a JavaScript Date can hold, in milliseconds (ECMA-262, Time Values). */
const MAX_DATE_MS = 8_640_000_000_000_000n;

const TIMESTAMP_PATTERN = /^([+-]?)(\d+)(?:\.(\d+))?$/;

/**
 * Picks the unit from the size of the integer part (sign ignored). Each unit
 * covers 1973-03-03 to 5138-11-16; seconds also take every smaller value, so
 * 9-digit timestamps from before September 2001, small values and negative
 * timestamps before 1970 all read as seconds.
 */
export function detectTimestampUnit(integerPart: bigint): TimestampUnit {
  const magnitude = integerPart < 0n ? -integerPart : integerPart;
  if (magnitude < 100_000_000_000n) return "s"; // < 1e11
  if (magnitude < 100_000_000_000_000n) return "ms"; // < 1e14
  if (magnitude < 100_000_000_000_000_000n) return "us"; // < 1e17
  return "ns";
}

export interface ParsedTimestamp {
  unit: TimestampUnit;
  date: Date;
}

/**
 * Parses a Unix timestamp in seconds, milliseconds, microseconds or nanoseconds
 * (optionally signed, optionally with a decimal fraction) into a Date. The math
 * runs on BigInt so 16- and 19-digit values keep every digit, and the instant
 * is floored to the millisecond a Date can show. Returns null for anything that
 * is not a number or falls outside the Date range.
 */
export function parseTimestamp(input: string): ParsedTimestamp | null {
  const match = TIMESTAMP_PATTERN.exec(input.trim());
  if (!match) return null;

  const [, sign, whole, fraction = ""] = match;
  const integerPart = BigInt(whole);
  const unit = detectTimestampUnit(integerPart);
  const perUnit = NANOSECONDS_PER_UNIT[unit];
  // A fraction is kept down to the nanosecond: 9 digits for seconds, 6 for ms, 3 for µs.
  const fractionDigits = perUnit.toString().length - 1;
  const fractionNanoseconds =
    fractionDigits > 0 && fraction
      ? BigInt(fraction.slice(0, fractionDigits).padEnd(fractionDigits, "0"))
      : 0n;

  const magnitude = integerPart * perUnit + fractionNanoseconds;
  const nanoseconds = sign === "-" ? -magnitude : magnitude;
  // Floor division toward negative infinity, so -1 µs is 23:59:59.999 on 1969-12-31.
  let milliseconds = nanoseconds / 1_000_000n;
  if (nanoseconds % 1_000_000n !== 0n && nanoseconds < 0n) milliseconds -= 1n;

  if (milliseconds > MAX_DATE_MS || milliseconds < -MAX_DATE_MS) return null;
  return { unit, date: new Date(Number(milliseconds)) };
}

function subscribeToSeconds(onTick: () => void): () => void {
  const interval = setInterval(onTick, 1000);
  return () => clearInterval(interval);
}

/** Whole seconds, so the snapshot stays the same value until the next tick. */
function currentSecond(): number {
  return Math.floor(Date.now() / 1000) * 1000;
}

export function EpochConverterTool() {
  const t = useTranslations("toolUI.epoch-converter");
  const [timestamp, setTimestamp] = useState("");
  const [humanDate, setHumanDate] = useState("");
  // A ticking clock read from an external store: null on the server and during hydration, then
  // the current second (an effect setting it on mount rendered twice and skipped the lint rule).
  const currentTime = useSyncExternalStore(subscribeToSeconds, currentSecond, () => null);

  // Manual date input
  const [year, setYear] = useState("");
  const [month, setMonth] = useState("");
  const [day, setDay] = useState("");
  const [hour, setHour] = useState("");
  const [minute, setMinute] = useState("");
  const [second, setSecond] = useState("");

  // Batch convert
  const [batchInput, setBatchInput] = useState("");
  const [batchOutput, setBatchOutput] = useState("");

  // Seconds converter
  const [seconds, setSeconds] = useState("");
  const [timeBreakdown, setTimeBreakdown] = useState("");

  // The unit the timestamp field is read in, shown next to the field.
  const detectedUnit = parseTimestamp(timestamp)?.unit ?? null;

  const timestampToDate = (ts: string) => {
    setHumanDate(parseTimestamp(ts)?.date.toISOString() ?? "");
  };

  const dateToTimestamp = (dateStr: string) => {
    if (!dateStr) {
      setTimestamp("");
      return;
    }

    try {
      const date = new Date(dateStr);
      if (isNaN(date.getTime())) {
        setTimestamp("");
        return;
      }

      setTimestamp(Math.floor(date.getTime() / 1000).toString());
    } catch (e) {
      setTimestamp("");
    }
  };

  const handleManualDateConvert = () => {
    if (!year || !month || !day) return;

    const date = new Date(
      parseInt(year),
      parseInt(month) - 1,
      parseInt(day),
      parseInt(hour || "0"),
      parseInt(minute || "0"),
      parseInt(second || "0")
    );

    if (!isNaN(date.getTime())) {
      const ts = Math.floor(date.getTime() / 1000);
      setTimestamp(ts.toString());
      setHumanDate(date.toISOString());
    }
  };

  const handleBatchConvert = () => {
    if (!batchInput) {
      setBatchOutput("");
      return;
    }

    const lines = batchInput.split("\n").filter((l) => l.trim());
    const results = lines.map((line) => {
      const parsed = parseTimestamp(line);
      return `${line} → ${parsed ? parsed.date.toISOString() : t("invalid")}`;
    });

    setBatchOutput(results.join("\n"));
  };

  const handleSecondsConvert = () => {
    if (!seconds) {
      setTimeBreakdown("");
      return;
    }

    const sec = parseInt(seconds);
    if (isNaN(sec)) {
      setTimeBreakdown("");
      return;
    }

    const days = Math.floor(sec / 86400);
    const hours = Math.floor((sec % 86400) / 3600);
    const minutes = Math.floor((sec % 3600) / 60);
    const remainingSeconds = sec % 60;

    setTimeBreakdown(
      t("timeBreakdownFormat", {
        days,
        hours,
        minutes,
        seconds: remainingSeconds,
      })
    );
  };

  // Converts the typed timestamp; on an empty field it loads the current second.
  const handleTimestampToDate = () => {
    const value = timestamp.trim() || Math.floor(Date.now() / 1000).toString();
    setTimestamp(value);
    timestampToDate(value);
  };

  const handleReset = () => {
    setTimestamp("");
    setHumanDate("");
    setYear("");
    setMonth("");
    setDay("");
    setHour("");
    setMinute("");
    setSecond("");
  };

  return (
    <div className="space-y-8">
      {/* Current Time Display */}
      <div className="p-4 bg-[var(--color-gray-0)] border border-[var(--color-gray-200)] rounded-[var(--radius-12)]">
        <div className="text-sm text-muted-foreground mb-1">
          {t("currentEpochLabel")}
        </div>
        <div className="font-mono text-lg font-bold">
          {currentTime !== null ? Math.floor(currentTime / 1000) : "-"}
        </div>
        <div className="text-xs text-muted-foreground mt-2">
          {currentTime !== null ? new Date(currentTime).toUTCString() : "-"}
        </div>
      </div>

      {/* Basic Conversion */}
      <div>
        <h3 className="text-base font-semibold mb-4">{t("basicConversionTitle")}</h3>
        <div className="space-y-4">
          <div>
            <Input
              label={t("unixTimestampLabel")}
              value={timestamp}
              onChange={(e) => {
                setTimestamp(e.target.value);
                timestampToDate(e.target.value);
              }}
              placeholder="1761665520"
              showCopy
              className="font-mono text-sm mb-2"
            />
            <Button onClick={handleTimestampToDate} className="w-full mb-2" variant="primary">
              {t("timestampToHumanDate")}
            </Button>
            <div className="flex items-start justify-between gap-3 text-xs text-muted-foreground">
              <span>{t("timestampSupportHint")}</span>
              {detectedUnit && (
                <span
                  className="shrink-0 border border-[var(--color-gray-200)] px-2 py-0.5 font-mono text-[var(--color-gray-950)]"
                >
                  {timestampUnitSymbol[detectedUnit]}
                </span>
              )}
            </div>
          </div>

          <Input
            label={t("humanDateLabel")}
            value={humanDate}
            onChange={(e) => {
              setHumanDate(e.target.value);
              dateToTimestamp(e.target.value);
            }}
            placeholder="2021-01-01T00:00:00.000Z"
            showCopy
            className="font-mono text-sm"
          />
        </div>
      </div>

      <hr className="border-border" />

      {/* Manual Date Input */}
      <div>
        <h3 className="text-base font-semibold mb-4">{t("manualDateTitle")}</h3>
        <div className="grid grid-cols-6 gap-2 mb-2">
          <div>
            <Label className="text-xs">{t("year")}</Label>
            <Input
              type="number"
              value={year}
              onChange={(e) => setYear(e.target.value)}
              placeholder="2025"
              className="text-sm"
            />
          </div>
          <div>
            <Label className="text-xs">{t("month")}</Label>
            <Input
              type="number"
              min="1"
              max="12"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              placeholder="10"
              className="text-sm"
            />
          </div>
          <div>
            <Label className="text-xs">{t("day")}</Label>
            <Input
              type="number"
              min="1"
              max="31"
              value={day}
              onChange={(e) => setDay(e.target.value)}
              placeholder="28"
              className="text-sm"
            />
          </div>
          <div>
            <Label className="text-xs">{t("hour")}</Label>
            <Input
              type="number"
              min="0"
              max="23"
              value={hour}
              onChange={(e) => setHour(e.target.value)}
              placeholder="0"
              className="text-sm"
            />
          </div>
          <div>
            <Label className="text-xs">{t("min")}</Label>
            <Input
              type="number"
              min="0"
              max="59"
              value={minute}
              onChange={(e) => setMinute(e.target.value)}
              placeholder="0"
              className="text-sm"
            />
          </div>
          <div>
            <Label className="text-xs">{t("sec")}</Label>
            <Input
              type="number"
              min="0"
              max="59"
              value={second}
              onChange={(e) => setSecond(e.target.value)}
              placeholder="0"
              className="text-sm"
            />
          </div>
        </div>
        <div className="flex gap-2">
          <Button onClick={handleManualDateConvert} className="flex-1" variant="primary">
            {t("humanDateToTimestamp")}
          </Button>
          <Button onClick={handleReset}>
            {t("reset")}
          </Button>
        </div>
      </div>

      <hr className="border-border" />

      {/* Batch Convert */}
      <div>
        <h3 className="text-base font-semibold mb-4">{t("batchConvertTitle")}</h3>
        <div className="space-y-4">
          <div>
            <Label className="mb-2 block text-sm">{t("timestampsLabel")}</Label>
            <Textarea
              value={batchInput}
              onChange={(e) => setBatchInput(e.target.value)}
              placeholder="1609459200&#10;1640995200&#10;1672531200"
              className="font-mono min-h-[100px]"
            />
          </div>
          <Button onClick={handleBatchConvert} className="w-full" variant="primary">
            {t("batchConvertButton")}
          </Button>
          {batchOutput && (
            <Textarea
              label={t("resultsLabel")}
              value={batchOutput}
              readOnly
              showCopy
              className="font-mono min-h-[100px] bg-[var(--color-gray-0)]"
            />
          )}
        </div>
      </div>

      <hr className="border-border" />

      {/* Seconds to Days/Hours/Minutes */}
      <div>
        <h3 className="text-base font-semibold mb-4">
          {t("secondsConvertTitle")}
        </h3>
        <div className="space-y-4">
          <div>
            <Input
              type="number"
              value={seconds}
              onChange={(e) => setSeconds(e.target.value)}
              placeholder="90061"
              className="font-mono text-sm"
            />
          </div>
          <Button onClick={handleSecondsConvert} className="w-full" variant="primary">
            {t("secondsConvertButton")}
          </Button>
          {timeBreakdown && (
            <Input
              label={t("timeBreakdownLabel")}
              value={timeBreakdown}
              readOnly
              showCopy
              className="font-mono text-sm bg-[var(--color-gray-0)]"
            />
          )}
        </div>
      </div>
    </div>
  );
}

export const epochConverterConfig: ToolConfig = {
  id: "epoch-converter",
  name: "Epoch Timestamp Converter",
  description: "Convert between Unix timestamps and human-readable dates",
  category: "converters",
  component: EpochConverterTool,
  sections: [
    {
      title: "What is Unix Timestamp?",
      content:
        "Unix timestamp (also known as Epoch time) is a system for describing a point in time. It is the number of seconds that have elapsed since the Unix epoch, which is 00:00:00 UTC on 1 January 1970.",
    },
    {
      title: "How does it work?",
      content: (
        <>
          <p className="text-sm mb-4">
            Timestamp to date turns the time since the epoch (January 1, 1970, UTC) into a JavaScript Date and formats it as an ISO 8601 string in UTC. Date to timestamp parses the date, takes its milliseconds since the epoch and divides by 1000 for seconds.
          </p>

          <div className="text-base font-semibold mb-2">Seconds, milliseconds, microseconds or nanoseconds</div>
          <p className="text-sm">
            The unit is detected from the size of the number: below 10^11 it is read as seconds (this includes negative and pre-2001 timestamps), below 10^14 as milliseconds, below 10^17 as microseconds, and anything larger as nanoseconds.
          </p>
        </>
      ),
    },
  ],
  examples: [
    {
      title: "Unix epoch start",
      content: "0 → 1970-01-01T00:00:00.000Z",
      type: "code",
    },
    {
      title: "Year 2000",
      content: "946684800 → 2000-01-01T00:00:00.000Z",
      type: "code",
    },
    {
      title: "Year 2024",
      content: "1704067200 → 2024-01-01T00:00:00.000Z",
      type: "code",
    },
  ],
  codeSnippet: `// No npm packages needed - pure Node.js/TypeScript

interface TimeBreakdown {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function timestampToDate(timestamp: number): string {
  // Detect the unit by magnitude: < 1e11 seconds, < 1e14 ms, < 1e17 µs, else ns.
  // (Values past Number.MAX_SAFE_INTEGER lose digits; use BigInt for exact ns.)
  const size = Math.abs(timestamp);
  const milliseconds =
    size < 1e11 ? timestamp * 1000
    : size < 1e14 ? timestamp
    : size < 1e17 ? timestamp / 1e3
    : timestamp / 1e6;

  // toISOString() throws a RangeError for dates outside the Date range.
  return new Date(Math.floor(milliseconds)).toISOString();
}

function dateToTimestamp(dateStr: string): number {
  const date = new Date(dateStr);
  return Math.floor(date.getTime() / 1000);
}

function getCurrentTimestamp(): number {
  return Math.floor(Date.now() / 1000);
}

function secondsToTimeBreakdown(seconds: number): TimeBreakdown {
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = seconds % 60;

  return { days, hours, minutes, seconds: remainingSeconds };
}

function batchConvertTimestamps(timestamps: number[]): string[] {
  return timestamps.map(ts => {
    try {
      return \`\${ts} → \${timestampToDate(ts)}\`;
    } catch (e) {
      return \`\${ts} → Invalid\`;
    }
  });
}

// Example usage
console.log('=== Timestamp to Date ===');
const timestamp = 1704067200;
console.log(\`\${timestamp} → \${timestampToDate(timestamp)}\`);

console.log('\\n=== Date to Timestamp ===');
const isoDate = '2024-01-01T00:00:00.000Z';
console.log(\`\${isoDate} → \${dateToTimestamp(isoDate)}\`);

console.log('\\n=== Current Timestamp ===');
console.log(\`Current: \${getCurrentTimestamp()}\`);

console.log('\\n=== Seconds Breakdown ===');
const breakdown = secondsToTimeBreakdown(90061);
console.log(\`90061 seconds = \${breakdown.days}d \${breakdown.hours}h \${breakdown.minutes}m \${breakdown.seconds}s\`);

console.log('\\n=== Batch Convert ===');
const timestamps = [1609459200, 1640995200, 1672531200];
const results = batchConvertTimestamps(timestamps);
results.forEach(result => console.log(result));

// Output:
// === Timestamp to Date ===
// 1704067200 → 2024-01-01T00:00:00.000Z
//
// === Date to Timestamp ===
// 2024-01-01T00:00:00.000Z → 1704067200
//
// === Current Timestamp ===
// Current: (the current Unix time in seconds)
//
// === Seconds Breakdown ===
// 90061 seconds = 1d 1h 1m 1s
//
// === Batch Convert ===
// 1609459200 → 2021-01-01T00:00:00.000Z
// 1640995200 → 2022-01-01T00:00:00.000Z
// 1672531200 → 2023-01-01T00:00:00.000Z`,
  references: [
    {
      title: "Unix time - Wikipedia",
      url: "https://en.wikipedia.org/wiki/Unix_time",
    },
    {
      title: "ISO 8601 Date Format",
      url: "https://en.wikipedia.org/wiki/ISO_8601",
    },
  ],
};
