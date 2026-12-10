import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

export const guide: ToolGuide = {
  heading: "Epoch converter: Unix timestamp to date and back",
  features: [
    "Live current Unix epoch time",
    "Unix timestamp to ISO 8601 date (UTC)",
    "Date to Unix timestamp",
    "Automatic detection of seconds, milliseconds, microseconds and nanoseconds",
    "Batch conversion, one timestamp per line",
    "Seconds to days, hours, minutes and seconds",
  ],
  body: (
    <>
      <Section title="Convert a Unix timestamp">
        <P>
          The box at the top shows the current Unix epoch time in seconds, ticking every second,
          with the same moment as a UTC date below it. Under it are four panels:
        </P>
        <List>
          <Item>
            <strong>Timestamp and date.</strong> Type or paste a timestamp and the ISO 8601 date
            appears as you type, with the detected unit (<C>s</C>, <C>ms</C>, <C>µs</C> or{" "}
            <C>ns</C>) shown next to the field. It also works the other way: type a date in the
            second field and the timestamp in seconds appears. Pressing{" "}
            <strong>Timestamp to Human date</strong> on an empty field loads the current second.
          </Item>
          <Item>
            <strong>Manual Date Input.</strong> Fill in year, month and day, optionally hour,
            minute and second, to get the timestamp in seconds. These fields are read in your
            browser&apos;s local time zone.
          </Item>
          <Item>
            <strong>Batch Convert.</strong> Paste many timestamps, one per line, and convert them
            all at once.
          </Item>
          <Item>
            <strong>Seconds to days, hours, minutes.</strong> Turns a duration into its parts:{" "}
            <C>90061</C> becomes <C>1 days, 1 hours, 1 minutes, 1 seconds</C>.
          </Item>
        </List>
        <P>
          Everything is calculated in your browser; the tool does not send or store your
          timestamps.
        </P>
      </Section>

      <Section title="Seconds or milliseconds?">
        <P>
          A Unix timestamp counts time since 1970-01-01T00:00:00Z, but systems count in different
          units: Unix tools and most APIs use seconds, JavaScript uses milliseconds, and some
          databases, tracing systems and high-resolution logs use microseconds or nanoseconds. The
          converter picks the unit from the size of the number:
        </P>
        <Table
          caption="Timestamp units and how they are detected"
          head={["Unit", "Digits today", "Read in this unit when the value is", "2024-01-01T00:00:00Z"]}
          rows={[
            ["Seconds (s)", "10", "below 10^11", <C key="e">1704067200</C>],
            ["Milliseconds (ms)", "13", "10^11 up to 10^14", <C key="e">1704067200000</C>],
            ["Microseconds (µs)", "16", "10^14 up to 10^17", <C key="e">1704067200000000</C>],
            ["Nanoseconds (ns)", "19", "10^17 and above", <C key="e">1704067200000000000</C>],
          ]}
        />
        <P>
          Comparing magnitudes rather than counting digits keeps short and negative values
          right. <C>946684800</C> has only 9 digits but is read as seconds and gives{" "}
          <C>2000-01-01T00:00:00.000Z</C>, <C>0</C> is the epoch itself, and <C>-86400</C> is one
          day earlier, <C>1969-12-31T00:00:00.000Z</C>. A decimal fraction is accepted too, so a
          Python <C>time.time()</C> value like <C>1700000000.123</C> becomes{" "}
          <C>2023-11-14T22:13:20.123Z</C>.
        </P>
        <P>
          Two limits to know. The output has millisecond precision, so extra microsecond and
          nanosecond digits are dropped: <C>1704067200123456789</C> shows as{" "}
          <C>2024-01-01T00:00:00.123Z</C>. And the ranges only overlap at the edges: a
          millisecond timestamp from before 1973-03-03 (below 10^11) is read as seconds, and a
          seconds value after the year 5138 would be read as milliseconds.
        </P>
      </Section>

      <Section title="Get the current epoch in your language">
        <P>Each line says whether it returns seconds or milliseconds; mixing them up is the most common timestamp bug.</P>
        <Pre label="JavaScript / TypeScript">{`Math.floor(Date.now() / 1000);              // seconds
Date.now();                                 // milliseconds
new Date(1704067200 * 1000).toISOString();  // "2024-01-01T00:00:00.000Z"`}</Pre>
        <Pre label="Python">{`import time
from datetime import datetime, timezone

int(time.time())   # seconds
time.time_ns()     # nanoseconds
datetime.fromtimestamp(1704067200, tz=timezone.utc).isoformat()
# '2024-01-01T00:00:00+00:00'`}</Pre>
        <Pre label="Go">{`time.Now().Unix()       // seconds
time.Now().UnixMilli()  // milliseconds (Go 1.17+)
time.Unix(1704067200, 0).UTC().Format(time.RFC3339)  // "2024-01-01T00:00:00Z"`}</Pre>
        <Pre label="Rust">{`use std::time::{SystemTime, UNIX_EPOCH};

let since_epoch = SystemTime::now()
    .duration_since(UNIX_EPOCH)
    .expect("system clock is before 1970");
let seconds: u64 = since_epoch.as_secs();   // seconds
let millis: u128 = since_epoch.as_millis(); // milliseconds`}</Pre>
        <Pre label="Solidity">{`uint256 nowSeconds = block.timestamp; // seconds`}</Pre>
        <Pre label="SQL">{`-- PostgreSQL
SELECT floor(extract(epoch FROM now()))::bigint;  -- seconds
SELECT to_timestamp(1704067200);                  -- timestamptz

-- MySQL
SELECT UNIX_TIMESTAMP();                          -- seconds

-- SQLite 3.38+
SELECT unixepoch();                               -- seconds
SELECT datetime(1704067200, 'unixepoch');         -- '2024-01-01 00:00:00'`}</Pre>
        <Pre label="Shell">{`date +%s                  # seconds
date -u -d @1704067200    # GNU date (Linux): timestamp to date
date -u -r 1704067200     # BSD date (macOS): timestamp to date`}</Pre>
      </Section>

      <Section title="UTC, ISO 8601 and time zones">
        <P>
          A Unix timestamp has no time zone: it names one instant, the same everywhere. The
          converter prints that instant in ISO 8601 format in UTC, for example{" "}
          <C>2024-01-01T00:00:00.000Z</C>. The <C>Z</C> at the end means UTC (offset zero). To
          read it in local time, add your offset: the same instant is 09:00 on January 1 in
          Tokyo (UTC+9) and 19:00 on December 31 in New York (UTC-5). Unix time also ignores leap
          seconds, so every day is exactly 86,400 seconds.
        </P>
        <SubSection title="How dates you type are read">
          <List>
            <Item>
              With <C>Z</C> or an offset, the date is exact: <C>2024-01-01T03:00:00+03:00</C>{" "}
              gives <C>1704067200</C>.
            </Item>
            <Item>
              A date alone, such as <C>2024-01-01</C>, is midnight UTC and also gives{" "}
              <C>1704067200</C>.
            </Item>
            <Item>
              A date and time without an offset, such as <C>2024-01-01T00:00:00</C>, and the
              Manual Date Input fields use your browser&apos;s local time zone. Add <C>Z</C> when
              you mean UTC.
            </Item>
          </List>
        </SubSection>
      </Section>

      <Section title="Batch convert timestamps">
        <P>
          Copy a column of timestamps from a log, CSV or database result, paste it into Batch
          Convert and press the button. Each line is converted on its own, with its own unit
          detection, so seconds and milliseconds can be mixed. Blank lines are skipped and
          anything that is not a timestamp is marked Invalid:
        </P>
        <Pre label="Timestamps (one per line)">{`1609459200
1640995200000
1672531200
hello`}</Pre>
        <Pre label="Results">{`1609459200 → 2021-01-01T00:00:00.000Z
1640995200000 → 2022-01-01T00:00:00.000Z
1672531200 → 2023-01-01T00:00:00.000Z
hello → Invalid`}</Pre>
        <P>The result has a copy button, so you can paste the converted column back into your notes or ticket.</P>
      </Section>

      <Section title="The Year 2038 problem">
        <P>
          Many older systems store Unix time as a signed 32-bit integer of seconds. Its largest
          value is 2<sup>31</sup> - 1 = <C>2147483647</C>, which is{" "}
          <C>2038-01-19T03:14:07.000Z</C>. One second later the counter wraps to{" "}
          <C>-2147483648</C>, which those systems read as <C>1901-12-13T20:45:52.000Z</C>.
        </P>
        <P>
          The fix is a 64-bit time value, which modern 64-bit operating systems and languages
          already use. The risk is in old 32-bit devices, file formats, protocols and database
          columns: MySQL&apos;s <C>TIMESTAMP</C> type, for example, stops at 2038-01-19 03:14:07
          UTC. Unsigned 32-bit fields last longer, until <C>4294967295</C> ={" "}
          <C>2106-02-07T06:28:15.000Z</C>. JavaScript dates are not affected: they count
          milliseconds in a 64-bit float and reach far beyond both dates.
        </P>
      </Section>

      <Section title="Blockchain timestamps">
        <P>
          Ethereum and other EVM chains use the same clock. In Solidity,{" "}
          <C>block.timestamp</C> is the block&apos;s time in Unix seconds as a{" "}
          <C>uint256</C>, so you can paste it straight into the converter. Since the Merge,
          Ethereum slots are 12 seconds apart, so the gap between two mainnet blocks is always a
          multiple of 12 seconds. Remember that the timestamp belongs to the block, not to the moment a transaction
          was sent.
        </P>
        <P>
          To go from a block height to its time, use{" "}
          <ToolLink id="block-timestamp-converter">block number to timestamp</ToolLink>. For the
          background on the epoch itself, see{" "}
          <Ext href="https://en.wikipedia.org/wiki/Unix_time">Unix time on Wikipedia</Ext>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "What is the current Unix epoch time?",
      answer:
        "It is the number of seconds since 1970-01-01T00:00:00Z, and the box at the top of this page shows it live, updating every second. In code, Math.floor(Date.now() / 1000) in JavaScript or int(time.time()) in Python returns the same value.",
    },
    {
      question: "Why is my timestamp 13 digits?",
      answer:
        "It is in milliseconds, the unit JavaScript's Date.now() uses. Divide by 1000 for seconds, or paste it as is: the converter detects milliseconds automatically, as well as 16-digit microseconds and 19-digit nanoseconds.",
    },
    {
      question: "How do I convert epoch time to a date?",
      answer:
        "Paste the timestamp into the Unix Timestamp field and the ISO 8601 date in UTC appears as you type. For example, 1704067200 becomes 2024-01-01T00:00:00.000Z.",
    },
    {
      question: "Is a Unix timestamp in UTC?",
      answer:
        "A Unix timestamp has no time zone of its own: it counts seconds since midnight UTC on January 1, 1970, so the same number means the same instant everywhere. This converter shows it as a UTC date ending in Z.",
    },
    {
      question: "What happens in 2038?",
      answer:
        "At 2038-01-19T03:14:07Z, Unix time passes 2147483647, the largest signed 32-bit integer. Systems that still store time in 32 bits wrap to a negative value that reads as December 1901; 64-bit systems are not affected.",
    },
    {
      question: "How do I get the current timestamp in JavaScript or Python?",
      answer:
        "In JavaScript, Date.now() returns milliseconds and Math.floor(Date.now() / 1000) returns seconds. In Python, int(time.time()) returns seconds and time.time_ns() returns nanoseconds.",
    },
  ],
};
