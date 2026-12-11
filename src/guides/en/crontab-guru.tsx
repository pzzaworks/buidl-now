import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every description, normalized field list, run list and error below is asserted
// in src/tools/__tests__/crontab-guru-guide.test.tsx.

const exampleRows = [
  ["*/15 * * * *", "Every 15 minutes", "*/15 * * * *"],
  ["0 9 * * MON-FRI", "at minute 0, at hour 9, on weekdays 1-5", "0 9 * * 1-5"],
  ["0 */2 * * *", "at minute 0, every 2 hours", "0 */2 * * *"],
  ["30 4 1,15 * *", "at minute 30, at hour 4, on day 1,15 of the month", "30 4 1,15 * *"],
  ["0 12 * JAN,JUL *", "at minute 0, at hour 12, in months 1,7", "0 12 * 1,7 *"],
  ["5 4 * * sun", "at minute 5, at hour 4, on Sunday", "5 4 * * 0"],
  ["@weekly", "at minute 0, at hour 0, on Sunday", "0 0 * * 0"],
  ["@yearly", "at minute 0, at hour 0, on day 1 of the month, in January", "0 0 1 1 *"],
  ["23 0-20/2 * * *", "Runs according to schedule", "23 0-20/2 * * *"],
].map(([expression, description, fields]) => [<C key="e">{expression}</C>, description, <C key="f">{fields}</C>]);

export const guide: ToolGuide = {
  heading: "Crontab Guru: explain a crontab schedule",
  features: [
    "Plain-language description of a 5-field crontab schedule",
    "Field breakdown with names and macros normalized to numbers",
    "Next 5 run times in ISO 8601 UTC",
    "Standard macros: @yearly, @annually, @monthly, @weekly, @daily and @hourly",
    "Twelve common expressions to load with one click",
  ],
  body: (
    <>
      <Section title="Explain a crontab line">
        <P>
          Type the five schedule fields of a crontab line into <strong>Cron Expression</strong>{" "}
          and press <strong>Parse Expression</strong> or Enter. Leave out the command part:{" "}
          <C>30 4 1,15 * *</C>, not <C>30 4 1,15 * * /usr/local/bin/backup.sh</C>. The result has
          three parts:
        </P>
        <List>
          <Item>a one-line description of the schedule;</Item>
          <Item>
            the <strong>Field Breakdown</strong>, which shows each of the five fields under its
            name (minute, hour, day of month, month, day of week) after normalization, as they
            take effect;
          </Item>
          <Item>
            the <strong>Next 5 Execution Times (UTC)</strong> as ISO 8601 timestamps.
          </Item>
        </List>
        <P>
          The <strong>Common Cron Expressions</strong> list loads one of twelve typical schedules
          with a click, each labelled with its description. Parsing uses the open source{" "}
          <Ext href="https://www.npmjs.com/package/cron-parser">cron-parser</Ext> library in your
          browser; nothing is sent to a server.
        </P>
      </Section>

      <Section title="The five crontab fields">
        <Pre label="crontab line">{`
┌───────── minute (0-59)
│ ┌─────── hour (0-23)
│ │ ┌───── day of month (1-31)
│ │ │ ┌─── month (1-12 or JAN-DEC)
│ │ │ │ ┌─ day of week (0-7 or SUN-SAT, 0 and 7 are Sunday)
│ │ │ │ │
30 4 1,15 * *  /usr/local/bin/backup.sh
`}</Pre>
        <P>
          Each field takes <C>*</C> for any value, a number, a list (<C>1,15</C>), a range (
          <C>1-5</C>) or a step (<C>*/15</C>, <C>0-20/2</C>). Names of months and weekdays are
          case-insensitive. The format is described in the{" "}
          <Ext href="https://man7.org/linux/man-pages/man5/crontab.5.html">crontab(5)</Ext> manual
          page and, for the POSIX baseline, in the{" "}
          <Ext href="https://pubs.opengroup.org/onlinepubs/9799919799/utilities/crontab.html">
            POSIX crontab
          </Ext>{" "}
          specification, which does not include names, steps or macros.
        </P>
      </Section>

      <Section title="Example schedules">
        <P>
          The description and the normalized fields the tool shows for each expression. Names
          become numbers, <C>7</C> becomes <C>0</C> for Sunday and macros are expanded:
        </P>
        <Table
          caption="Crontab examples with the tool's description and field breakdown"
          head={["Expression", "Description", "Field Breakdown"]}
          rows={exampleRows}
        />
        <P>
          Descriptions are built from short phrases and cover plain numbers, lists, ranges and{" "}
          <C>*/n</C> steps. For shapes outside that, such as a range with a step (
          <C>0-20/2</C>), <C>L</C>, <C>#</C>, or a schedule that sets both day fields, the tool says{" "}
          <C>Runs according to schedule</C> instead of guessing, and the run list is the place to
          check.
        </P>
      </Section>

      <Section title="Next run times and time zones">
        <P>
          The runs are computed in your browser&apos;s local time zone and printed in UTC. Started
          at 10:07 UTC, <C>*/15 * * * *</C> lists:
        </P>
        <Pre label="Next 5 Execution Times (UTC)">{`
1.  2026-01-15T10:15:00.000Z
2.  2026-01-15T10:30:00.000Z
3.  2026-01-15T10:45:00.000Z
4.  2026-01-15T11:00:00.000Z
5.  2026-01-15T11:15:00.000Z
`}</Pre>
        <P>
          For fixed hours the zone matters. The cron daemon on a server uses the server&apos;s
          time zone (often UTC), so <C>0 9 * * *</C> runs at 09:00 there. In a browser set to
          Berlin in winter, the tool lists the same expression at <C>08:00:00.000Z</C>, because it
          evaluates 09:00 Berlin time. Compare the UTC times against the server clock, not your
          own.
        </P>
      </Section>

      <Section title="Common mistakes">
        <List>
          <Item>
            <strong>Day of month and day of week together</strong>: cron runs when either field
            matches. <C>0 0 1-7 * 1</C> fires on every Monday and on each of days 1 to 7, not only
            on the first Monday, and the tool notes this under the description. A field that
            covers every day, such as <C>1-31</C>, therefore makes the schedule daily:{" "}
            <C>0 0 1-31 * 1</C> is shown as <C>0 0 * * *</C>, <C>At midnight every day</C>.
          </Item>
          <Item>
            <strong>A day field that starts with <C>*</C></strong> flips the rule. Vixie cron and
            cronie then run only on days that match both fields, so <C>0 0 */2 * 1</C> fires on
            Mondays that fall on an odd day of the month (in January 2026, the 5th and the 19th),
            not on every Monday and every odd day. The run list follows this rule, which
            cron-parser on its own does not.
          </Item>
          <Item>
            <strong>Six fields</strong>: crontab has no seconds field, so <C>0 30 9 * * *</C> is
            rejected with{" "}
            <C>
              A crontab schedule has exactly 5 fields (minute hour day-of-month month day-of-week)
              or is a macro such as @daily.
            </C>{" "}
            The same message appears for <C>@reboot</C>, which has no schedule to show, and for
            macros cron does not define such as <C>@midnight</C>.
          </Item>
          <Item>
            <strong>Out-of-range values</strong>: <C>60 * * * *</C> gives{" "}
            <C>Constraint error, got value 60 expected range 0-59</C>, and <C>0 0 * * 8</C> gives{" "}
            <C>Constraint error, got value 8 expected range 0-7</C>.
          </Item>
          <Item>
            <strong>Unsupported characters</strong>: <C>a b c d e</C> gives{" "}
            <C>Invalid characters, got value: a</C>.
          </Item>
          <Item>
            <strong>Extensions</strong>: the tool also accepts the cron-parser extensions <C>L</C>,{" "}
            <C>#</C> and <C>?</C>. Standard Vixie cron and cronie do not, so test those
            schedules on the system that will run them.
          </Item>
          <Item>
            <strong>Percent signs</strong>: in the command part of a real crontab line, an
            unescaped <C>%</C> starts standard input, so <C>date +%F</C> must be written as{" "}
            <C>date +\%F</C>.
          </Item>
        </List>
      </Section>

      <Section title="Related tools">
        <P>
          For up to 20 run times, 6-field expressions with seconds and the full syntax reference,
          use the <ToolLink id="cron-parser">cron expression parser</ToolLink>. To build an
          expression from dropdowns instead of typing it, use the{" "}
          <ToolLink id="cron-generator">cron generator</ToolLink>. To compare a run time with a
          Unix timestamp in your logs, use the{" "}
          <ToolLink id="epoch-converter">epoch converter</ToolLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "What does */15 * * * * mean in crontab?",
      answer:
        "It runs every 15 minutes: at minutes 0, 15, 30 and 45 of every hour, every day. The */15 in the minute field is a step over the whole range 0-59.",
    },
    {
      question: "How do I run a cron job on weekdays only?",
      answer:
        "Put 1-5 (or MON-FRI) in the day-of-week field. 0 9 * * 1-5 runs at 09:00 Monday to Friday, which the tool describes as at minute 0, at hour 9, on weekdays 1-5.",
    },
    {
      question: "Is Sunday 0 or 7 in cron?",
      answer:
        "Both. Day of week 0 and 7 are Sunday, and the tool normalizes 7 to 0 in the field breakdown. Monday is 1 and Saturday is 6.",
    },
    {
      question: "Why does the tool reject my 6-field expression?",
      answer:
        "A crontab line has exactly five schedule fields, starting with the minute. A sixth field for seconds is a feature of some libraries and schedulers, not of cron. Use the Cron Expression Parser on this site for 6-field expressions.",
    },
    {
      question: "Which time zone does cron use?",
      answer:
        "The time zone of the machine or service that runs the cron daemon, which on many servers is UTC. This tool evaluates the schedule in your browser's time zone and lists the runs in UTC, so check the server's zone before relying on a fixed hour.",
    },
  ],
};
