import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every run time below comes from cron-parser 5.4 and is asserted in
// src/tools/__tests__/cron-parser.test.tsx (start 2026-01-15T10:07:00Z, tz UTC).
const exampleRows = [
  ["*/5 * * * *", "每 5 分钟", "1 月 15 日 10:10、10:15、10:20"],
  ["30 3 * * *", "每天 03:30", "1 月 16、17、18 日 03:30"],
  ["0 9 * * 1-5", "工作日 09:00", "1 月 16 日（周五）、1 月 19 日（周一）、1 月 20 日（周二）09:00"],
  ["0 0 1 * *", "每月 1 日午夜", "2 月 1 日、3 月 1 日、4 月 1 日 00:00"],
  ["0 */6 * * *", "每 6 小时，在整点", "1 月 15 日 12:00、1 月 15 日 18:00、1 月 16 日 00:00"],
  ["*/15 9-17 * * 1-5", "工作日 09:00 到 17:45 之间每 15 分钟", "1 月 15 日 10:15、10:30、10:45"],
  ["0 0 1,15 * *", "每月 1 日和 15 日午夜", "2 月 1 日、2 月 15 日、3 月 1 日"],
  ["0 12 * * SUN", "每周日中午", "1 月 18 日、1 月 25 日、2 月 1 日 12:00"],
  ["0 0 L * *", "每月最后一天午夜", "1 月 31 日、2 月 28 日、3 月 31 日"],
  ["0 0 * * 5L", "每月最后一个周五午夜", "1 月 30 日、2 月 27 日、3 月 27 日"],
  ["0 0 * * 1#1", "每月第一个周一午夜", "2 月 2 日、3 月 2 日、4 月 6 日"],
  ["@weekly", "每周日午夜", "1 月 18 日、1 月 25 日、2 月 1 日"],
].map(([expression, meaning, runs]) => [<C key="expr">{expression}</C>, meaning, runs]);

export const guide: ToolGuide = {
  heading: "Cron 表达式解析器",
  features: [
    "用通俗的语言描述 cron 表达式",
    "以 ISO 8601 UTC 格式列出接下来的 1 到 20 次运行时间",
    "支持 5 字段和 6 字段（含秒）表达式",
    "支持范围、列表、步长、L、#、H 以及 @daily 这类宏",
    "一键套用常见调度的预设",
  ],
  body: (
    <>
      <Section title="解析 cron 表达式">
        <P>
          输入或粘贴一个表达式，例如 <C>*/5 * * * *</C>，选择要显示接下来的几次运行（1 到 20），然后点击{" "}
          <strong>解析表达式</strong>。你会得到一句话的调度描述，以及以 UTC 表示的 ISO 8601 时间戳形式的后续运行时间，可以直接复制。无效的表达式会显示解析器的错误信息，例如{" "}
          <C>Constraint error, got value 60 expected range 0-59</C>。
        </P>
        <P>
          调度在你的浏览器中使用开源的{" "}
          <Ext href="https://www.npmjs.com/package/cron-parser">cron-parser</Ext> 库（5.4 版）计算，按浏览器的本地时区求值，然后以 UTC 输出。表达式不会被发送到服务器，也不会被本工具存储。描述涵盖分钟、小时、日、月和星期；对于没有对应句式的形式（秒不为 0、使用了 <C>L</C>、<C>#</C>，或者两个日期字段都设置了值），它会显示“按计划运行”，此时以运行时间列表为准。如果想{" "}
          <ToolLink id="cron-generator" locale="zh-Hans">可视化地构建 cron 表达式</ToolLink>，可以使用 CRON 表达式生成器，然后把结果粘贴到这里。
        </P>
      </Section>

      <Section title="Cron 语法速查表">
        <P>
          标准表达式有五个字段，用空格分隔。如果提供了六个字段，第一个就是秒。
        </P>
        <Table
          head={["字段", "允许的值", "说明"]}
          rows={[
            ["秒（可选，仅限 6 字段）", "0-59", "有六个字段时位于第一个"],
            ["分钟", "0-59", ""],
            ["小时", "0-23", "24 小时制"],
            ["日", "1-31", <>也可以用 <C>L</C></>],
            ["月", "1-12", <>也可以用 <C>JAN</C>-<C>DEC</C></>],
            ["星期", "0-7", <>0 和 7 都表示周日；也可以用 <C>SUN</C>-<C>SAT</C></>],
          ]}
        />
        <Table
          head={["语法", "含义", "示例"]}
          rows={[
            [<C key="c">*</C>, "任意值", <><C>* * * * *</C> 每分钟</>],
            [<C key="c">?</C>, "任意值（* 的别名）", <><C>0 0 ? * MON</C></>],
            [<C key="c">,</C>, "列表", <><C>0 0 1,15 * *</C> 每月 1 日和 15 日</>],
            [<C key="c">-</C>, "范围", <><C>0 9 * * 1-5</C> 周一到周五</>],
            [<C key="c">/</C>, "步长", <><C>*/5</C> 每隔 5 个值；<C>5/15</C> 表示 5、20、35、50</>],
            [<C key="c">L</C>, "最后", <>在日字段中，<C>L</C> 表示最后一天；在星期字段中，<C>5L</C> 表示最后一个周五</>],
            [<C key="c">#</C>, "每月第 N 个星期几", <><C>1#1</C> 第一个周一，<C>2#3</C> 第三个周二</>],
            [<C key="c">H</C>, "由系统为你挑选一个值", <><C>H 3 * * *</C> 在 3 点这一小时内运行一次；在这里，每次解析时分钟都是随机的</>],
          ]}
        />
        <P>
          宏：<C>@yearly</C>（与 <C>@annually</C> 相同）、<C>@monthly</C>、<C>@weekly</C>、<C>@daily</C>、<C>@hourly</C>，以及{" "}
          <C>@minutely</C>、<C>@secondly</C>、<C>@weekdays</C> 和 <C>@weekends</C>。它们必须是小写。<C>@reboot</C>、<C>@midnight</C>{" "}
          以及 Quartz 的 <C>W</C>（最近的工作日）不受支持，会返回错误。
        </P>
      </Section>

      <Section title="常见 cron 示例">
        <P>
          下面是每个表达式接下来的三次运行，从 2026-01-15 10:07 UTC（星期四）开始计算，时区设为 UTC。在工具中点击预设，或者粘贴任意一行，就能用你自己的时钟核对。
        </P>
        <Table head={["表达式", "含义", "接下来 3 次运行（UTC）"]} rows={exampleRows} />
        <P>
          有一个陷阱：当日字段和星期字段都设置了值时，只要<em>任一</em>匹配，cron 就会运行。<C>0 0 1-7 * 1</C>{" "}
          并不是“第一个周一”；它会在每个周一以及每月 1 到 7 日的每一天触发（1 月 19 日、1 月 26 日、2 月 1 日、2 月 2 日）。要表示第一个周一，请使用{" "}
          <C>0 0 * * 1#1</C>。
        </P>
      </Section>

      <Section title="5 字段、6 字段（含秒）与 Quartz">
        <List>
          <Item>
            <strong>Unix cron（5 个字段）</strong>：分钟、小时、日、月、星期。crontab 文件使用的就是这种格式，最小单位是一分钟。
          </Item>
          <Item>
            <strong>秒在最前面的 6 字段格式</strong>：cron-parser 和其他一些 JavaScript 调度器使用这种格式。<C>0 30 9 * * *</C>{" "}
            表示每天 09:30:00，<C>*/10 * * * * *</C> 每 10 秒运行一次（10:07:10、10:07:20、10:07:30）。
          </Item>
          <Item>
            <strong>
              <Ext href="https://www.quartz-scheduler.org/documentation/quartz-2.3.0/tutorials/crontrigger.html">
                Quartz
              </Ext>
            </strong>
            （Java）：6 或 7 个字段，秒在最前面，最后可以有一个可选的年份字段。两个日期字段中必须有一个是 <C>?</C>，星期的取值为 1-7，其中 1 表示周日。
          </Item>
        </List>
        <P>
          本解析器使用 Unix 的编号方式，所以粘贴进来的 Quartz 表达式含义可能不同：Quartz 的 <C>0 0 12 ? * 2</C>{" "}
          是周一中午，但在这里 2 表示周二。带年份的 7 字段表达式会被拒绝，并提示“too many fields”。在不同系统之间复制调度之前，请先确认目标系统使用哪种方言。
        </P>
      </Section>

      <Section title="时区和夏令时">
        <P>
          cron 守护进程按它自己的时区对表达式求值，而在许多服务器和托管调度服务上，这个时区是 UTC。在 UTC 机器上，<C>0 9 * * *</C>{" "}
          在 09:00 UTC 运行，冬季相当于纽约时间 04:00。本工具按你浏览器的时区对表达式求值，并以 UTC 输出，所以在一台 1 月份设为柏林时区的笔记本电脑上，<C>0 9 * * *</C>{" "}
          会列出 <C>08:00:00.000Z</C>。如果你的服务器运行在 UTC，只有当你自己的时钟也是 UTC 时，输出中的小时部分才是任务在服务器上实际运行的小时。
        </P>
        <P>
          夏令时会让本地调度相对于 UTC 发生偏移。把时区设为 <C>America/New_York</C> 时，<C>0 9 * * *</C>{" "}
          在 2026 年 3 月 7 日之前于 14:00Z 运行，从 3 月 8 日起则于 13:00Z 运行。在那天夜里，02:30 并不存在，cron-parser 会把{" "}
          <C>30 2 * * *</C> 改为在本地时间 03:30 运行；在 2026 年 11 月 1 日，01:30 会出现两次，而 <C>30 1 * * *</C>{" "}
          只运行一次。其他 cron 实现对这些时段的处理方式不同，所以请让任务避开 01:00 到 03:00 这段时间，或者按 UTC 调度。要把运行时间与日志对照，可以{" "}
          <ToolLink id="epoch-converter" locale="zh-Hans">把运行时间转换为 Unix 时间戳</ToolLink>。
        </P>
      </Section>

      <Section title="在代码中解析 cron">
        <P>
          同一个库也可以在 Node.js 中运行。传入 <C>tz</C> 可以固定时区，传入 <C>currentDate</C>{" "}
          可以从某个固定时刻开始计算：
        </P>
        <Pre label="JavaScript（npm install cron-parser）">{`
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
          在 Python 中，<Ext href="https://pypi.org/project/croniter/">croniter</Ext> 可以完成同样的工作：
        </P>
        <Pre label="Python（pip install croniter）">{`
from datetime import datetime, timezone
from croniter import croniter

base = datetime(2026, 1, 15, 10, 7, tzinfo=timezone.utc)
schedule = croniter("*/15 9-17 * * 1-5", base)

for _ in range(3):
    print(schedule.get_next(datetime).isoformat())
`}</Pre>
        <P>
          用 <C>try</C>/<C>catch</C> 包裹 <C>CronExpressionParser.parse</C>{" "}
          就可以兼作校验器：遇到超出范围的值、未知字符或超过六个字段时，它会抛出异常。关于这种格式的背景知识，请参阅{" "}
          <Ext href="https://en.wikipedia.org/wiki/Cron">Wikipedia</Ext>。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何读懂 cron 表达式？",
      answer:
        "从左到右读五个字段：分钟、小时、日、月和星期。星号表示任意值，所以 30 3 * * * 表示每天 3 点的第 30 分钟，也就是每天 03:30。如果有六个字段，第一个就是秒。",
    },
    {
      question: "cron 中的 */5 是什么意思？",
      answer:
        "它是一个步长：从字段的最小值开始，每隔五个取一个值。在分钟字段中，*/5 表示第 0、5、10 分钟，依此类推直到 55，所以任务每 5 分钟运行一次。指定起始值会改变偏移：5/15 表示第 5、20、35 和 50 分钟。",
    },
    {
      question: "如何查看 cron 任务接下来的运行时间？",
      answer:
        "把表达式粘贴到上面的解析器中，选择要显示几次运行（最多 20 次），然后点击“解析表达式”。工具会以 ISO 8601 UTC 时间戳列出接下来的运行时间，按你浏览器的时区计算。在代码中，cron-parser 的 take() 或 croniter 的 get_next() 会返回同样的列表。",
    },
    {
      question: "5 字段和 6 字段的 cron 有什么区别？",
      answer:
        "5 字段表达式从分钟开始，所以最短间隔是一分钟。6 字段表达式在最前面加了一个秒字段，cron-parser 等库支持这种格式：0 30 9 * * * 表示每天 09:30:00。Quartz 也把秒放在最前面，并允许第七个字段表示年份。",
    },
    {
      question: "cron 使用 UTC 还是本地时间？",
      answer:
        "cron 使用运行它的机器或服务的时区，而许多服务器和托管调度服务使用 UTC。本工具按你浏览器的时区对表达式求值，并以 UTC 输出结果。如果任务在意料之外的时间触发，请对比服务器的时区和你预想的时区。",
    },
    {
      question: "cron 中的 L 和 # 是什么意思？",
      answer:
        "L 表示最后：日字段中的 L 是每月最后一天，星期字段中的 5L 是最后一个周五。# 用来选取每月第 N 个星期几，所以 1#1 是第一个周一，2#3 是第三个周二。两者都是扩展语法，经典的 Unix crontab 不接受，但 cron-parser 支持。",
    },
  ],
};
