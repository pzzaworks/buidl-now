import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every description, normalized field list, run list and error below is asserted
// in src/tools/__tests__/crontab-guru-guide.test.tsx.

const exampleRows = [
  ["*/15 * * * *", "每 15 分钟", "*/15 * * * *"],
  ["0 9 * * MON-FRI", "在第 0 分钟, 在第 9 小时, 在每周第 1-5 天", "0 9 * * 1-5"],
  ["0 */2 * * *", "在第 0 分钟, 每 2 小时", "0 */2 * * *"],
  ["30 4 1,15 * *", "在第 30 分钟, 在第 4 小时, 在每月第 1,15 天", "30 4 1,15 * *"],
  ["0 12 * JAN,JUL *", "在第 0 分钟, 在第 12 小时, 在第 1,7 月", "0 12 * 1,7 *"],
  ["5 4 * * sun", "在第 5 分钟, 在第 4 小时, 在星期日", "5 4 * * 0"],
  ["@weekly", "在第 0 分钟, 在第 0 小时, 在星期日", "0 0 * * 0"],
  ["@yearly", "在第 0 分钟, 在第 0 小时, 在每月第 1 天, 在一月", "0 0 1 1 *"],
  ["23 0-20/2 * * *", "按计划运行", "23 0-20/2 * * *"],
].map(([expression, description, fields]) => [<C key="e">{expression}</C>, description, <C key="f">{fields}</C>]);

export const guide: ToolGuide = {
  heading: "Crontab Guru：解释 crontab 调度",
  features: [
    "用通俗的语言描述 5 字段的 crontab 调度",
    "字段明细，其中名称和宏都被规范化为数字",
    "以 ISO 8601 UTC 格式列出接下来的 5 次运行时间",
    "支持标准宏：@yearly、@annually、@monthly、@weekly、@daily 和 @hourly",
    "十二个常用表达式，一键载入",
  ],
  body: (
    <>
      <Section title="解释一行 crontab">
        <P>
          把 crontab 行中的五个调度字段输入到 <strong>Cron 表达式</strong>{" "}
          中，然后点击 <strong>解析表达式</strong> 或按 Enter。不要包含命令部分：应输入{" "}
          <C>30 4 1,15 * *</C>，而不是 <C>30 4 1,15 * * /usr/local/bin/backup.sh</C>。结果包含三个部分：
        </P>
        <List>
          <Item>一句话的调度描述；</Item>
          <Item>
            <strong>字段明细</strong>，在每个字段的名称（分钟、小时、日（月）、月、日（周））下显示规范化之后实际生效的值；
          </Item>
          <Item>
            <strong>接下来 5 次执行时间（UTC）</strong>，以 ISO 8601 时间戳表示。
          </Item>
        </List>
        <P>
          <strong>常用 Cron 表达式</strong> 列表中有十二个典型调度，每个都标有它的描述，点击即可载入。解析在你的浏览器中使用开源的{" "}
          <Ext href="https://www.npmjs.com/package/cron-parser">cron-parser</Ext> 库完成；不会向服务器发送任何内容。
        </P>
      </Section>

      <Section title="crontab 的五个字段">
        <Pre label="crontab 行">{`
┌───────── minute (0-59)
│ ┌─────── hour (0-23)
│ │ ┌───── day of month (1-31)
│ │ │ ┌─── month (1-12 or JAN-DEC)
│ │ │ │ ┌─ day of week (0-7 or SUN-SAT, 0 and 7 are Sunday)
│ │ │ │ │
30 4 1,15 * *  /usr/local/bin/backup.sh
`}</Pre>
        <P>
          每个字段可以是表示任意值的 <C>*</C>、一个数字、一个列表（<C>1,15</C>）、一个范围（<C>1-5</C>）或一个步长（<C>*/15</C>、<C>0-20/2</C>）。月份和星期的名称不区分大小写。这种格式在{" "}
          <Ext href="https://man7.org/linux/man-pages/man5/crontab.5.html">crontab(5)</Ext> 手册页中有说明；POSIX 的基础定义则见{" "}
          <Ext href="https://pubs.opengroup.org/onlinepubs/9799919799/utilities/crontab.html">
            POSIX crontab
          </Ext>{" "}
          规范，其中不包括名称、步长和宏。
        </P>
      </Section>

      <Section title="调度示例">
        <P>
          下表列出了工具为每个表达式显示的描述和规范化后的字段。名称会变成数字，表示周日的 <C>7</C> 会变成 <C>0</C>，宏会被展开：
        </P>
        <Table
          caption="crontab 示例，以及工具给出的描述和字段明细"
          head={["表达式", "描述", "字段明细"]}
          rows={exampleRows}
        />
        <P>
          描述由简短的短语拼成，覆盖普通数字、列表、范围和 <C>*/n</C>{" "}
          步长。对于超出这些范围的形式，例如带步长的范围（<C>0-20/2</C>）、<C>L</C>、<C>#</C>，或者同时设置了两个日期字段的调度，工具会显示{" "}
          <C>按计划运行</C>，而不是去猜测，此时应查看运行时间列表。
        </P>
      </Section>

      <Section title="后续运行时间与时区">
        <P>
          运行时间按你浏览器的本地时区计算，并以 UTC 输出。从 10:07 UTC 开始，<C>*/15 * * * *</C> 会列出：
        </P>
        <Pre label="接下来 5 次执行时间（UTC）">{`
1.  2026-01-15T10:15:00.000Z
2.  2026-01-15T10:30:00.000Z
3.  2026-01-15T10:45:00.000Z
4.  2026-01-15T11:00:00.000Z
5.  2026-01-15T11:15:00.000Z
`}</Pre>
        <P>
          对于固定的小时，时区就很重要了。服务器上的 cron 守护进程使用服务器的时区（通常是 UTC），所以 <C>0 9 * * *</C>{" "}
          在那里于 09:00 运行。在冬季设为柏林时区的浏览器中，工具会把同一个表达式列为 <C>08:00:00.000Z</C>，因为它求值的是柏林时间 09:00。请用服务器的时钟来核对 UTC 时间，而不是用你自己的时钟。
        </P>
      </Section>

      <Section title="常见错误">
        <List>
          <Item>
            <strong>同时设置日字段和星期字段</strong>：只要任一字段匹配，cron 就会运行。<C>0 0 1-7 * 1</C>{" "}
            会在每个周一以及每月 1 到 7 日的每一天触发，而不只是在第一个周一，工具也会在描述下方注明这一点。因此，覆盖每一天的字段（例如 <C>1-31</C>）会让调度变成每天运行：{" "}
            <C>0 0 1-31 * 1</C> 会显示为 <C>0 0 * * *</C>，即 <C>每天午夜</C>。
          </Item>
          <Item>
            <strong>以 <C>*</C> 开头的日期字段</strong>会反转这条规则。此时 Vixie cron 和 cronie 只在两个字段都匹配的日子运行，所以 <C>0 0 */2 * 1</C>{" "}
            只在落在每月奇数日的周一触发（2026 年 1 月是 5 日和 19 日），而不是每个周一加上每个奇数日。运行时间列表遵循这条规则，而 cron-parser 本身并不遵循。
          </Item>
          <Item>
            <strong>六个字段</strong>：crontab 没有秒字段，所以 <C>0 30 9 * * *</C> 会被拒绝，并显示{" "}
            <C>
              crontab 调度必须恰好包含 5 个字段（分钟 小时 日 月 星期），或使用 @daily 等宏。
            </C>{" "}
            对于没有可显示调度的 <C>@reboot</C>，以及 cron 没有定义的宏（例如 <C>@midnight</C>），也会显示同样的信息。
          </Item>
          <Item>
            <strong>超出范围的值</strong>：<C>60 * * * *</C> 会显示{" "}
            <C>Constraint error, got value 60 expected range 0-59</C>，<C>0 0 * * 8</C> 会显示{" "}
            <C>Constraint error, got value 8 expected range 0-7</C>。
          </Item>
          <Item>
            <strong>不支持的字符</strong>：<C>a b c d e</C> 会显示{" "}
            <C>Invalid characters, got value: a</C>。
          </Item>
          <Item>
            <strong>扩展语法</strong>：工具还接受 cron-parser 的扩展 <C>L</C>、<C>#</C> 和 <C>?</C>。标准的 Vixie cron 和 cronie 不支持它们，所以请在实际运行这些调度的系统上测试。
          </Item>
          <Item>
            <strong>百分号</strong>：在真实 crontab 行的命令部分中，未转义的 <C>%</C> 会开始标准输入，所以 <C>date +%F</C> 必须写成{" "}
            <C>date +\%F</C>。
          </Item>
        </List>
      </Section>

      <Section title="相关工具">
        <P>
          如果需要最多 20 次运行时间、带秒的 6 字段表达式以及完整的语法参考，请使用{" "}
          <ToolLink id="cron-parser" locale="zh-Hans">CRON 表达式解析器</ToolLink>。如果想通过下拉菜单而不是手动输入来构建表达式，请使用{" "}
          <ToolLink id="cron-generator" locale="zh-Hans">CRON 表达式生成器</ToolLink>。要把运行时间与日志中的 Unix 时间戳进行对比，请使用{" "}
          <ToolLink id="epoch-converter" locale="zh-Hans">Epoch 时间戳转换器</ToolLink>。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "crontab 中的 */15 * * * * 是什么意思？",
      answer:
        "它表示每 15 分钟运行一次：每天每小时的第 0、15、30 和 45 分钟。分钟字段中的 */15 是在整个 0-59 范围上的步长。",
    },
    {
      question: "如何让 cron 任务只在工作日运行？",
      answer:
        "在星期字段中填入 1-5（或 MON-FRI）。0 9 * * 1-5 会在周一到周五的 09:00 运行，工具将其描述为“在第 0 分钟, 在第 9 小时, 在每周第 1-5 天”。",
    },
    {
      question: "在 cron 中周日是 0 还是 7？",
      answer:
        "两者都是。星期字段中的 0 和 7 都表示周日，工具在字段明细中会把 7 规范化为 0。周一是 1，周六是 6。",
    },
    {
      question: "为什么工具拒绝了我的 6 字段表达式？",
      answer:
        "crontab 行恰好有五个调度字段，从分钟开始。用于秒的第六个字段是某些库和调度器的特性，而不是 cron 的。对于 6 字段表达式，请使用本站的 CRON 表达式解析器。",
    },
    {
      question: "cron 使用哪个时区？",
      answer:
        "使用运行 cron 守护进程的机器或服务的时区，在许多服务器上是 UTC。本工具按你浏览器的时区对调度求值，并以 UTC 列出运行时间，所以在依赖某个固定小时之前，请先确认服务器的时区。",
    },
  ],
};
