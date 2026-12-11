import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every expression and description below is asserted in
// src/tools/__tests__/cron-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Cron 表达式生成器",
  features: [
    "通过下拉菜单生成 5 字段的 cron 表达式",
    "六个一键预设，覆盖常见的调度计划",
    "分钟和小时的步长值，以及工作日和周末集合",
    "用通俗的语言描述表达式",
    "一键复制表达式",
    "在浏览器中运行",
  ],
  body: (
    <>
      <Section title="通过下拉菜单生成 cron 表达式">
        <P>
          在 <strong>分钟</strong>、<strong>小时</strong>、<strong>日（月）</strong>、<strong>月</strong> 和{" "}
          <strong>星期</strong> 这五个下拉菜单中各选一个值，<strong>Cron 表达式</strong>{" "}
          字段就会随之更新，旁边还有一个复制按钮。在它下方，<strong>易读描述</strong>{" "}
          框会用通俗的语言把表达式复述一遍，方便你确认生成的就是你想要的。每个字段的初始值都是{" "}
          <strong>每次（*）</strong>，对应 <C>* * * * *</C>，即“每分钟”；<strong>恢复默认</strong>{" "}
          会把你带回这个状态。
        </P>
        <P>
          <strong>快速预设</strong> 这一行会一次性填好全部五个字段：每分钟、每小时、每天午夜、每天正午、每周一上午 9
          点和每个工作日上午 9 点。预设只是一个起点；之后可以修改任意下拉菜单。例如，“每个工作日上午 9 点”会设置{" "}
          <C>0 9 * * 1-5</C>，描述为“在第 0 分钟, 在 9:00, 在工作日”。
        </P>
      </Section>

      <Section title="每个下拉菜单提供的选项">
        <Table
          caption="每个字段可用的值"
          head={["字段", "选项", "范围"]}
          rows={[
            ["分钟", <>每次、<C>*/5</C>、<C>*/10</C>、<C>*/15</C>、<C>*/30</C>，或单个分钟</>, "0-59"],
            ["小时", <>每次、<C>*/2</C>、<C>*/4</C>、<C>*/6</C>、<C>*/12</C>，或单个小时</>, "0-23"],
            ["日（月）", "每次，或单个日期", "1-31"],
            ["月", "每次，或按名称选择月份（以数字形式保存）", "1-12"],
            ["星期", <>每次、工作日（<C>1-5</C>）、周末（<C>0,6</C>），或单个星期几</>, "0-6，星期日为 0"],
          ]}
        />
        <P>
          小时列表以 <C>09:00</C> 的形式显示数值，便于浏览，但写入表达式的只有小时；分钟取自“分钟”字段。因此，分钟 30 加上小时{" "}
          <C>*/2</C> 得到 <C>30 */2 * * *</C>，即“在第 30 分钟, 每 2 小时”；而分钟 0、小时 0、日（月）1 和月份一月得到{" "}
          <C>0 0 1 1 *</C>，即“在第 0 分钟, 在 0:00, 在每月的第 1 天, 在一月”。
        </P>
        <P>
          下拉菜单涵盖单个值、几个步长值以及两个工作日集合。cron 本身还接受 <C>0,30</C> 这样的列表、<C>9-17</C>{" "}
          这样的范围、任意字段上的步长以及月份或星期的名称。要使用这些写法，请复制生成的表达式，手动编辑，然后粘贴到{" "}
          <ToolLink id="cron-parser" locale="zh-Hans">CRON 表达式解析器</ToolLink>{" "}
          中查看接下来的运行时间。解析器的指南中还有完整的语法速查表。
        </P>
      </Section>

      <Section title="正确理解描述">
        <P>
          描述是逐个字段生成、再用逗号连接起来的。它只是一个快速检查，而不是调度模拟器，但它遵循 cron 执行任务时所用的规则：
        </P>
        <List>
          <Item>
            <strong>步长或 <C>*</C> 分钟配合固定小时会运行多次。</strong>
            <C>*/15 9 * * *</C> 被描述为“每 15 分钟, 从 9:00 到 9:45”：共运行四次，分别在 09:00、09:15、09:30 和
            09:45。<C>* 9 * * *</C> 显示为“每分钟, 从 9:00 到 9:59”，共运行 60 次。若只想运行一次，请把“分钟”字段设为一个数字：分钟
            0 加小时 9 得到 <C>0 9 * * *</C>，即“在第 0 分钟, 在 9:00”。
          </Item>
          <Item>
            <strong>步长分钟配合步长小时。</strong><C>*/15 */2 * * *</C> 显示为“每 15 分钟, 每 2
            小时”。两个步长同时生效：任务在每隔一小时的那个小时内每 15 分钟运行一次，从 00:00 到 00:45，然后从 02:00 到
            02:45，依此类推。
          </Item>
          <Item>
            <strong>同时设置日（月）和星期，表示满足其中任一日期即可。</strong>
            <C>0 0 15 * 1</C> 被描述为“在第 0 分钟, 在 0:00, 在每月的第 15 天或在星期一”。标准 cron 会在每月 15
            日<em>以及</em>每个星期一运行它：当两个日期字段都受限时，匹配其中任意一个的日子都算数。
            <Ext href="https://man7.org/linux/man-pages/man5/crontab.5.html">crontab(5) 手册</Ext>{" "}
            对此有明确说明。月份仍然同时限制两者，所以 <C>0 9 1 1 1-5</C> 显示为“在第 0 分钟, 在 9:00,
            在每月的第 1 天或在工作日, 在一月”。如果只想按其中一个日期字段限制，请把另一个保留为“每次”。
          </Item>
          <Item>
            <strong>描述中的时间以 24 小时制显示。</strong>小时 0 是 0:00（午夜），小时 12 是 12:00（正午）。表达式本身也始终使用
            24 小时制。
          </Item>
        </List>
        <P>
          如有疑问，请把表达式粘贴到 <ToolLink id="cron-parser" locale="zh-Hans">CRON 表达式解析器</ToolLink> 或{" "}
          <ToolLink id="crontab-guru" locale="zh-Hans">Crontab Guru</ToolLink> 中，它们会列出实际的后续运行时间。
        </P>
      </Section>

      <Section title="在哪里使用表达式">
        <P>
          输出是 Unix cron 经典的五字段格式，在{" "}
          <Ext href="https://pubs.opengroup.org/onlinepubs/9799919799/utilities/crontab.html">
            POSIX crontab 规范
          </Ext>{" "}
          中有描述。同样的五个字段适用于大多数调度器，只有细微差别：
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
            crontab 中的一行按服务器的时区运行。
            <Ext href="https://docs.github.com/en/actions/writing-workflows/choosing-when-your-workflow-runs/events-that-trigger-workflows#schedule">
              GitHub Actions 的定时任务
            </Ext>{" "}
            始终按 UTC 运行，在运行器繁忙时可能会延迟启动，而且运行频率不会高于每 5 分钟一次。
          </Item>
          <Item>
            <Ext href="https://kubernetes.io/docs/concepts/workloads/controllers/cron-jobs/">
              Kubernetes CronJob
            </Ext>{" "}
            使用控制器的时区，除非你设置了 <C>timeZone</C>。
          </Item>
          <Item>
            Quartz 和 Spring 需要六个或更多字段，并以秒开头，所以本工具生成的五字段表达式在那里需要在开头加一个{" "}
            <C>0</C>。Quartz 还要求在两个日期字段之一中使用 <C>?</C>。
          </Item>
        </List>
        <P>
          由于你选择的小时会按调度器所用的时区来解释，请先确定时区。UTC 服务器上的上午 9 点并不是你办公室的上午 9
          点。要把计划的运行时间转换为 Unix 时间戳以便与日志对照，请使用{" "}
          <ToolLink id="epoch-converter" locale="zh-Hans">Epoch 时间戳转换器</ToolLink>。
        </P>
      </Section>

      <Section title="在浏览器中运行">
        <P>
          当你修改下拉菜单时，表达式及其描述由页面中的 JavaScript 生成。没有任何内容会被发送到服务器或被存储，工具也不会调度或运行任何东西：它只会写出你要粘贴到自己调度器中的文本。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何创建每个工作日上午 9 点运行的 cron 表达式？",
      answer:
        "点击“每个工作日上午 9 点”预设，或者把“分钟”设为 0、“小时”设为 9、“星期”设为“工作日（1-5）”。结果是 0 9 * * 1-5。它会在你所粘贴到的调度器所在时区的 09:00 运行。",
    },
    {
      question: "cron 表达式中的 */15 是什么意思？",
      answer:
        "它是一个步长：从最小值开始，取该字段的每第 15 个值。在分钟字段中，*/15 会在其他字段允许的每个小时的第 0、15、30 和 45 分钟运行。",
    },
    {
      question: "为什么我的任务运行的天数比预期多？",
      answer:
        "如果同时设置了“日（月）”和“星期”，标准 cron 会在其中任意一个匹配时运行任务，描述中也会这样说明：0 0 15 * 1 显示为“在每月的第 15 天或在星期一”，并且会在每月 15 日和每个星期一运行。如果只想按其中一个字段限制，请把另一个保留为“每次（*）”。",
    },
    {
      question: "可以生成带范围或列表的表达式吗？",
      answer:
        "下拉菜单提供单个值、几个步长值以及工作日和周末集合。对于 0,30 这样的列表或 9-17 这样的范围，请复制表达式，手动编辑，然后用 CRON 表达式解析器检查运行时间。",
    },
    {
      question: "cron 生成器会使用我的时区吗？",
      answer:
        "不会。cron 表达式本身没有时区。你选择的小时按运行任务的系统所在时区来解释，在 GitHub Actions 和许多服务器上是 UTC。",
    },
  ],
};
