import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every result shown below is asserted against compareLists in
// src/tools/__tests__/list-comparer.test.tsx.

export const guide: ToolGuide = {
  heading: "列表比较：找出两个列表之间的差异",
  features: [
    "列出仅在列表 1 中、仅在列表 2 中以及两个列表中都有的条目",
    "每行一项，自动去掉首尾空格并忽略空行",
    "每个结果中的重复项只列出一次",
    "每个结果都显示条目数",
    "一键复制每个结果",
    "在浏览器中运行",
  ],
  body: (
    <>
      <Section title="比较两个列表">
        <P>
          把一个列表粘贴到 <strong>列表 1</strong>，另一个粘贴到 <strong>列表 2</strong>，每行一项，然后点击{" "}
          <strong>比较列表</strong>。你会得到三个结果，每个都带有条目数和复制按钮：
          <strong>仅在列表 1 中</strong>、<strong>仅在列表 2 中</strong> 和{" "}
          <strong>两个列表中都有</strong>。
        </P>
        <P>规则简单而精确：</P>
        <List>
          <Item>每一行是一个条目。行首和行尾的空格与制表符会被去掉。</Item>
          <Item>空行会被忽略。</Item>
          <Item>
            匹配是精确的，并且区分大小写：<C>Bob@example.com</C> 和{" "}
            <C>bob@example.com</C> 是不同的条目。
          </Item>
          <Item>
            结果中的重复项会被去除。每个结果中一个条目只列出一次，顺序按它在所属列表中首次出现的位置（“两个列表中都有”按列表 1 的顺序）。
          </Item>
        </List>
        <P>
          比较在你的浏览器中进行；工具不会发送或保存你的列表。
        </P>
      </Section>

      <Section title="三步比较两个列表">
        <List ordered>
          <Item>把第一个列表粘贴到列表 1，每行一项。</Item>
          <Item>把第二个列表粘贴到列表 2。</Item>
          <Item>
            点击 <strong>比较列表</strong>，然后用标题旁边的复制图标复制你需要的结果。
            <strong>重置</strong> 会清空两个列表。
          </Item>
        </List>
      </Section>

      <Section title="仅在列表 1 中、仅在列表 2 中、两个列表中都有">
        <P>
          这三个结果就是基本的集合运算。设 A 为列表 1、B 为列表 2，
          <strong>仅在列表 1 中</strong> 是差集 A 减 B，
          <strong>仅在列表 2 中</strong> 是 B 减 A，<strong>两个列表中都有</strong> 是 A 与 B
          的交集。两个“仅在”结果合起来就是对称差：恰好只出现在其中一个列表里的所有条目。
        </P>
        <Pre label="示例">{`
列表 1：apple, banana, orange（每行一项）
列表 2：banana, grape, orange

仅在列表 1 中（1）：apple
仅在列表 2 中（1）：grape
两个列表中都有（2）：banana, orange
`}</Pre>
        <P>
          在维恩图中，<C>apple</C> 只在左边的圆里，<C>grape</C> 只在右边的圆里，
          <C>banana</C> 和 <C>orange</C> 则位于重叠部分。
        </P>
      </Section>

      <Section title="常见用途">
        <P>
          典型的工作包括：找出哪些新闻订阅者没有出现在 CRM 导出数据中，哪些 SKU 在仓库报表里有但商店里没有，或者在两次导出之间有哪些用户名加入或离开了某个群组。下面是一份带有常见杂乱情况的邮箱列表，包含多余的空格、重复项以及大小写不一致：
        </P>
        <Pre label="邮箱列表">{`
列表 1：
alice@example.com
Bob@example.com
  alice@example.com
carol@example.com

列表 2：
bob@example.com
carol@example.com
dave@example.com

仅在列表 1 中（2）：alice@example.com, Bob@example.com
仅在列表 2 中（2）：bob@example.com, dave@example.com
两个列表中都有（1）：carol@example.com
`}</Pre>
        <P>
          缩进的重复项 <C>alice@example.com</C> 会被去掉首尾空格并只列出一次，但{" "}
          <C>Bob@example.com</C> 和 <C>bob@example.com</C> 因为大小写不同而不匹配。解决方法见下面的技巧。
        </P>
        <SubSection title="比较 Excel 或 Google Sheets 的列">
          <P>
            在电子表格中选中一列，复制后粘贴到列表 1；对另一列做同样的操作，粘贴到列表 2。每个单元格都会单独占一行，而且由于每行都会去掉首尾空白，Windows 换行符也能正确处理。请一次只复制一列：如果复制了多列，每一行会被粘贴成一行、单元格之间用制表符分隔，整行会变成一个条目。
          </P>
        </SubSection>
        <SubSection title="比较钱包地址列表">
          <P>
            把白名单与代币持有者或空投领取者进行比较也是同样的做法，只有一个需要注意的地方。以太坊地址经常以大小写混合的{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-55">EIP-55 校验和</Ext>{" "}
            格式书写，而很多导出数据使用小写。<C>0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed</C>{" "}
            和它的小写形式是同一个地址，但文本不同，所以不会匹配。请先用{" "}
            <ToolLink id="case-converter" locale="zh-Hans">命名格式转换器</ToolLink>{" "}
            把两个列表都转成小写。要检查或生成单个地址的校验和形式，请使用{" "}
            <ToolLink id="address-checksum" locale="zh-Hans">地址校验和</ToolLink> 工具。
          </P>
        </SubSection>
      </Section>

      <Section title="获得干净结果的技巧">
        <Table
          caption="常见问题及解决方法"
          head={["问题", "解决方法"]}
          rows={[
            [
              "同一条目的大小写不同",
              <>
                先把两个列表都<ToolLink id="case-converter" locale="zh-Hans">统一成相同的大小写</ToolLink>
              </>,
            ],
            [
              "逗号分隔的列表写在一行里",
              "先在编辑器中把每个逗号替换成换行；整行只算作一个条目",
            ],
            [
              "需要按字母顺序排列结果",
              <>
                把结果粘贴到 <ToolLink id="line-sorter" locale="zh-Hans">行排序器</ToolLink> 中
              </>,
            ],
            [
              "单个列表内部有重复项",
              <>
                结果已经去重；要清理单个列表，请使用{" "}
                <ToolLink id="remove-duplicates" locale="zh-Hans">去除重复行</ToolLink>
              </>,
            ],
          ]}
        />
        <P>
          只有行两端的空格会被去掉。条目内部的空格仍然计入，所以带两个空格的{" "}
          <C>New  York</C> 与 <C>New York</C> 不匹配。
        </P>
      </Section>

      <Section title="列表比较与文本比较">
        <P>
          列表比较不关心顺序和位置：它只看某个条目是否存在于另一个列表中。对于邮箱、ID 或地址这类集合数据，这正是你需要的。当顺序很重要时，例如比较文档、合约或配置文件的两个版本，请使用{" "}
          <ToolLink id="text-comparer" locale="zh-Hans">考虑顺序的文本比较工具</ToolLink>
          ，它会在原位置高亮显示新增和删除的词或字符。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何比较两个列表并找出差异？",
      answer:
        "把每个列表粘贴到各自的输入框中，每行一项，然后点击“比较列表”。“仅在列表 1 中”和“仅在列表 2 中”会显示另一个列表中缺少的条目，每个结果都带有数量和复制按钮。",
    },
    {
      question: "如何找出两个列表中都有的条目？",
      answer:
        "点击“比较列表”后，“两个列表中都有”结果会显示同时出现在两个列表中的每个条目，每项只列一次，顺序与列表 1 相同。这就是两个列表的交集。",
    },
    {
      question: "比较区分大小写吗？",
      answer:
        "区分。条目必须完全一致，所以 Apple 和 apple 是不同的。如果不需要区分大小写，请先用命名格式转换器把两个列表转成相同的大小写。",
    },
    {
      question: "可以比较逗号分隔的列表吗？",
      answer:
        "不能直接比较：每一行是一个条目，所以逗号分隔的一行会被当作单个条目。请先把逗号替换成换行，例如使用编辑器中的查找和替换功能。",
    },
    {
      question: "如何在线比较两个 Excel 列？",
      answer:
        "从 Excel 或 Google Sheets 中复制一列并粘贴到列表 1，再把另一列粘贴到列表 2，然后点击“比较列表”。每个单元格会变成一行；请一次只复制一列，因为多列的一行会被当作单个条目。",
    },
    {
      question: "重复项会被去除吗？",
      answer:
        "会，在结果中去除。如果某个条目在一个列表中出现多次，它在所属结果中只会列出一次。你的输入不会被修改。",
    },
  ],
};
