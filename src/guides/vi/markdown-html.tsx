import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion shown below is asserted in
// src/tools/__tests__/markdown-html-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Trình chuyển đổi Markdown sang HTML, và HTML ngược lại sang Markdown",
  features: [
    "Markdown sang HTML ngay khi bạn gõ, hỗ trợ bảng và gạch ngang chữ của GitHub Flavored Markdown",
    "HTML sang Markdown ngay khi bạn gõ, với tiêu đề kiểu ATX và khối code có rào (fenced)",
    "HTML tạo từ Markdown được làm sạch: script, trình xử lý sự kiện và liên kết javascript: đều bị loại bỏ",
    "Nút Hoán đổi để đổi chỗ nội dung của hai trường",
    "Chạy ngay trong trình duyệt của bạn",
  ],
  body: (
    <>
      <Section title="Chuyển đổi Markdown và HTML theo cả hai chiều">
        <P>
          Trang có hai trường, <strong>Markdown</strong> ở trên và <strong>HTML</strong> ở dưới. Gõ
          hoặc dán vào một trong hai và trường còn lại được viết lại sau mỗi lần gõ phím, nên không có
          nút chuyển đổi. Nút tròn <strong>Hoán đổi</strong> nằm giữa hai trường đổi chỗ hai văn bản
          nguyên trạng, không chuyển đổi lại; nó tiện khi bạn muốn đưa một kết quả lên trường kia và
          tiếp tục chỉnh sửa từ đó.
        </P>
        <P>
          Xóa một trường cũng xóa luôn trường kia, nên nó không bao giờ hiển thị một kết quả không còn
          khớp. Nếu bộ phân tích ném lỗi, trường kia bị làm trống và thông báo xuất hiện trong một
          khung màu đỏ giữa hai trường.
        </P>
        <Pre label="Markdown">{`
# Release notes

This is **bold**, *italic* and \`code\`.

- [Docs](https://example.com)
- Item two
`}</Pre>
        <Pre label="HTML">{`
<h1>Release notes</h1>
<p>This is <strong>bold</strong>, <em>italic</em> and <code>code</code>.</p>
<ul>
<li><a href="https://example.com">Docs</a></li>
<li>Item two</li>
</ul>
`}</Pre>
      </Section>

      <Section title="Công cụ đọc biến thể Markdown nào">
        <P>
          Markdown sang HTML dùng bộ phân tích <Ext href="https://marked.js.org/">marked</Ext> với
          các thiết lập mặc định, tuân theo{" "}
          <Ext href="https://spec.commonmark.org/">CommonMark</Ext> cùng các phần mở rộng của{" "}
          <Ext href="https://github.github.com/gfm/">GitHub Flavored Markdown</Ext>. Trên thực tế
          điều đó có nghĩa là:
        </P>
        <List>
          <Item>
            Bảng dùng dấu gạch đứng trở thành <C>{"<table>"}</C> với <C>{"<thead>"}</C> và{" "}
            <C>{"<tbody>"}</C>.
          </Item>
          <Item>
            <C>~~old~~ new</C> trở thành <C>{"<p><del>old</del> new</p>"}</C>.
          </Item>
          <Item>
            Một khối rào có ngôn ngữ, chẳng hạn <C>```js</C>, thêm{" "}
            <C>class=&quot;language-js&quot;</C> vào phần tử <C>{"<code>"}</C>, sẵn sàng cho một
            trình tô sáng cú pháp.
          </Item>
          <Item>
            Một lần ngắt dòng đơn bên trong đoạn văn được giữ là ký tự xuống dòng trong HTML, không
            biến thành <C>{"<br>"}</C>: <C>line one</C> và <C>line two</C> trên hai dòng vẫn nằm trong
            một <C>{"<p>"}</C>. Hãy kết thúc dòng bằng hai dấu cách hoặc một dấu gạch chéo ngược, hoặc
            để một dòng trống, để ngắt dòng.
          </Item>
        </List>
      </Section>

      <Section title="HTML sang Markdown">
        <P>
          Chiều ngược lại dùng{" "}
          <Ext href="https://github.com/mixmark-io/turndown">Turndown</Ext>, được thiết lập để viết
          tiêu đề kiểu <C>#</C>, khối code có rào và <C>*</C> cho nhấn mạnh. Danh sách dùng <C>*</C>{" "}
          theo sau là ba dấu cách, điều mà mọi trình hiển thị Markdown đều chấp nhận.
        </P>
        <Pre label="HTML">{`
<h2>Install</h2><p>Run <code>npm i</code> then <a href="https://example.com">read the docs</a>.</p><ul><li>One</li><li>Two</li></ul><pre><code>npm test</code></pre>
`}</Pre>
        <Pre label="Markdown">{`
## Install

Run \`npm i\` then [read the docs](https://example.com).

*   One
*   Two

\`\`\`
npm test
\`\`\`
`}</Pre>
        <P>
          Các ký tự có ý nghĩa trong Markdown được escape khi chúng xuất hiện trong văn bản thường:{" "}
          <C>{"<p>Use * and _ literally</p>"}</C> trở thành <C>Use \* and \_ literally</C>.
        </P>
      </Section>

      <Section title="Những gì không giữ được qua vòng chuyển đổi">
        <P>
          Markdown có ít tính năng hơn HTML, nên chuyển HTML sang Markdown sẽ mất những gì không có
          dạng tương đương trong Markdown. Các trường hợp sau lấy trực tiếp từ trình chuyển đổi:
        </P>
        <Table
          caption="HTML bị thay đổi khi chuyển sang Markdown"
          head={["Đầu vào HTML", "Đầu ra Markdown", "Lý do"]}
          rows={[
            [
              <C key="i">{"<table>...<th>Name</th>...<td>a</td>..."}</C>,
              "Mỗi ô thành một đoạn văn riêng",
              "Bảng không nằm trong các quy tắc HTML sang Markdown được dùng ở đây",
            ],
            [
              <C key="i">{"<p><del>old</del> <b>new</b> <i>it</i></p>"}</C>,
              <C key="o">{"old **new** *it*"}</C>,
              "In đậm và in nghiêng được giữ, gạch ngang chữ bị bỏ",
            ],
            [
              <C key="i">{`<div><span style="color:red">red</span></div>`}</C>,
              <C key="o">red</C>,
              "Các thẻ không có dạng Markdown chỉ giữ lại văn bản",
            ],
            [
              <C key="i">{"<style>p{color:red}</style><p>Hi</p><script>alert(1)</script>"}</C>,
              <C key="o">Hi</C>,
              "Khối script và style là code, nên bị bỏ hoàn toàn",
            ],
          ]}
        />
      </Section>

      <Section title="HTML thô trong Markdown được làm sạch">
        <P>
          Markdown cho phép HTML thô, và bộ phân tích cho nó đi qua đúng như CommonMark yêu cầu. Vì
          trường HTML được dùng để dán vào một trang web, HTML được tạo ra sau đó đi qua{" "}
          <Ext href="https://github.com/cure53/DOMPurify">DOMPurify</Ext> trước khi hiển thị, như ghi
          chú dưới trường cho biết. Script, phần tử <C>iframe</C>, các thuộc tính trình xử lý sự kiện
          như <C>onerror</C> và đích liên kết <C>javascript:</C> bị loại bỏ; các thẻ vô hại như{" "}
          <C>{"<kbd>"}</C>, <C>{"<details>"}</C> và <C>{"<img>"}</C> được giữ lại.
        </P>
        <Pre label="Markdown">{`
Hi <img src="x" onerror="alert(1)"> [click](javascript:alert(1)) <kbd>Ctrl</kbd>
`}</Pre>
        <Pre label="HTML">{`
<p>Hi <img src="x"> <a>click</a> <kbd>Ctrl</kbd></p>
`}</Pre>
        <P>
          Một trường Markdown chỉ chứa <C>{"<script>alert(1)</script>"}</C> cho ra một trường HTML
          trống. Việc làm sạch cũng chuẩn hóa markup: giá trị thuộc tính luôn được đặt trong dấu
          nháy, và các ký tự như <C>&quot;</C> mà bộ phân tích đã escape được viết thành ký tự thường
          ở những chỗ HTML cho phép. Nội dung bạn tự gõ hoặc dán vào trường HTML không được làm sạch,
          vì văn bản đó chỉ được chuyển sang Markdown.
        </P>
      </Section>

      <Section title="Các cách dùng phổ biến">
        <List>
          <Item>
            Biến một README hoặc một mục changelog thành HTML cho website, bản tin hoặc một trường
            CMS.
          </Item>
          <Item>
            Chuyển một trang từ CMS hoặc trình soạn thảo văn bản định dạng sang Markdown cho một
            repository tài liệu.
          </Item>
          <Item>
            Kiểm tra một đoạn Markdown sẽ được phân tích ra sao, ví dụ một danh sách hay một khối code
            có rào có được nhận ra hay không.
          </Item>
        </List>
        <P>
          Để xem kết quả hiển thị thay vì mã nguồn HTML, hãy dùng{" "}
          <ToolLink id="markdown-preview" locale="vi">
            trình xem trước Markdown
          </ToolLink>
          . Để thụt lề HTML được tạo ra, hãy dán nó vào{" "}
          <ToolLink id="html-formatter" locale="vi">
            trình định dạng HTML
          </ToolLink>
          , và để hiển thị HTML dưới dạng văn bản nguyên văn trên một trang, hãy escape nó bằng{" "}
          <ToolLink id="html-encoder" locale="vi">
            bộ mã hóa HTML
          </ToolLink>
          . Bắt đầu một README từ đầu?{" "}
          <ToolLink id="readme-generator" locale="vi">
            Trình tạo README
          </ToolLink>{" "}
          dựng phần Markdown giúp bạn.
        </P>
      </Section>

      <Section title="Quyền riêng tư">
        <P>
          Cả hai trình chuyển đổi đều là thư viện JavaScript chạy trong trình duyệt của bạn. Công cụ
          không gửi yêu cầu mạng nào kèm văn bản của bạn và không lưu trữ nó, nên bản nháp, tài liệu
          nội bộ và bài viết chưa xuất bản vẫn nằm trên thiết bị của bạn.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Làm thế nào để chuyển Markdown sang HTML?",
      answer:
        "Dán Markdown vào trường Markdown. HTML xuất hiện trong trường HTML ngay khi bạn gõ, theo các quy tắc CommonMark cùng bảng và gạch ngang chữ của GitHub Flavored Markdown.",
    },
    {
      question: "Tôi có thể chuyển HTML ngược lại sang Markdown không?",
      answer:
        "Có. Dán HTML vào trường HTML và trường Markdown được viết lại ngay khi bạn gõ, với tiêu đề #, khối code có rào và * cho nhấn mạnh cũng như các mục danh sách.",
    },
    {
      question: "Tại sao bảng HTML của tôi biến mất khi chuyển sang Markdown?",
      answer:
        "Các quy tắc HTML sang Markdown được dùng ở đây không hỗ trợ bảng, nên văn bản của mỗi ô trở thành một đoạn văn riêng. Gạch ngang chữ và các thẻ định kiểu như span cũng bị bỏ, chỉ giữ lại văn bản.",
    },
    {
      question: "Trình chuyển đổi có loại bỏ thẻ script khỏi Markdown không?",
      answer:
        "Có. HTML tạo từ Markdown được làm sạch bằng DOMPurify, nên thẻ script, iframe, các thuộc tính trình xử lý sự kiện như onerror và liên kết javascript: đều bị loại bỏ. HTML vô hại như kbd, details và img được giữ lại.",
    },
    {
      question: "Văn bản của tôi có bị tải lên đâu không?",
      answer:
        "Không. Cả hai chiều chuyển đổi đều chạy trong trình duyệt của bạn và công cụ không gửi hay lưu trữ đầu vào của bạn.",
    },
  ],
};
