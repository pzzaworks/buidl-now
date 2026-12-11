import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

export const guide: ToolGuide = {
  heading: "Epoch 转换器：Unix 时间戳与日期互转",
  features: [
    "实时显示当前的 Unix epoch 时间",
    "Unix 时间戳转 ISO 8601 日期（UTC）",
    "日期转 Unix 时间戳",
    "自动识别秒、毫秒、微秒和纳秒",
    "批量转换，每行一个时间戳",
    "把秒数转换为天、小时、分钟和秒",
  ],
  body: (
    <>
      <Section title="转换 Unix 时间戳">
        <P>
          顶部的框显示以秒为单位的当前 Unix epoch 时间，每秒跳动一次，下方是同一时刻的 UTC 日期。再往下有四个面板：
        </P>
        <List>
          <Item>
            <strong>时间戳与日期。</strong>输入或粘贴一个时间戳，ISO 8601 日期会边输入边出现，字段旁边会显示识别出的单位（<C>s</C>、
            <C>ms</C>、<C>µs</C> 或 <C>ns</C>）。反方向也可以：在第二个字段中输入日期，就会出现以秒为单位的时间戳。在字段为空时点击{" "}
            <strong>时间戳转易读日期</strong> 会载入当前秒数。
          </Item>
          <Item>
            <strong>手动输入日期。</strong>填写年、月、日，以及可选的时、分、秒，即可得到以秒为单位的时间戳。这些字段按浏览器的本地时区读取。
          </Item>
          <Item>
            <strong>批量转换。</strong>粘贴多个时间戳，每行一个，一次性全部转换。
          </Item>
          <Item>
            <strong>秒转天、小时、分钟。</strong>把一段时长拆分成各个部分：<C>90061</C> 会变成{" "}
            <C>1 天 1 小时 1 分钟 1 秒</C>。
          </Item>
        </List>
        <P>
          所有计算都在你的浏览器中完成；本工具不会发送或存储你的时间戳。
        </P>
      </Section>

      <Section title="秒还是毫秒？">
        <P>
          Unix 时间戳计算的是自 1970-01-01T00:00:00Z 以来经过的时间，但不同系统使用的单位不同：Unix 工具和大多数 API 使用秒，JavaScript 使用毫秒，一些数据库、链路追踪系统和高精度日志使用微秒或纳秒。转换器根据数字的大小来判断单位：
        </P>
        <Table
          caption="时间戳单位及其识别方式"
          head={["单位", "当前位数", "按此单位读取的取值范围", "2024-01-01T00:00:00Z"]}
          rows={[
            ["秒（s）", "10", "小于 10^11", <C key="e">1704067200</C>],
            ["毫秒（ms）", "13", "10^11 到 10^14", <C key="e">1704067200000</C>],
            ["微秒（µs）", "16", "10^14 到 10^17", <C key="e">1704067200000000</C>],
            ["纳秒（ns）", "19", "10^17 及以上", <C key="e">1704067200000000000</C>],
          ]}
        />
        <P>
          比较数量级而不是数位数，可以让较短的值和负值也得到正确结果。<C>946684800</C>{" "}
          只有 9 位，但会被当作秒读取，得到 <C>2000-01-01T00:00:00.000Z</C>；<C>0</C> 就是 epoch 本身；
          <C>-86400</C> 是早一天的 <C>1969-12-31T00:00:00.000Z</C>。小数也可以接受，所以 Python{" "}
          <C>time.time()</C> 返回的 <C>1700000000.123</C> 这样的值会变成{" "}
          <C>2023-11-14T22:13:20.123Z</C>。
        </P>
        <P>
          有两个限制需要知道。输出精确到毫秒，所以多余的微秒和纳秒位会被丢弃：
          <C>1704067200123456789</C> 显示为 <C>2024-01-01T00:00:00.123Z</C>。另外，各个范围只在边界处重叠：1973-03-03 之前的毫秒时间戳（小于 10^11）会被当作秒读取，而 5138 年之后的秒数会被当作毫秒读取。
        </P>
      </Section>

      <Section title="在各种语言中获取当前 epoch">
        <P>每一行都注明了返回的是秒还是毫秒；把两者混淆是最常见的时间戳 bug。</P>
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

      <Section title="UTC、ISO 8601 与时区">
        <P>
          Unix 时间戳没有时区：它表示一个瞬间，在任何地方都相同。转换器以 ISO 8601 格式按 UTC 输出这个瞬间，例如{" "}
          <C>2024-01-01T00:00:00.000Z</C>。末尾的 <C>Z</C>{" "}
          表示 UTC（偏移为零）。要按本地时间阅读，请加上你的时区偏移：同一瞬间在东京（UTC+9）是 1 月 1 日 09:00，在纽约（UTC-5）是 12 月 31 日 19:00。Unix 时间还会忽略闰秒，所以每天都恰好是 86,400 秒。
        </P>
        <SubSection title="你输入的日期是如何读取的">
          <List>
            <Item>
              带有 <C>Z</C> 或偏移量时，日期是精确的：<C>2024-01-01T03:00:00+03:00</C>{" "}
              得到 <C>1704067200</C>。
            </Item>
            <Item>
              只有日期时，例如 <C>2024-01-01</C>，按 UTC 零点处理，同样得到 <C>1704067200</C>。
            </Item>
            <Item>
              没有偏移量的日期时间，例如 <C>2024-01-01T00:00:00</C>，以及“手动输入日期”的各个字段，都使用浏览器的本地时区。如果你指的是 UTC，请加上{" "}
              <C>Z</C>。
            </Item>
          </List>
        </SubSection>
      </Section>

      <Section title="批量转换时间戳">
        <P>
          从日志、CSV 或数据库查询结果中复制一列时间戳，粘贴到“批量转换”中，然后点击按钮。每一行都会单独转换并单独识别单位，所以秒和毫秒可以混在一起。空行会被跳过，任何不是时间戳的内容都会被标记为“无效”：
        </P>
        <Pre label="时间戳（每行一个）">{`1609459200
1640995200000
1672531200
hello`}</Pre>
        <Pre label="结果">{`1609459200 → 2021-01-01T00:00:00.000Z
1640995200000 → 2022-01-01T00:00:00.000Z
1672531200 → 2023-01-01T00:00:00.000Z
hello → 无效`}</Pre>
        <P>结果带有复制按钮，你可以把转换后的这一列粘贴回笔记或工单中。</P>
      </Section>

      <Section title="2038 年问题">
        <P>
          许多旧系统把 Unix 时间存储为以秒为单位的有符号 32 位整数。它的最大值是 2<sup>31</sup> - 1 ={" "}
          <C>2147483647</C>，即 <C>2038-01-19T03:14:07.000Z</C>。再过一秒，计数器就会回绕到{" "}
          <C>-2147483648</C>，这些系统会把它读成 <C>1901-12-13T20:45:52.000Z</C>。
        </P>
        <P>
          解决办法是使用 64 位时间值，现代 64 位操作系统和编程语言已经在这样做了。风险在于旧的 32 位设备、文件格式、协议和数据库列：例如 MySQL 的{" "}
          <C>TIMESTAMP</C> 类型止于 UTC 2038-01-19 03:14:07。无符号 32 位字段可以撑得更久，直到{" "}
          <C>4294967295</C> = <C>2106-02-07T06:28:15.000Z</C>。JavaScript 日期不受影响：它们用 64 位浮点数计算毫秒，范围远远超过这两个日期。
        </P>
      </Section>

      <Section title="区块链时间戳">
        <P>
          Ethereum 和其他 EVM 链使用同样的时钟。在 Solidity 中，<C>block.timestamp</C>{" "}
          是以 Unix 秒表示的区块时间，类型为 <C>uint256</C>，所以你可以把它直接粘贴到转换器中。自 The Merge 以来，Ethereum 的 slot 间隔为 12 秒，因此主网上两个区块之间的时间差总是 12 秒的倍数。请记住，时间戳属于区块，而不是交易发送的那一刻。
        </P>
        <P>
          要从区块高度得到对应时间，请使用{" "}
          <ToolLink id="block-timestamp-converter" locale="zh-Hans">区块号 ⇔ 时间戳</ToolLink>。关于 epoch 本身的背景知识，请参阅{" "}
          <Ext href="https://en.wikipedia.org/wiki/Unix_time">Wikipedia 上的 Unix 时间条目</Ext>。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "当前的 Unix epoch 时间是多少？",
      answer:
        "它是自 1970-01-01T00:00:00Z 以来的秒数，本页顶部的框会实时显示它，每秒更新一次。在代码中，JavaScript 的 Math.floor(Date.now() / 1000) 或 Python 的 int(time.time()) 会返回相同的值。",
    },
    {
      question: "为什么我的时间戳是 13 位？",
      answer:
        "它以毫秒为单位，这是 JavaScript 的 Date.now() 使用的单位。除以 1000 即可得到秒，或者直接粘贴：转换器会自动识别毫秒，以及 16 位的微秒和 19 位的纳秒。",
    },
    {
      question: "如何把 epoch 时间转换为日期？",
      answer:
        "把时间戳粘贴到“Unix 时间戳”字段中，UTC 的 ISO 8601 日期会边输入边出现。例如，1704067200 会变成 2024-01-01T00:00:00.000Z。",
    },
    {
      question: "Unix 时间戳是 UTC 吗？",
      answer:
        "Unix 时间戳本身没有时区：它计算的是自 1970 年 1 月 1 日 UTC 零点以来的秒数，所以同一个数字在任何地方都表示同一个瞬间。本转换器把它显示为以 Z 结尾的 UTC 日期。",
    },
    {
      question: "2038 年会发生什么？",
      answer:
        "在 2038-01-19T03:14:07Z，Unix 时间会超过 2147483647，即有符号 32 位整数的最大值。仍以 32 位存储时间的系统会回绕到一个负值，被读成 1901 年 12 月；64 位系统不受影响。",
    },
    {
      question: "如何在 JavaScript 或 Python 中获取当前时间戳？",
      answer:
        "在 JavaScript 中，Date.now() 返回毫秒，Math.floor(Date.now() / 1000) 返回秒。在 Python 中，int(time.time()) 返回秒，time.time_ns() 返回纳秒。",
    },
  ],
};
