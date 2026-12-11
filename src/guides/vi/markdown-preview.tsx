import type { ToolGuide } from "@/guides/types";
import { C, Ext, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every input and output below is asserted in
// src/tools/__tests__/markdown-preview-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Xem trước Markdown: thấy Markdown được kết xuất ngay khi gõ",
  features: [
    "Xem trước trực tiếp, cập nhật theo từng lần gõ phím",
    "Cú pháp CommonMark cùng bảng, gạch ngang chữ và danh sách công việc",
    "URL trần được chuyển thành liên kết",
    "Ngắt dòng đơn được giữ nguyên thành ngắt dòng",
    "Cho phép HTML thô và làm sạch nó trước khi kết xuất",
    "Kết quả HTML đã tạo kèm nút sao chép",
    "Chạy ngay trong trình duyệt của bạn",
  ],
  body: (
    <>
      <Section title="Xem trước Markdown trực tiếp">
        <P>
          Gõ hoặc dán Markdown vào <strong>Đầu vào Markdown</strong>. Khung{" "}
          <strong>Xem trước trực tiếp</strong> kết xuất nó ngay khi bạn gõ, không cần nhấn nút
          nào, và ô <strong>HTML đã tạo</strong> bên dưới hiển thị HTML đằng sau bản xem trước,
          sẵn sàng để sao chép vào một trang web, một CMS hay một mẫu email. Khi đầu vào trống,
          bản xem trước hiển thị một thông báo giữ chỗ ngắn thay vào đó.
        </P>
        <Pre label="Đầu vào Markdown">{`
# Release notes

Fixed **two** bugs and ~~one~~ typo.
See https://example.com
`}</Pre>
        <Pre label="HTML đã tạo">{`
<h1>Release notes</h1>
<p>Fixed <strong>two</strong> bugs and <s>one</s> typo.<br>
See <a href="https://example.com">https://example.com</a></p>
`}</Pre>
        <P>
          Ba điều đã xảy ra ngoài cú pháp cơ bản: ngắt dòng đơn trở thành <C>{"<br>"}</C>, URL
          trần trở thành liên kết, và <C>~~one~~</C> trở thành chữ bị gạch ngang.
        </P>
      </Section>

      <Section title="Markdown nào được hỗ trợ">
        <P>
          Công cụ kết xuất bằng{" "}
          <Ext href="https://github.com/markdown-it/markdown-it">markdown-it</Ext>, thư viện tuân
          theo <Ext href="https://spec.commonmark.org/">đặc tả CommonMark</Ext> và bổ sung bảng
          cùng gạch ngang chữ từ{" "}
          <Ext href="https://github.github.com/gfm/">GitHub Flavored Markdown</Ext>. Công cụ thêm
          danh sách công việc GFM ở trên cùng. Bốn tùy chọn của markdown-it được bật:
        </P>
        <Table
          caption="Các tùy chọn kết xuất và tác dụng của chúng"
          head={["Tùy chọn", "Tác dụng", "Ví dụ"]}
          rows={[
            [
              "Ngắt dòng (breaks)",
              "Một ký tự xuống dòng đơn trong đoạn văn trở thành <br>",
              "Hai dòng vẫn là hai dòng",
            ],
            ["Linkify", "URL trần trở thành liên kết", <C key="e">https://example.com</C>],
            [
              "Typographer",
              "Dấu ngoặc kép thẳng trở thành ngoặc cong, (c) trở thành ©, ... trở thành …",
              <C key="e">{'"quotes" (c) ...  →  “quotes” © …'}</C>,
            ],
            [
              "HTML",
              "Các thẻ HTML thô trong đầu vào được kết xuất, sau khi làm sạch",
              <C key="e">{"<kbd>Ctrl</kbd>"}</C>,
            ],
          ]}
        />
        <P>
          Tiêu đề, nhấn mạnh, liên kết, hình ảnh, trích dẫn khối, danh sách có thứ tự và không có
          thứ tự, code nội dòng, khối code có rào (fenced code block), đường kẻ ngang và bảng dùng
          dấu gạch đứng đều được kết xuất. Một khối code có rào kèm tên ngôn ngữ, chẳng hạn{" "}
          <C>```js</C>, sẽ nhận <C>class=&quot;language-js&quot;</C> trên phần tử <C>code</C> của
          nó, để một trình tô sáng cú pháp trên trang của bạn có thể nhận ra; bản thân bản xem
          trước không tô màu code.
        </P>
      </Section>

      <Section title="Danh sách công việc">
        <P>
          Một mục danh sách bắt đầu bằng <C>[ ]</C> hoặc <C>[x]</C> (hoặc <C>[X]</C>) theo sau là
          một dấu cách sẽ trở thành ô đánh dấu, giống như trên GitHub. Các ô đánh dấu bị vô hiệu
          hóa, nên chúng hiển thị trạng thái được viết trong Markdown và không thể tích chọn trong
          bản xem trước. Các mục không có dấu đánh dấu trong cùng danh sách vẫn giữ dấu đầu dòng
          của chúng.
        </P>
        <Pre label="Đầu vào Markdown">{`
## Release checklist

- [x] Fix task lists
- [ ] Update the guide
- Ship it
`}</Pre>
        <Pre label="HTML đã tạo">{`
<h2>Release checklist</h2>
<ul class="contains-task-list">
<li class="task-list-item"><input type="checkbox" class="task-list-item-checkbox" disabled="" checked=""> Fix task lists</li>
<li class="task-list-item"><input type="checkbox" class="task-list-item-checkbox" disabled=""> Update the guide</li>
<li>Ship it</li>
</ul>
`}</Pre>
        <P>
          Các tên class chính là những tên GitHub dùng, nên các stylesheet viết cho danh sách công
          việc kiểu GitHub vẫn hoạt động với HTML đã sao chép. Dấu đánh dấu phải đứng đầu mục và
          theo sau là một dấu cách: <C>- [ ]x</C> vẫn là một mục danh sách bình thường với văn bản{" "}
          <C>[ ]x</C>. Danh sách công việc cũng hoạt động trong danh sách có thứ tự, danh sách lồng
          nhau và danh sách thưa.
        </P>
      </Section>

      <Section title="Khác biệt so với GitHub">
        <P>
          Bản xem trước gần giống GitHub nhưng không hoàn toàn giống hệt, điều này quan trọng khi
          bạn kiểm tra một README trước khi push nó lên:
        </P>
        <Table
          caption="Những chỗ bản xem trước khác GitHub"
          head={["Đầu vào", "Bản xem trước này", "README trên GitHub"]}
          rows={[
            [
              <C key="i">Text[^1]</C>,
              "Không có chú thích cuối trang; [^1] kèm định nghĩa được kết xuất thành liên kết",
              "Một chú thích cuối trang được đánh số",
            ],
            ["Một ngắt dòng đơn", "Một ngắt dòng <br>", "Một dấu cách; các dòng được nối lại"],
            [<C key="i">{'"quotes"'}</C>, "Dấu ngoặc kép cong", "Dấu ngoặc kép thẳng"],
          ]}
        />
        <P>
          GitHub có biến ngắt dòng đơn thành <C>{"<br>"}</C> trong issue và bình luận pull
          request, nên với những chỗ đó bản xem trước là khớp. Với tệp README, hãy kết thúc dòng
          bằng hai dấu cách hoặc một dấu gạch chéo ngược nếu bạn cần một ngắt dòng cứng mà GitHub
          cũng hiển thị.
        </P>
      </Section>

      <Section title="HTML thô và an toàn">
        <P>
          Markdown cho phép HTML thô, nên một README được dán vào có thể chứa thẻ. Trước khi bất
          cứ thứ gì được hiển thị, HTML đã kết xuất được đưa qua{" "}
          <Ext href="https://github.com/cure53/DOMPurify">DOMPurify</Ext>, thư viện loại bỏ script
          và các thuộc tính xử lý sự kiện. markdown-it cũng từ chối tạo liên kết cho các URL{" "}
          <C>javascript:</C> và để chúng ở dạng văn bản thuần:
        </P>
        <Pre label="Đầu vào Markdown">{`
<img src=x onerror="alert(1)"><script>alert(1)</script>

[link](javascript:alert(1))
`}</Pre>
        <Pre label="HTML đã tạo">{`
<p><img src="x"></p>
<p>[link](javascript:alert(1))</p>
`}</Pre>
        <P>
          HTML đã tạo chính là phiên bản đã được làm sạch này. Nếu bạn dán nó vào một trang web
          khác, trang đó vẫn nên làm sạch nội dung mà nó không tự viết ra.
        </P>
      </Section>

      <Section title="Quyền riêng tư">
        <P>
          Việc kết xuất diễn ra trong trình duyệt của bạn; Markdown không được tải lên hay lưu
          trữ. Có một ngoại lệ đến từ chính nội dung: một hình ảnh như{" "}
          <C>![logo](https://example.com/logo.png)</C> sẽ được trình duyệt của bạn tải từ địa chỉ
          đó để hiển thị trong bản xem trước, giống như mọi hình ảnh trên một trang web.
        </P>
      </Section>

      <Section title="Công cụ liên quan">
        <P>
          Để chuyển Markdown sang HTML mà không cần xem trước trực tiếp, hãy dùng{" "}
          <ToolLink id="markdown-html" locale="vi">
            Markdown sang HTML
          </ToolLink>
          . Bắt đầu README cho dự án bằng{" "}
          <ToolLink id="readme-generator" locale="vi">
            trình tạo README
          </ToolLink>{" "}
          rồi xem trước nó ở đây. Dọn dẹp markup được tạo ra bằng{" "}
          <ToolLink id="html-formatter" locale="vi">
            trình định dạng HTML
          </ToolLink>
          , hoặc dựng một bảng Markdown từ dữ liệu bằng{" "}
          <ToolLink id="ascii-table" locale="vi">
            trình tạo bảng ASCII
          </ToolLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Làm thế nào để xem trước Markdown trực tuyến?",
      answer:
        "Gõ hoặc dán Markdown vào ô đầu vào. Xem trước trực tiếp cập nhật ngay khi bạn gõ, và ô HTML đã tạo bên dưới hiển thị HTML mà bạn có thể sao chép.",
    },
    {
      question: "Bản xem trước có hỗ trợ GitHub Flavored Markdown không?",
      answer:
        "Phần lớn là có. Bảng, gạch ngang chữ, ô đánh dấu của danh sách công việc và liên kết tự động đều được kết xuất. Chú thích cuối trang thì không, và ngắt dòng đơn trở thành ngắt dòng, điều GitHub làm trong bình luận nhưng không làm trong tệp README.",
    },
    {
      question: "Tôi có thể dùng HTML bên trong Markdown không?",
      answer:
        "Có. Các thẻ HTML thô được kết xuất, nhưng kết quả được làm sạch trước, nên script, thuộc tính xử lý sự kiện và liên kết javascript: bị loại bỏ hoặc để lại dưới dạng văn bản.",
    },
    {
      question: "Tại sao dấu ngoặc kép của tôi trông khác đi trong HTML?",
      answer:
        "Tùy chọn typographer đang bật, nên dấu ngoặc kép thẳng trở thành ngoặc cong và các chuỗi như (c) và ... trở thành © và …. GitHub không làm điều này.",
    },
    {
      question: "Markdown của tôi có được gửi lên máy chủ không?",
      answer:
        "Không. Nó được kết xuất trong trình duyệt của bạn và không được lưu trữ. Hình ảnh được tham chiếu trong Markdown sẽ được tải từ URL của chúng để bản xem trước có thể hiển thị.",
    },
  ],
};
