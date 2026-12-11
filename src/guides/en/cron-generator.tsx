import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every expression and description below is asserted in
// src/tools/__tests__/cron-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Cron expression generator",
  features: [
    "Build a 5-field cron expression from dropdowns",
    "Six one-click presets for common schedules",
    "Step values for minutes and hours, weekday and weekend sets",
    "Plain-language description of the expression",
    "Copy the expression with one click",
    "Runs in your browser",
  ],
  body: (
    <>
      <Section title="Build a cron expression from dropdowns">
        <P>
          Pick a value in each of the five dropdowns, <strong>Minute</strong>,{" "}
          <strong>Hour</strong>, <strong>Day of Month</strong>, <strong>Month</strong> and{" "}
          <strong>Day of Week</strong>, and the <strong>Cron Expression</strong> field updates as
          you go, with a copy button next to it. Below it, the{" "}
          <strong>Human-Readable Description</strong> box reads the expression back in plain
          English, so you can check you built what you meant. Every field starts at{" "}
          <strong>Every (*)</strong>, which gives <C>* * * * *</C>, &quot;Every minute&quot;, and{" "}
          <strong>Reset to Default</strong> takes you back there.
        </P>
        <P>
          The <strong>Quick Presets</strong> row fills all five fields at once: Every minute,
          Every hour, Every day at midnight, Every day at noon, Every Monday at 9 AM and Every
          weekday at 9 AM. A preset is a starting point; change any dropdown afterwards. For
          example, Every weekday at 9 AM sets <C>0 9 * * 1-5</C>, described as &quot;At minute 0,
          at 9:00 AM, on weekdays&quot;.
        </P>
      </Section>

      <Section title="What each dropdown offers">
        <Table
          caption="Values available in each field"
          head={["Field", "Options", "Range"]}
          rows={[
            ["Minute", <>Every, <C>*/5</C>, <C>*/10</C>, <C>*/15</C>, <C>*/30</C>, or a single minute</>, "0-59"],
            ["Hour", <>Every, <C>*/2</C>, <C>*/4</C>, <C>*/6</C>, <C>*/12</C>, or a single hour</>, "0-23"],
            ["Day of Month", "Every, or a single day", "1-31"],
            ["Month", "Every, or a month by name (stored as its number)", "1-12"],
            ["Day of Week", <>Every, Weekdays (<C>1-5</C>), Weekends (<C>0,6</C>), or a single day</>, "0-6, Sunday is 0"],
          ]}
        />
        <P>
          The hour list shows values as <C>09:00</C> to make them easy to scan, but only the hour
          goes into the expression; the minutes come from the Minute field. So Minute 30 with
          Hour <C>*/2</C> gives <C>30 */2 * * *</C>, &quot;At minute 30, every 2 hours&quot;, and
          Minute 0, Hour 0, Day of Month 1 and Month January give <C>0 0 1 1 *</C>, &quot;At
          minute 0, at 12:00 AM, on day 1 of the month, in January&quot;.
        </P>
        <P>
          The dropdowns cover single values, a few steps and the two weekday sets. Cron itself
          also accepts lists such as <C>0,30</C>, ranges such as <C>9-17</C>, steps on any field
          and month or day names. To use those, copy the generated expression, edit it by hand,
          then paste it into the <ToolLink id="cron-parser">cron expression parser</ToolLink> to
          see the next run times. The parser guide also has the full syntax cheat sheet.
        </P>
      </Section>

      <Section title="Reading the description correctly">
        <P>
          The description is built field by field and joined with commas. It is a quick check,
          not a schedule simulator, but it follows the rules cron uses when it runs the job:
        </P>
        <List>
          <Item>
            <strong>A step or <C>*</C> minute with a fixed hour runs several times.</strong>{" "}
            <C>*/15 9 * * *</C> is described as &quot;Every 15 minutes, from 9:00 AM to 9:45
            AM&quot;: four runs, at 09:00, 09:15, 09:30 and 09:45. <C>* 9 * * *</C> reads
            &quot;Every minute, from 9:00 AM to 9:59 AM&quot;, 60 runs. For a single run, set the
            Minute field to a number: Minute 0 with Hour 9 gives <C>0 9 * * *</C>, &quot;At minute
            0, at 9:00 AM&quot;.
          </Item>
          <Item>
            <strong>A step minute with a step hour.</strong> <C>*/15 */2 * * *</C> reads
            &quot;Every 15 minutes, every 2 hours&quot;. Both steps apply: the job runs every 15
            minutes during every second hour, from 00:00 to 00:45, then 02:00 to 02:45, and so on.
          </Item>
          <Item>
            <strong>Day of month and day of week together mean either day.</strong>{" "}
            <C>0 0 15 * 1</C> is described as &quot;At minute 0, at 12:00 AM, on day 15 of the month
            or on Monday&quot;. Standard cron runs it on the 15th <em>and</em> on every Monday:
            when both day fields are restricted, a day that matches either one counts. The{" "}
            <Ext href="https://man7.org/linux/man-pages/man5/crontab.5.html">crontab(5) manual</Ext>{" "}
            spells this out. A month still limits both, so <C>0 9 1 1 1-5</C> reads &quot;At minute
            0, at 9:00 AM, on day 1 of the month or on weekdays, in January&quot;. Leave one of the
            two day fields at Every to restrict by just the other.
          </Item>
          <Item>
            <strong>Times are shown in 12-hour form.</strong> Hour 0 is 12:00 AM (midnight) and
            hour 12 is 12:00 PM (noon). The expression itself always uses the 24-hour clock.
          </Item>
        </List>
        <P>
          When in doubt, paste the expression into the{" "}
          <ToolLink id="cron-parser">parser</ToolLink> or{" "}
          <ToolLink id="crontab-guru">Crontab Guru</ToolLink>, which list actual upcoming run times.
        </P>
      </Section>

      <Section title="Where to use the expression">
        <P>
          The output is the classic five-field format from Unix cron, described in the{" "}
          <Ext href="https://pubs.opengroup.org/onlinepubs/9799919799/utilities/crontab.html">
            POSIX crontab specification
          </Ext>
          . The same five fields work in most schedulers, with small differences:
        </P>
        <Pre label="crontab -e">{`
# minute hour day-of-month month day-of-week  command
0 9 * * 1-5  /usr/local/bin/backup.sh
`}</Pre>
        <Pre label="GitHub Actions">{`
on:
  schedule:
    - cron: "0 9 * * 1-5"
`}</Pre>
        <Pre label="Kubernetes CronJob">{`
spec:
  schedule: "0 9 * * 1-5"
  timeZone: "Etc/UTC"
`}</Pre>
        <List>
          <Item>
            A crontab line runs in the server&apos;s time zone.{" "}
            <Ext href="https://docs.github.com/en/actions/writing-workflows/choosing-when-your-workflow-runs/events-that-trigger-workflows#schedule">
              GitHub Actions schedules
            </Ext>{" "}
            always run in UTC, can start late when runners are busy, and do not run more often than
            every 5 minutes.
          </Item>
          <Item>
            A{" "}
            <Ext href="https://kubernetes.io/docs/concepts/workloads/controllers/cron-jobs/">
              Kubernetes CronJob
            </Ext>{" "}
            uses the controller&apos;s time zone unless you set <C>timeZone</C>.
          </Item>
          <Item>
            Quartz and Spring expect six or more fields, starting with seconds, so a five-field
            expression from this tool needs a leading <C>0</C> there. Quartz also wants{" "}
            <C>?</C> in one of the two day fields.
          </Item>
        </List>
        <P>
          Because the hour you pick is read in whatever time zone the scheduler uses, decide that
          first. 9 AM on a UTC server is not 9 AM in your office. To turn a planned run into a
          Unix timestamp for comparing with logs, use the{" "}
          <ToolLink id="epoch-converter">epoch converter</ToolLink>.
        </P>
      </Section>

      <Section title="Runs in your browser">
        <P>
          The expression and its description are built by JavaScript in the page as you change
          the dropdowns. Nothing is sent to a server or stored, and the tool does not schedule or
          run anything: it only writes the text you paste into your own scheduler.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "How do I create a cron expression for every weekday at 9 AM?",
      answer:
        "Press the Every weekday at 9 AM preset, or set Minute to 0, Hour to 9 and Day of Week to Weekdays (1-5). The result is 0 9 * * 1-5. It runs at 09:00 in the time zone of whatever scheduler you paste it into.",
    },
    {
      question: "What does */15 mean in a cron expression?",
      answer:
        "It is a step: every 15th value of the field, starting from the lowest. In the minute field, */15 runs at minutes 0, 15, 30 and 45 of every hour that the other fields allow.",
    },
    {
      question: "Why does my job run on more days than I expected?",
      answer:
        "If you set both Day of Month and Day of Week, standard cron runs the job when either one matches, and the description says so: 0 0 15 * 1 reads \"on day 15 of the month or on Monday\" and runs on the 15th and on every Monday. Leave one of the two fields at Every (*) to restrict by just the other.",
    },
    {
      question: "Can I build expressions with ranges or lists?",
      answer:
        "The dropdowns offer single values, a few step values and the weekday and weekend sets. For lists like 0,30 or ranges like 9-17, copy the expression, edit it by hand and check the run times with the cron expression parser.",
    },
    {
      question: "Does the cron generator use my time zone?",
      answer:
        "No. A cron expression has no time zone of its own. The hours you choose are read in the time zone of the system that runs the job, which is UTC on GitHub Actions and many servers.",
    },
  ],
};
