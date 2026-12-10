import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every run time below comes from cron-parser 5.4 and is asserted in
// src/tools/__tests__/cron-parser.test.tsx (start 2026-01-15T10:07:00Z, tz UTC).
const exampleRows = [
  ["*/5 * * * *", "Every 5 minutes", "10:10, 10:15, 10:20 on Jan 15"],
  ["30 3 * * *", "Daily at 03:30", "Jan 16, 17, 18 at 03:30"],
  ["0 9 * * 1-5", "Weekdays at 09:00", "Fri Jan 16, Mon Jan 19, Tue Jan 20 at 09:00"],
  ["0 0 1 * *", "Midnight on the 1st of every month", "Feb 1, Mar 1, Apr 1 at 00:00"],
  ["0 */6 * * *", "Every 6 hours, on the hour", "Jan 15 12:00, Jan 15 18:00, Jan 16 00:00"],
  ["*/15 9-17 * * 1-5", "Every 15 minutes, 09:00 to 17:45, weekdays", "10:15, 10:30, 10:45 on Jan 15"],
  ["0 0 1,15 * *", "Midnight on the 1st and 15th", "Feb 1, Feb 15, Mar 1"],
  ["0 12 * * SUN", "Sundays at noon", "Jan 18, Jan 25, Feb 1 at 12:00"],
  ["0 0 L * *", "Midnight on the last day of the month", "Jan 31, Feb 28, Mar 31"],
  ["0 0 * * 5L", "Midnight on the last Friday of the month", "Jan 30, Feb 27, Mar 27"],
  ["0 0 * * 1#1", "Midnight on the first Monday of the month", "Feb 2, Mar 2, Apr 6"],
  ["@weekly", "Sundays at midnight", "Jan 18, Jan 25, Feb 1"],
].map(([expression, meaning, runs]) => [<C key="expr">{expression}</C>, meaning, runs]);

export const guide: ToolGuide = {
  heading: "Cron expression parser",
  features: [
    "Plain-language description of a cron expression",
    "Next 1 to 20 run times in ISO 8601 UTC",
    "5-field and 6-field (seconds) expressions",
    "Ranges, lists, steps, L, #, H and @daily style macros",
    "One-click presets for common schedules",
  ],
  body: (
    <>
      <Section title="Parse a cron expression">
        <P>
          Type or paste an expression such as <C>*/5 * * * *</C>, choose how many upcoming runs
          you want (1 to 20) and press <strong>Parse Expression</strong>. You get a one-line
          description of the schedule and the next run times as ISO 8601 timestamps in UTC, ready
          to copy. An invalid expression shows the parser&apos;s error instead, for example{" "}
          <C>Constraint error, got value 60 expected range 0-59</C>.
        </P>
        <P>
          The schedule is computed with the open source{" "}
          <Ext href="https://www.npmjs.com/package/cron-parser">cron-parser</Ext> library (version
          5.4) in your browser, in your browser&apos;s local time zone, and then printed in UTC.
          The expression is not sent to a server or stored by the tool. The description covers
          minutes, hours, days, months and weekdays; for shapes it has no sentence for (a seconds
          value other than 0, <C>L</C>, <C>#</C> or both day fields set) it says &quot;Runs
          according to schedule&quot; and the run list is the source of truth. To{" "}
          <ToolLink id="cron-generator">build a cron expression visually</ToolLink>, use the
          generator, then paste the result here.
        </P>
      </Section>

      <Section title="Cron syntax cheat sheet">
        <P>
          A standard expression has five fields separated by spaces. If you give six, the first
          one is seconds.
        </P>
        <Table
          head={["Field", "Allowed values", "Notes"]}
          rows={[
            ["Second (optional, 6-field only)", "0-59", "First field when there are six"],
            ["Minute", "0-59", ""],
            ["Hour", "0-23", "24-hour clock"],
            ["Day of month", "1-31", <>Also <C>L</C></>],
            ["Month", "1-12", <><C>JAN</C>-<C>DEC</C> also work</>],
            ["Day of week", "0-7", <>0 and 7 are Sunday; <C>SUN</C>-<C>SAT</C> also work</>],
          ]}
        />
        <Table
          head={["Syntax", "Meaning", "Example"]}
          rows={[
            [<C key="c">*</C>, "Any value", <><C>* * * * *</C> every minute</>],
            [<C key="c">?</C>, "Any value (alias of *)", <><C>0 0 ? * MON</C></>],
            [<C key="c">,</C>, "List", <><C>0 0 1,15 * *</C> on the 1st and 15th</>],
            [<C key="c">-</C>, "Range", <><C>0 9 * * 1-5</C> Monday to Friday</>],
            [<C key="c">/</C>, "Step", <><C>*/5</C> every 5th value; <C>5/15</C> means 5, 20, 35, 50</>],
            [<C key="c">L</C>, "Last", <><C>L</C> in day of month is the last day; <C>5L</C> in day of week is the last Friday</>],
            [<C key="c">#</C>, "Nth weekday of the month", <><C>1#1</C> first Monday, <C>2#3</C> third Tuesday</>],
            [<C key="c">H</C>, "A value picked for you", <><C>H 3 * * *</C> runs once in hour 3; here the minute is random on each parse</>],
          ]}
        />
        <P>
          Macros: <C>@yearly</C> (same as <C>@annually</C>), <C>@monthly</C>, <C>@weekly</C>,{" "}
          <C>@daily</C>, <C>@hourly</C>, plus <C>@minutely</C>, <C>@secondly</C>,{" "}
          <C>@weekdays</C> and <C>@weekends</C>. They must be lowercase. <C>@reboot</C>,{" "}
          <C>@midnight</C> and the Quartz <C>W</C> (nearest weekday) are not supported and return
          an error.
        </P>
      </Section>

      <Section title="Common cron examples">
        <P>
          The next three runs of each expression, counted from 2026-01-15 10:07 UTC (a Thursday)
          with the time zone set to UTC. Click a preset in the tool or paste any row to check it
          against your own clock.
        </P>
        <Table head={["Expression", "Meaning", "Next 3 runs (UTC)"]} rows={exampleRows} />
        <P>
          One trap: when both day of month and day of week are set, cron runs when{" "}
          <em>either</em> matches. <C>0 0 1-7 * 1</C> is not &quot;the first Monday&quot;; it
          fires on every Monday and on each of days 1 to 7 (Jan 19, Jan 26, Feb 1, Feb 2). Use{" "}
          <C>0 0 * * 1#1</C> for the first Monday.
        </P>
      </Section>

      <Section title="5-field vs 6-field (seconds) vs Quartz">
        <List>
          <Item>
            <strong>Unix cron (5 fields)</strong>: minute, hour, day of month, month, day of week.
            This is what crontab files use, and the smallest unit is one minute.
          </Item>
          <Item>
            <strong>6 fields with seconds first</strong>: used by cron-parser and several other
            JavaScript schedulers. <C>0 30 9 * * *</C> is 09:30:00 every day, and{" "}
            <C>*/10 * * * * *</C> runs every 10 seconds (10:07:10, 10:07:20, 10:07:30).
          </Item>
          <Item>
            <strong>
              <Ext href="https://www.quartz-scheduler.org/documentation/quartz-2.3.0/tutorials/crontrigger.html">
                Quartz
              </Ext>
            </strong>{" "}
            (Java): 6 or 7 fields, seconds first and an optional year last. One of the two day
            fields must be <C>?</C>, and day of week runs 1-7 with 1 as Sunday.
          </Item>
        </List>
        <P>
          This parser reads Unix numbering, so a pasted Quartz expression can mean something
          else: Quartz <C>0 0 12 ? * 2</C> is Monday noon, but here day 2 is Tuesday. A 7-field
          expression with a year is rejected with &quot;too many fields&quot;. Before you copy a
          schedule between systems, check which dialect the target uses.
        </P>
      </Section>

      <Section title="Time zones and DST">
        <P>
          A cron daemon evaluates the expression in its own time zone, which on many servers and
          hosted schedulers is UTC. <C>0 9 * * *</C> on a UTC machine runs at 09:00 UTC, which is
          04:00 in New York in winter. This tool evaluates the expression in your browser&apos;s
          time zone and prints UTC, so on a laptop set to Berlin in January, <C>0 9 * * *</C>{" "}
          lists <C>08:00:00.000Z</C>. If your server runs in UTC, read the hour part of the
          output as the hour the job will run there only when your own clock is also UTC.
        </P>
        <P>
          Daylight saving time moves local schedules against UTC. With the time zone set to{" "}
          <C>America/New_York</C>, <C>0 9 * * *</C> runs at 14:00Z until 7 March 2026 and at 13:00Z
          from 8 March. On that night 02:30 does not exist, and cron-parser runs{" "}
          <C>30 2 * * *</C> at 03:30 local time instead; on 1 November 2026, when 01:30 happens
          twice, it runs <C>30 1 * * *</C> only once. Other cron implementations handle these
          hours differently, so keep jobs out of the 01:00 to 03:00 window or schedule in UTC. To
          compare runs with logs, you can{" "}
          <ToolLink id="epoch-converter">convert run times to Unix timestamps</ToolLink>.
        </P>
      </Section>

      <Section title="Parse cron in code">
        <P>
          The same library runs in Node.js. Pass <C>tz</C> to pin the time zone and{" "}
          <C>currentDate</C> to start counting from a fixed moment:
        </P>
        <Pre label="JavaScript (npm install cron-parser)">{`
import { CronExpressionParser } from "cron-parser";

const interval = CronExpressionParser.parse("*/15 9-17 * * 1-5", {
  currentDate: "2026-01-15T10:07:00Z",
  tz: "UTC",
});

for (const date of interval.take(3)) {
  console.log(date.toDate().toISOString());
}
// 2026-01-15T10:15:00.000Z
// 2026-01-15T10:30:00.000Z
// 2026-01-15T10:45:00.000Z
`}</Pre>
        <P>
          In Python, <Ext href="https://pypi.org/project/croniter/">croniter</Ext> does the same
          job:
        </P>
        <Pre label="Python (pip install croniter)">{`
from datetime import datetime, timezone
from croniter import croniter

base = datetime(2026, 1, 15, 10, 7, tzinfo=timezone.utc)
schedule = croniter("*/15 9-17 * * 1-5", base)

for _ in range(3):
    print(schedule.get_next(datetime).isoformat())
`}</Pre>
        <P>
          A <C>try</C>/<C>catch</C> around <C>CronExpressionParser.parse</C> doubles as a
          validator: it throws on out-of-range values, unknown characters and more than six
          fields. Background on the format is on{" "}
          <Ext href="https://en.wikipedia.org/wiki/Cron">Wikipedia</Ext>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "How do I read a cron expression?",
      answer:
        "Read the five fields left to right: minute, hour, day of month, month and day of week. A star means any value, so 30 3 * * * is minute 30 of hour 3 on every day, that is 03:30 daily. If there are six fields, the first one is seconds.",
    },
    {
      question: "What does */5 mean in cron?",
      answer:
        "It is a step: every fifth value of the field, starting from the lowest one. In the minute field */5 means minutes 0, 5, 10 and so on up to 55, so the job runs every 5 minutes. A start value changes the offset: 5/15 means minutes 5, 20, 35 and 50.",
    },
    {
      question: "How do I see the next run times of a cron job?",
      answer:
        "Paste the expression into the parser above, pick how many runs you want (up to 20) and press Parse Expression. The tool lists the upcoming runs as ISO 8601 UTC timestamps, computed in your browser's time zone. In code, cron-parser's take() or croniter's get_next() return the same list.",
    },
    {
      question: "What is the difference between 5-field and 6-field cron?",
      answer:
        "A 5-field expression starts with minutes, so the shortest interval is one minute. A 6-field expression adds a seconds field at the front, which libraries such as cron-parser support: 0 30 9 * * * is 09:30:00 every day. Quartz also puts seconds first and allows a seventh field for the year.",
    },
    {
      question: "Does cron use UTC or local time?",
      answer:
        "Cron uses the time zone of the machine or service that runs it, and many servers and hosted schedulers use UTC. This tool evaluates the expression in your browser's time zone and prints the results in UTC. If a job fires at an unexpected hour, compare the server's time zone with the one you had in mind.",
    },
    {
      question: "What do L and # mean in cron?",
      answer:
        "L means last: L in the day-of-month field is the last day of the month, and 5L in the day-of-week field is the last Friday. # picks the nth weekday of the month, so 1#1 is the first Monday and 2#3 the third Tuesday. Both are extensions that classic Unix crontab does not accept, but cron-parser does.",
    },
  ],
};
